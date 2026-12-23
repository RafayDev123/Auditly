// Auditly Leads embeddable widget.
// Usage on any website:
// <script src="https://YOUR-AUDITLY-DOMAIN/widget.js" data-auditly data-brand="Your Agency"></script>
(function () {
  var script = document.currentScript;
  if (!script || !script.parentNode) return;
  var origin = new URL(script.src).origin;
  var brand = script.getAttribute("data-brand") || "Auditly";

  var box = document.createElement("div");
  box.style.cssText =
    "box-sizing:border-box;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;" +
    "border:1px solid #e2e6f0;border-radius:20px;padding:22px;max-width:520px;width:100%;" +
    "background:#ffffff;color:#0b1220;box-shadow:0 12px 36px rgba(79,70,229,0.12)";

  var title = document.createElement("strong");
  title.style.cssText = "display:block;font-size:18px;letter-spacing:-0.01em";
  title.textContent = "Free website audit";

  var text = document.createElement("p");
  text.style.cssText = "margin:6px 0 14px;color:#526078;font-size:14px;line-height:1.55";
  text.textContent =
    "See the one major mistake costing your website enquiries — checked live by " + brand + ".";

  var form = document.createElement("form");
  form.style.cssText = "display:flex;gap:8px;flex-wrap:wrap";

  var input = document.createElement("input");
  input.required = true;
  input.type = "text";
  input.placeholder = "yourwebsite.com";
  input.setAttribute("aria-label", "Your website");
  input.style.cssText =
    "box-sizing:border-box;flex:1 1 180px;min-width:0;min-height:44px;padding:11px 12px;" +
    "border:1px solid #d9dfea;border-radius:10px;font-size:16px;color:#0b1220;background:#fff";

  var button = document.createElement("button");
  button.type = "submit";
  button.textContent = "Run free audit";
  button.style.cssText =
    "min-height:44px;padding:11px 18px;border:0;border-radius:10px;cursor:pointer;" +
    "background:linear-gradient(90deg,#4f46e5,#7c3aed);color:#fff;font-weight:600;font-size:15px";

  form.appendChild(input);
  form.appendChild(button);
  box.appendChild(title);
  box.appendChild(text);
  box.appendChild(form);
  script.parentNode.insertBefore(box, script.nextSibling);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var site = input.value.trim();
    if (!site) return;
    window.open(origin + "/?url=" + encodeURIComponent(site), "_blank", "noopener");
  });
})();
