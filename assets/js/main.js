/* ===== العمارة التصميمية — main.js (vanilla, no deps) ===== */
(function () {
  "use strict";
  var WA = "966500392379";

  /* ---- preloader (always hide, with hard fallback) ---- */
  var pre = document.getElementById("pre");
  function hidePre() { if (pre) { pre.classList.add("hide"); setTimeout(function () { pre.style.display = "none"; }, 650); } }
  window.addEventListener("load", hidePre);
  setTimeout(hidePre, 1200); // fallback if load never fires

  /* ---- sticky shrinking header ---- */
  var hdr = document.getElementById("hdr");
  function onScroll() { if (hdr) hdr.classList.toggle("scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- mobile drawer ---- */
  var burger = document.getElementById("burger");
  var drawer = document.getElementById("drawer");
  var scrim = document.getElementById("scrim");
  function setMenu(open) {
    if (!burger || !drawer || !scrim) return;
    burger.classList.toggle("open", open);
    drawer.classList.toggle("open", open);
    scrim.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (burger) burger.addEventListener("click", function () { setMenu(!drawer.classList.contains("open")); });
  if (scrim) scrim.addEventListener("click", function () { setMenu(false); });
  if (drawer) drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });

  /* ---- scroll reveal (IntersectionObserver + fallback) ---- */
  var reveals = document.querySelectorAll(".reveal");
  function showAll() { reveals.forEach(function (el) { el.classList.add("in"); }); }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
    // safety: if anything is still hidden after load, reveal it
    window.addEventListener("load", function () { setTimeout(showAll, 1400); });
  } else {
    showAll();
  }

  /* ---- lightbox ---- */
  var lb = document.getElementById("lb");
  var lbImg = lb ? lb.querySelector("img") : null;
  function openLb(src, alt) { if (lb && lbImg) { lbImg.src = src; lbImg.alt = alt || ""; lb.classList.add("open"); document.body.style.overflow = "hidden"; } }
  function closeLb() { if (lb) { lb.classList.remove("open"); document.body.style.overflow = ""; } }
  document.querySelectorAll(".js-lb").forEach(function (fig) {
    fig.addEventListener("click", function () {
      var img = fig.querySelector("img");
      if (img) openLb(img.src, img.alt);
    });
  });
  if (lb) {
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("x")) closeLb(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });
  }

  /* ---- toast ---- */
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast() {
    if (!toast) return;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 4200);
  }

  /* ---- quote form -> WhatsApp + localStorage demo ---- */
  var form = document.getElementById("quoteForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (form.name.value || "").trim();
      var phone = (form.phone.value || "").trim();
      var type = form.type.value;
      var notes = (form.notes.value || "").trim();

      if (!name || !phone) {
        showToastError();
        return;
      }

      var msg =
        "السلام عليكم، أرغب في استشارة / عرض سعر من شركة العمارة التصميمية.%0A%0A" +
        "الاسم: " + enc(name) + "%0A" +
        "الجوال: " + enc(phone) + "%0A" +
        "نوع المشروع: " + enc(type) + "%0A" +
        (notes ? "ملاحظات: " + enc(notes) + "%0A" : "") +
        "%0Aوشكرًا.";

      // demo persistence
      try {
        var key = "emara_quotes";
        var arr = JSON.parse(localStorage.getItem(key) || "[]");
        arr.push({ name: name, phone: phone, type: type, notes: notes, at: new Date().toISOString() });
        localStorage.setItem(key, JSON.stringify(arr));
      } catch (err) { /* ignore */ }

      showToast();
      var url = "https://wa.me/" + WA + "?text=" + msg;
      setTimeout(function () { window.open(url, "_blank", "noopener"); }, 600);
      form.reset();
    });
  }

  function enc(s) { return encodeURIComponent(s).replace(/%0A/g, "%0A"); }

  function showToastError() {
    if (!toast) return;
    var b = toast.querySelector("b"), sp = toast.querySelector("span");
    var ob = b ? b.textContent : "", os = sp ? sp.textContent : "";
    if (b) b.textContent = "أكمل الحقول المطلوبة";
    if (sp) sp.textContent = "الاسم ورقم الجوال مطلوبان.";
    showToast();
    setTimeout(function () { if (b) b.textContent = ob; if (sp) sp.textContent = os; }, 4200);
  }

  /* ---- primary WA buttons that aren't the form: prefill generic msg ---- */
  document.querySelectorAll(".js-wa").forEach(function (el) {
    // these point to #quote (smooth scroll). Keep default anchor behavior; just ensure focus.
    el.addEventListener("click", function () {
      var n = document.getElementById("name");
      if (n) setTimeout(function () { try { n.focus({ preventScroll: true }); } catch (e) {} }, 700);
    });
  });
})();
