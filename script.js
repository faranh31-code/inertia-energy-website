/* INERTIA-ENERGY SOLUTIONS — site script (no dependencies) */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");

  /* header shadow + mobile drawer */
  var header = document.querySelector(".site-header");
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("primary-nav");
  var backdrop = document.querySelector(".drawer-backdrop");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function setMenu(open) {
    doc.classList.toggle("menu-open", open);
    if (btn) { btn.setAttribute("aria-expanded", String(open)); btn.setAttribute("aria-label", open ? "Close menu" : "Open menu"); }
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (btn) btn.addEventListener("click", function () { setMenu(!doc.classList.contains("menu-open")); });
  if (backdrop) backdrop.addEventListener("click", function () { setMenu(false); });
  if (nav) nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 1020) setMenu(false); });

  var yr = document.getElementById("yr"); if (yr) yr.textContent = new Date().getFullYear();

  /* projects (data in projects-data.js) */
  var grid = document.getElementById("project-grid");
  if (grid) {
    var data = window.IES_PROJECTS || { ongoing: [], completed: [] };
    var all = [];
    (data.ongoing || []).forEach(function (p) { p.status = "ongoing"; all.push(p); });
    (data.completed || []).forEach(function (p) { p.status = "completed"; all.push(p); });
    var tabs = document.querySelectorAll("[data-filter]");
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function card(p) {
      var rows = [["Location", p.location], ["Capacity", p.capacity], ["Client / Sector", p.client], ["Scope", p.scope], ["Year", p.year]]
        .filter(function (r) { return r[1]; })
        .map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
      var media = p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy">' : '<img class="ph" src="assets/brand/logo-icon-light.svg" alt="">';
      return '<article class="card proj hover reveal in"><div class="media">' + media +
        '<span class="status ' + p.status + '">' + (p.status === "ongoing" ? "Ongoing" : "Completed") + "</span></div>" +
        '<div class="body"><h3>' + esc(p.title) + "</h3>" + (p.summary ? "<p>" + esc(p.summary) + "</p>" : "") + (rows ? "<dl>" + rows + "</dl>" : "") + "</div></article>";
    }
    function empty(kind) {
      var label = kind === "ongoing" ? "ongoing" : kind === "completed" ? "completed" : "ongoing and completed";
      return '<div class="empty"><img src="assets/brand/logo-icon.svg" alt=""><h3>Verified ' + label + ' project records are being compiled</h3>' +
        "<p>We publish only verified, client-cleared project details. Our detailed site portfolio and project credentials are available to clients, procurement committees and project partners on request.</p>" +
        '<a class="btn btn-primary" href="contact.html?topic=portfolio">Request Project Credentials</a></div>';
    }
    function render(filter) {
      var list = all.filter(function (p) { return filter === "all" || p.status === filter; });
      grid.innerHTML = list.length ? list.map(card).join("") : empty(filter);
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t.getAttribute("data-filter") === filter)); });
    }
    tabs.forEach(function (t) {
      var f = t.getAttribute("data-filter"), c = t.querySelector(".count");
      if (c) c.textContent = f === "all" ? all.length : all.filter(function (p) { return p.status === f; }).length;
      t.addEventListener("click", function () { render(f); });
    });
    render("all");
  }

  /* reveal on scroll */
  var els = document.querySelectorAll(".reveal:not(.in)");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add("in"); }); }

  /* contact form → FormSubmit (AJAX) with mailto fallback */
  var form = document.getElementById("inquiry-form");
  if (form) {
    var TO = "faran@inertiaenergysolutions.com";
    var ENDPOINT = "https://formsubmit.co/ajax/" + TO;
    var status = document.getElementById("form-status");
    var submitBtn = document.getElementById("submit-btn");
    var mailBtn = document.getElementById("mailto-btn");
    var params = new URLSearchParams(window.location.search);
    if (params.get("topic") === "portfolio" && form.elements.topic) form.elements.topic.value = "Project credentials / site portfolio";
    if (params.get("topic") === "investor" && form.elements.topic) form.elements.topic.value = "Investor partnership (20/80 model)";
    var rules = {
      name: function (v) { return v.trim().length >= 2; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
      phone: function (v) { return !v.trim() || /^[+\d][\d\s()\-]{6,}$/.test(v.trim()); },
      topic: function (v) { return !!v; },
      message: function (v) { return v.trim().length >= 10; }
    };
    function validate() {
      var first = null;
      Object.keys(rules).forEach(function (k) {
        var el = form.elements[k]; if (!el) return;
        var ok = rules[k](el.value);
        el.closest(".field").classList.toggle("invalid", !ok);
        el.setAttribute("aria-invalid", String(!ok));
        if (!ok && !first) first = el;
      });
      if (first) first.focus();
      return !first;
    }
    Object.keys(rules).forEach(function (k) {
      var el = form.elements[k]; if (!el) return;
      el.addEventListener("input", function () { if (el.closest(".field").classList.contains("invalid") && rules[k](el.value)) { el.closest(".field").classList.remove("invalid"); el.setAttribute("aria-invalid", "false"); } });
    });
    function values() {
      return { name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), phone: form.elements.phone.value.trim(),
        organization: form.elements.organization.value.trim(), topic: form.elements.topic.value, message: form.elements.message.value.trim() };
    }
    function show(kind, msg) { status.className = "form-status " + kind; status.textContent = msg; }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.className = "form-status";
      if (form.elements._honey.value) return;
      if (!validate()) { show("bad", "Please correct the highlighted fields and try again."); return; }
      var v = values();
      var payload = { name: v.name, email: v.email, phone: v.phone || "-", organization: v.organization || "-", inquiry_type: v.topic, message: v.message,
        _subject: "New Website Inquiry — Inertia Energy Solutions", _template: "table", _captcha: "false", _replyto: v.email, _honey: "" };
      submitBtn.disabled = true; submitBtn.classList.add("loading");
      fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && (res.j.success === true || res.j.success === "true")) {
            form.reset();
            show("ok", "Thank you, " + v.name + ". Your inquiry has been sent to our team — we will respond to " + v.email + " shortly.");
          } else { throw new Error((res.j && res.j.message) || "Submission failed"); }
        })
        .catch(function () {
          show("bad", "We could not send your message right now. Please use “Open in Email App” below or write to " + TO + ".");
        })
        .then(function () { submitBtn.disabled = false; submitBtn.classList.remove("loading"); });
    });
    if (mailBtn) mailBtn.addEventListener("click", function () {
      var v = values();
      var body = "Name: " + (v.name || "-") + "\nEmail: " + (v.email || "-") + "\nPhone: " + (v.phone || "-") + "\nOrganization: " + (v.organization || "-") +
        "\nInquiry type: " + (v.topic || "-") + "\n\n" + (v.message || "");
      window.location.href = "mailto:" + TO + "?subject=" + encodeURIComponent("Website Inquiry — " + (v.topic || "Inertia Energy Solutions")) + "&body=" + encodeURIComponent(body);
    });
  }
})();
