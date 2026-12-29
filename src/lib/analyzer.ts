import { load } from "cheerio";
import type { AnalyzerCheck, DetectedTechnology, MetricResult } from "@/lib/types";

function severityFromPass(passed: boolean, failureSeverity: AnalyzerCheck["severity"]) {
  return passed ? "info" : failureSeverity;
}

function contentLengthStatus(size: number) {
  if (size < 150_000) return "info" as const;
  if (size < 350_000) return "medium" as const;
  return "high" as const;
}

export async function runAuditAnalysis(url: string) {
  const started = performance.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  let response: Response;
  try {
    response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: { "user-agent": "WebsiteAuditAI/1.0 (+https://websiteaudit.ai)" },
    });
  } finally {
    clearTimeout(timeout);
  }

  const ttfb = Math.round(performance.now() - started);
  const html = await response.text();
  const bytes = Buffer.byteLength(html, "utf8");
  const $ = load(html);

  const title = $("title").text().trim();
  const metaDescription = $("meta[name='description']").attr("content")?.trim() ?? "";
  const canonical = $("link[rel='canonical']").attr("href")?.trim() ?? "";
  const h1Count = $("h1").length;
  const viewport = $("meta[name='viewport']").attr("content")?.trim() ?? "";
  const lang = $("html").attr("lang")?.trim() ?? "";
  const images = $("img").toArray();
  const missingAlt = images.filter((img) => !$(img).attr("alt")?.trim()).length;

  const checks: AnalyzerCheck[] = [
    {
      key: "https",
      category: "security",
      title: "HTTPS enabled",
      passed: url.startsWith("https://"),
      severity: "high",
      weight: 12,
      summary: url.startsWith("https://") ? "Target uses HTTPS." : "Target is not using HTTPS.",
      whyItMatters: "HTTPS protects integrity and confidentiality in transit.",
      recommendedFix: "Redirect all traffic to HTTPS and keep certificates valid.",
      evidence: { url },
      affectedUrl: url,
    },
    {
      key: "status-code",
      category: "ux",
      title: "Successful primary response",
      passed: response.ok,
      severity: "critical",
      weight: 16,
      summary: `Status code ${response.status}`,
      whyItMatters: "Non-2xx responses break user journeys and indexing signals.",
      recommendedFix: "Ensure the primary URL returns a stable 200 response.",
      evidence: { status: response.status },
      affectedUrl: url,
    },
    {
      key: "title",
      category: "seo",
      title: "Page title present",
      passed: title.length > 0,
      severity: "high",
      weight: 10,
      summary: title ? `Title detected (${title.length} chars)` : "No title detected.",
      whyItMatters: "Titles are core ranking and click-through signals.",
      recommendedFix: "Add a descriptive title tag around 50-60 characters.",
      evidence: { title },
      affectedUrl: url,
    },
    {
      key: "meta-description",
      category: "seo",
      title: "Meta description present",
      passed: metaDescription.length > 0,
      severity: "medium",
      weight: 8,
      summary: metaDescription ? `Description detected (${metaDescription.length} chars)` : "Missing meta description.",
      whyItMatters: "Descriptions help control search snippets and improve click-through rate.",
      recommendedFix: "Add a unique meta description (120-160 characters).",
      evidence: { metaDescription },
      affectedUrl: url,
    },
    {
      key: "canonical",
      category: "seo",
      title: "Canonical URL present",
      passed: canonical.length > 0,
      severity: "low",
      weight: 5,
      summary: canonical ? "Canonical link detected." : "No canonical tag found.",
      whyItMatters: "Canonical tags reduce duplicate-content ambiguity.",
      recommendedFix: "Add a canonical URL tag to primary pages.",
      evidence: { canonical },
      affectedUrl: url,
    },
    {
      key: "h1",
      category: "seo",
      title: "Single primary H1",
      passed: h1Count === 1,
      severity: "medium",
      weight: 7,
      summary: `Detected ${h1Count} H1 heading(s) in the server HTML.`,
      whyItMatters:
        "A clear heading hierarchy improves crawl interpretation and readability. Headings that only render with JavaScript are invisible to crawlers and AI tools that do not run scripts.",
      recommendedFix: "Use exactly one primary H1, present in the server-rendered HTML (prerender/SSR) rather than added by JavaScript.",
      evidence: { h1Count },
      affectedUrl: url,
    },
    {
      key: "viewport",
      category: "ux",
      title: "Mobile viewport configured",
      passed: viewport.length > 0,
      severity: "high",
      weight: 8,
      summary: viewport ? "Viewport meta tag found." : "No viewport meta tag found.",
      whyItMatters: "Viewport settings are required for proper mobile rendering.",
      recommendedFix: "Add meta viewport for responsive layout behavior.",
      evidence: { viewport },
      affectedUrl: url,
    },
    {
      key: "lang",
      category: "accessibility",
      title: "Document language declared",
      passed: lang.length > 0,
      severity: "medium",
      weight: 7,
      summary: lang ? `Language declared (${lang}).` : "No HTML lang attribute found.",
      whyItMatters: "Language metadata helps assistive technologies read content correctly.",
      recommendedFix: "Set a valid language in the html lang attribute.",
      evidence: { lang },
      affectedUrl: url,
    },
    {
      key: "image-alt",
      category: "accessibility",
      title: "Images include alt text",
      passed: missingAlt === 0,
      severity: "high",
      weight: 10,
      summary: `Images missing alt: ${missingAlt}/${images.length}`,
      whyItMatters: "Alternative text is needed for non-visual access and context.",
      recommendedFix: "Provide meaningful alt text for informative images.",
      evidence: { imageCount: images.length, missingAlt },
      affectedUrl: url,
    },
    {
      key: "content-size",
      category: "performance",
      title: "HTML document size",
      passed: bytes < 350_000,
      severity: "medium",
      weight: 8,
      summary: `HTML transfer size is ${Math.round(bytes / 1024)} KB.`,
      whyItMatters: "Large HTML payloads can delay rendering and increase parse cost.",
      recommendedFix: "Reduce server-rendered payload size and defer non-critical markup.",
      evidence: { bytes },
      affectedUrl: url,
    },
    {
      key: "ttfb",
      category: "performance",
      title: "Initial response time",
      passed: ttfb < 1800,
      severity: "high",
      weight: 12,
      summary: `Observed TTFB ${ttfb}ms from scanner region.`,

      whyItMatters: "Slow server response increases bounce risk and delays paint metrics.",
      recommendedFix: "Optimize backend response path, caching, and edge delivery.",
      evidence: { ttfbMs: ttfb },
      affectedUrl: url,
    },
  ];

  // --- Auditly Leads: conversion + AI-readiness checks ---
  // Every check below is derived only from the fetched homepage HTML or a
  // live HEAD request to a same-host link found on that page. No invented findings.
  const jsonLd = $("script[type='application/ld+json']")
    .toArray()
    .map((el) => $(el).text())
    .join(" ");
  // Visible text only: script/style content (e.g. FAQ schema wording) must
  // not count as on-page copy for the CTA/FAQ/copyright checks below.
  $("script, style, noscript").remove();
  const bodyText = $("body").text().replace(/\s+/g, " ").trim();
  const telLinks = $("a[href^='tel:']").length;
  const emailLinks = $("a[href^='mailto:']").length;
  const whatsappLinks = $("a[href*='wa.me' i], a[href*='api.whatsapp.com' i]").length;
  // An email declared in structured data is a real contact path for
  // search/AI tools even when no visible mailto link is rendered.
  const schemaEmail = /"email"\s*:\s*"(mailto:)?[^"@\s]+@[^"\s]+"/i.test(jsonLd);
  const formCount = $("form").length;
  const hasContactLink = $("a[href*='contact' i]").length > 0;
  const ctaMatches = bodyText.match(
    /\b(book now|get a quote|request a quote|call now|get started|book appointment|free quote|contact us|enquire|inquire|get in touch|hire me|hire us|let'?s talk|let'?s work together|work with me|work with us|start a project|book a call|schedule a call|send a message|request a callback)\b/gi,
  );
  const hasSchema = jsonLd.trim().length > 0;
  const hasLocalSchema = /LocalBusiness|Organization|Dentist|Plumber|Restaurant|Store|ProfessionalService/i.test(jsonLd);
  const hasFaq = /FAQPage/i.test(jsonLd) || /\b(faq|frequently asked questions)\b/i.test(bodyText);
  const hasOgTags = $("meta[property^='og:']").length > 0;
  const copyrightYear = bodyText.match(/(?:©|copyright)\s*(20\d{2})/i)?.[1];
  const currentYear = new Date().getFullYear();

  checks.push(
    {
      key: "click-to-call",
      category: "ux",
      title: "Phone number is click-to-call",
      passed: telLinks > 0,
      severity: "high",
      weight: 10,
      summary: telLinks > 0 ? `Found ${telLinks} click-to-call link(s).` : "No tel: link was found on the homepage.",
      whyItMatters: "Mobile visitors have to copy the number manually — many will not bother, so calls are lost.",
      recommendedFix: "Wrap the phone number in a tel: link and add a sticky call button on mobile.",
      evidence: { telLinks },
      affectedUrl: url,
    },
    {
      key: "contact-path",
      category: "ux",
      title: "Clear way to contact the business",
      passed: formCount > 0 || hasContactLink || telLinks > 0 || emailLinks > 0 || whatsappLinks > 0 || schemaEmail,
      severity: "critical",
      weight: 14,
      summary:
        formCount > 0 || hasContactLink || telLinks > 0 || emailLinks > 0 || whatsappLinks > 0 || schemaEmail
          ? `Contact path found (forms: ${formCount}, contact link: ${hasContactLink ? "yes" : "no"}, click-to-call: ${telLinks}, email link: ${emailLinks}, WhatsApp: ${whatsappLinks}, email in structured data: ${schemaEmail ? "yes" : "no"}).`
          : "No form, contact-page link, click-to-call number, email link, or WhatsApp link was found in the server HTML. Contact sections that only render with JavaScript are invisible to this scan and to AI crawlers.",
      whyItMatters: "A ready-to-buy visitor with no obvious next step leaves instead of enquiring.",
      recommendedFix: "Add a click-to-call button and a short enquiry form above the fold and in the header, present in the server-rendered HTML.",
      evidence: { formCount, hasContactLink, telLinks, emailLinks, whatsappLinks, schemaEmail },
      affectedUrl: url,
    },
    {
      key: "call-to-action",
      category: "ux",
      title: "Clear call to action",
      passed: Boolean(ctaMatches?.length),
      severity: "medium",
      weight: 7,
      summary: ctaMatches?.length
        ? `Call-to-action wording found (${ctaMatches.length} match(es)).`
        : "No phrases like 'Book now', 'Get a quote', 'Call now' or 'Get in touch' were found in the server-rendered homepage text. Calls to action added by JavaScript are invisible to this scan and to AI crawlers.",
      whyItMatters: "Visitors who are not told what to do next convert at a much lower rate.",
      recommendedFix: "Add one primary call to action in the hero and repeat it after each section.",
      evidence: { ctaMatches: ctaMatches?.length ?? 0 },
      affectedUrl: url,
    },
    {
      key: "structured-data",
      category: "seo",
      title: "Structured data for Google and AI tools",
      passed: hasLocalSchema,
      severity: "medium",
      weight: 8,
      summary: hasLocalSchema
        ? "LocalBusiness/Organization schema detected."
        : hasSchema
          ? "JSON-LD exists but does not describe the business (no LocalBusiness/Organization type)."
          : "No JSON-LD structured data was found.",
      whyItMatters:
        "Google and AI assistants have to guess the business type, services and location — competitors with schema are easier to recommend.",
      recommendedFix:
        "Add LocalBusiness schema with services, area served, opening hours and contact details.",
      evidence: { hasSchema, hasLocalSchema },
      affectedUrl: url,
    },
    {
      key: "faq-content",
      category: "seo",
      title: "FAQ content for AI answers",
      passed: hasFaq,
      severity: "low",
      weight: 4,
      summary: hasFaq ? "FAQ content or FAQ schema detected." : "No FAQ section or FAQ schema was found on the homepage.",
      whyItMatters: "AI assistants answer customer questions from pages that state answers clearly.",
      recommendedFix: "Add 4-6 real customer questions with short answers, marked up as FAQ schema.",
      evidence: { hasFaq },
      affectedUrl: url,
    },
    {
      key: "open-graph",
      category: "seo",
      title: "Social share (Open Graph) tags",
      passed: hasOgTags,
      severity: "low",
      weight: 4,
      summary: hasOgTags ? "Open Graph tags detected." : "No Open Graph title/description/image tags were found.",
      whyItMatters: "Shared links on WhatsApp, Facebook and LinkedIn show no proper preview, reducing clicks.",
      recommendedFix: "Add og:title, og:description and a 1200x630 og:image.",
      evidence: { hasOgTags },
      affectedUrl: url,
    },
  );

  if (copyrightYear && Number(copyrightYear) < currentYear - 1) {
    checks.push({
      key: "copyright-year",
      category: "ux",
      title: "Copyright year is current",
      passed: false,
      severity: "medium",
      weight: 5,
      summary: `The footer shows © ${copyrightYear}.`,
      whyItMatters: "An old year makes visitors wonder if the business is still operating.",
      recommendedFix: "Update the footer year — better, make it automatic.",
      evidence: { copyrightYear: Number(copyrightYear), currentYear },
      affectedUrl: url,
    });
  }

  // Broken internal links: sample up to 8 same-host links, HEAD only.
  // Timeouts are not proof of a broken link, so they are never reported.
  try {
    const pageHost = new URL(response.url || url).hostname;
    const internalLinks = [
      ...new Set(
        $("a[href]")
          .toArray()
          .map((el) => $(el).attr("href") ?? "")
          .filter((href) => href && !/^(mailto:|tel:|javascript:|#)/i.test(href))
          .map((href) => {
            try {
              return new URL(href, response.url || url);
            } catch {
              return null;
            }
          })
          .filter((u): u is URL => Boolean(u) && u!.hostname === pageHost)
          .map((u) => u.toString()),
      ),
    ].slice(0, 8);

    const broken: Array<{ url: string; status: number }> = [];
    await Promise.all(
      internalLinks.map(async (link) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6000);
        try {
          const head = await fetch(link, {
            method: "HEAD",
            redirect: "follow",
            signal: controller.signal,
            headers: { "user-agent": "WebsiteAuditAI/1.0 (+https://websiteaudit.ai)" },
          });
          if (head.status >= 400) broken.push({ url: link, status: head.status });
        } catch {
          // Ignore: a timeout/network error does not prove the link is broken.
        } finally {
          clearTimeout(timer);
        }
      }),
    );

    if (internalLinks.length > 0) {
      checks.push({
        key: "broken-internal-links",
        category: "ux",
        title: "Internal links work",
        passed: broken.length === 0,
        severity: "high",
        weight: 12,
        summary:
          broken.length === 0
            ? `All ${internalLinks.length} sampled internal links responded successfully.`
            : `${broken.length} of ${internalLinks.length} sampled internal links returned an error, e.g. ${broken[0].url} (HTTP ${broken[0].status}).`,
        whyItMatters: "Visitors who click a dead link usually leave instead of enquiring.",
        recommendedFix: "Fix or redirect every broken URL, then re-check internal links after each site change.",
        evidence: { checked: internalLinks.length, broken },
        affectedUrl: broken[0]?.url ?? url,
      });
    }
  } catch {
    // Link sampling is best-effort; never fail the whole audit for it.
  }

  const headers = response.headers;
  const securityHeaders = [
    ["content-security-policy", "Content-Security-Policy"],
    ["strict-transport-security", "Strict-Transport-Security"],
    ["x-content-type-options", "X-Content-Type-Options"],
    ["referrer-policy", "Referrer-Policy"],
    ["permissions-policy", "Permissions-Policy"],
    ["x-frame-options", "X-Frame-Options"],
  ] as const;

  for (const [key, label] of securityHeaders) {
    const value = headers.get(key);
    checks.push({
      key: `header-${key}`,
      category: "security",
      title: `${label} header present`,
      passed: Boolean(value),
      severity: "medium",
      weight: 5,
      summary: value ? `${label} detected.` : `${label} missing.`,
      whyItMatters: "Security headers provide baseline browser-level protection signals.",
      recommendedFix: `Set the ${label} header at your application or edge layer.`,

      technicalDetails: value ?? undefined,
      evidence: { header: key, value },
      affectedUrl: url,
    });
  }

  const scriptSrc = $("script[src]")
    .toArray()
    .map((el) => $(el).attr("src") ?? "");

  const technologies: DetectedTechnology[] = [];
  const htmlText = html.toLowerCase();

  const techRules: Array<{ name: string; category: string; signals: string[]; confidence: "high" | "medium" | "low" }> = [
    { name: "Next.js", category: "Framework", signals: ["/_next/", "__next"], confidence: "high" },
    { name: "React", category: "Library", signals: ["react", "data-reactroot"], confidence: "medium" },
    { name: "WordPress", category: "CMS", signals: ["wp-content", "wp-includes"], confidence: "high" },
    { name: "Shopify", category: "E-commerce", signals: ["cdn.shopify.com", "shopify"], confidence: "high" },
    { name: "Tailwind CSS", category: "CSS", signals: ["tailwind", "--tw-"], confidence: "medium" },
    { name: "Google Analytics", category: "Analytics", signals: ["gtag", "google-analytics.com", "googletagmanager.com"], confidence: "high" },
    { name: "Cloudflare", category: "Infrastructure", signals: ["cloudflare", "cf-ray"], confidence: "medium" },
    { name: "Vercel", category: "Hosting", signals: ["x-vercel-id", "vercel"], confidence: "medium" },
  ];

  for (const rule of techRules) {
    const matched = rule.signals.filter(
      (signal) => htmlText.includes(signal) || scriptSrc.some((src) => src.toLowerCase().includes(signal)),
    );
    const headerSignals: Record<string, string> = {
      Cloudflare: "cf-ray",
      Vercel: "x-vercel-id",
    };
    const headerName = headerSignals[rule.name];
    if (headerName && headers.get(headerName)) matched.push(`${headerName} header`);

    if (matched.length > 0) {
      technologies.push({
        name: rule.name,
        category: rule.category,
        confidence: rule.confidence,
        signals: matched,
        version: null,
      });
    }
  }

  const metrics: MetricResult[] = [
    {
      category: "performance",
      metricKey: "ttfb",
      metricLabel: "TTFB",
      numericValue: ttfb,
      unit: "ms",
      status: ttfb < 800 ? "info" : ttfb < 1800 ? "medium" : "high",
      source: "http-check",
      evidence: { note: "Measured from scanner request timing." },
    },
    {
      category: "performance",
      metricKey: "html_size",
      metricLabel: "HTML size",
      numericValue: bytes,
      unit: "bytes",
      status: contentLengthStatus(bytes),
      source: "http-check",
      evidence: { kb: Math.round(bytes / 1024) },
    },
  ];

  return { checks, metrics, technologies, statusCode: response.status };
}
