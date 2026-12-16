// Auditly Leads embeddable widget.
// Usage on any website:
// <script src="https://YOUR-AUDITLY-DOMAIN/widget.js" data-auditly data-brand="Your Agency"></script>
(function () {
  var script = document.currentScript;
  var origin = new URL(script.src).origin;
  var brand = script.getAttribute("data-brand") || "Auditly";
  var box = document.createElement("div");
  box.style.cssText = "font-family:system-ui,sans-serif;border:1px solid #e5e7eb;border-radius:16px;padding:20px;max-width:520px;background:#fff;color:#111827";
  box.innerHTML =
    '<strong style="font-size:18px">Free website audit</strong>' +
    '<p style="margin:6px 0 14px;color:#4b5563;font-size:14px">See the one major mistake costing your website enquiries — checked live by ' + brand + '.</p>' +
    '<form style="display:flex;gap:8px;flex-wrap:wrap">' +
    '<input required type="text" placeholder="yourwebsite.com" style="flex:1;min-width:180px;padding:11px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:15px">' +
    '<button style="padding:11px 18px;border:0;border-radius:10px;background:#111827;color:#fff;font-weight:600;cursor:pointer">Run free audit</button>' +
    "</form>";
  script.parentNode.insertBefore(box, script.nextSibling);
  box.querySelector("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var site = box.querySelector("input").value.trim();
    window.open(origin + "/?url=" + encodeURIComponent(site), "_blank");
  });
})();
