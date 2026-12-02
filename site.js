/* ZinkLab — shared behaviour for interior pages */
(function () {
  "use strict";

  /* Blank-page guard: if a page has no content at all, show the 404 page. */
  document.addEventListener("DOMContentLoaded", function () {
    var main = document.querySelector("[data-page]");
    if (!main) return;
    var hasContent = main.textContent.trim().length > 0 ||
      main.querySelector("img, video, iframe, svg, canvas");
    if (!hasContent) window.location.replace("404.html");
  });

  /* Poster preview lightbox */
  var lb = document.getElementById("lb");
  if (!lb) return;

  var img = document.getElementById("lbImg");
  var cap = document.getElementById("lbCap");
  var box = document.getElementById("lbBox");

  function open(card) {
    var source = card.querySelector("img");
    if (!source) return;
    img.src = source.src;
    img.alt = source.alt;
    cap.textContent = card.getAttribute("data-title") || "";
    img.classList.remove("zoomed");
    img.style.transformOrigin = "50% 50%";
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function close() {
    lb.classList.remove("open");
    document.body.style.overflow = "";
    img.classList.remove("zoomed");
  }

  document.querySelectorAll(".slot.poster").forEach(function (card) {
    card.addEventListener("click", function () { open(card); });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(card);
      }
    });
  });

  var closeBtn = document.getElementById("lbX");
  if (closeBtn) closeBtn.addEventListener("click", close);
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  img.addEventListener("click", function () { img.classList.toggle("zoomed"); });
  img.addEventListener("mousemove", function (e) {
    if (!img.classList.contains("zoomed")) return;
    var r = img.getBoundingClientRect();
    img.style.transformOrigin =
      ((e.clientX - r.left) / r.width * 100) + "% " +
      ((e.clientY - r.top) / r.height * 100) + "%";
  });
})();
