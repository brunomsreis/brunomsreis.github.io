/*
 * Flipbook. Markup:
 *   <div class="flipbook" data-src="path/%n.jpg" data-count="36" data-alt="id-of-json-script"></div>
 * Faces are numbered 1..N: face 1 is the front cover, face N the back cover, and
 * the faces in between are the left and right pages of each spread. N must be even.
 * Wide screens show a spread (two faces); narrow screens show one face at a time.
 */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var narrow = window.matchMedia("(max-width: 700px)");

  function init(root) {
    var N = parseInt(root.getAttribute("data-count"), 10);
    // data-mode="single": always one page at a time (landscape pages). Optional data-ratio, data-w, data-h, data-lang.
    var forceSingle = root.getAttribute("data-mode") === "single";
    var single = { get matches() { return forceSingle || narrow.matches; } };
    var iw = root.getAttribute("data-w") || 839, ih = root.getAttribute("data-h") || 1191;
    var lang = root.getAttribute("data-lang") || "pt";
    if (forceSingle) { root.classList.add("wide"); root.style.setProperty("--ratio", root.getAttribute("data-ratio") || "1.7778"); }
    var pattern = root.getAttribute("data-src");
    var altEl = document.getElementById(root.getAttribute("data-alt") || "");
    var alts = [];
    try { alts = JSON.parse(altEl.textContent); } catch (e) {}
    var f = 0;               // current face index (0-based): the right page of the open spread, or the shown page
    var s = 0;               // state = number of flipped leaves
    var leaves = [], busy = false;

    var PT = /^pt/i.test(document.documentElement.lang || "");
    var T = PT ? { book: "Livrete", prev: "Páginas anteriores", prevT: "Anterior", next: "Páginas seguintes", nextT: "Seguinte", fsA: "Ecrã inteiro", fsT: "Ecrã inteiro", hint: "Clique nos cantos, use as setas ou deslize para virar as páginas.", page: "Página ", blank: "em branco", pages: "Páginas ", of: " de " }
      : { book: "Booklet", prev: "Previous pages", prevT: "Previous", next: "Next pages", nextT: "Next", fsA: "Full screen", fsT: "Full screen", hint: "Click the edges, use the arrows or swipe to turn the pages.", page: "Page ", blank: "blank", pages: "Pages ", of: " of " };
    root.innerHTML =
      '<div class="fb-stage" tabindex="0" role="group" aria-roledescription="book" aria-label="' + (root.getAttribute("data-label") || T.book) + '"><div class="fb-book"></div></div>' +
      '<div class="fb-controls"><button type="button" class="fb-prev" aria-label="' + T.prev + '">&larr; ' + T.prevT + '</button>' +
      '<span class="fb-status" role="status" aria-live="polite"></span>' +
      '<button type="button" class="fb-next" aria-label="' + T.next + '">' + T.nextT + ' &rarr;</button>' +
      '<button type="button" class="fb-full" aria-label="' + T.fsA + '">&#x26F6; ' + T.fsT + '</button></div>' +
      '<p class="fb-hint">' + T.hint + '</p>';
    var stage = root.querySelector(".fb-stage"), book = root.querySelector(".fb-book");
    var prev = root.querySelector(".fb-prev"), next = root.querySelector(".fb-next");
    var status = root.querySelector(".fb-status"), full = root.querySelector(".fb-full");
    if (!root.requestFullscreen && !root.webkitRequestFullscreen) full.hidden = true;

    function face(i) {
      var d = document.createElement("div");
      d.className = "fb-face " + (i % 2 === 0 || single.matches ? "front" : "back");
      if (i >= N) return d;
      var im = document.createElement("img");
      im.width = +iw; im.height = +ih; im.decoding = "async";
      im.alt = alts[i] ? T.page + (i + 1) + ": " + alts[i] : T.page + (i + 1) + ": " + T.blank;
      im.lang = lang;
      im.setAttribute("data-src", pattern.replace("%n", ("0" + (i + 1)).slice(-2)));
      d.appendChild(im);
      return d;
    }
    function build() {
      book.innerHTML = ""; leaves = [];
      root.classList.toggle("single", single.matches);
      var count = single.matches ? N : N / 2;
      for (var i = 0; i < count; i++) {
        var leaf = document.createElement("div");
        leaf.className = "fb-leaf";
        if (single.matches) { leaf.appendChild(face(i)); }
        else {
          var a = face(2 * i), b = face(2 * i + 1);
          a.classList.add("front"); b.classList.remove("front"); b.classList.add("back");
          leaf.appendChild(a); leaf.appendChild(b);
        }
        book.appendChild(leaf); leaves.push(leaf);
      }
      s = single.matches ? Math.min(f, N - 1) : (f === 0 ? 0 : Math.min(Math.ceil(f / 2), N / 2));
      render(true);
    }
    function maxState() { return single.matches ? N - 1 : N / 2; }
    function zFor(i) { return i < s ? i + 1 : leaves.length * 2 - i; }
    function load(from, to) {
      book.querySelectorAll("img[data-src]").forEach(function (im) {
        var n = parseInt(im.getAttribute("data-src").match(/(\d+)\.jpg$/)[1], 10) - 1;
        if (n >= from && n <= to) { im.src = im.getAttribute("data-src"); im.removeAttribute("data-src"); }
      });
    }
    function render(instant) {
      leaves.forEach(function (l, i) {
        l.classList.toggle("flipped", i < s);
        if (instant) l.style.zIndex = zFor(i);
      });
      // centre the book when closed (spread mode only)
      var shift = 0;
      if (!single.matches) shift = s === 0 ? -25 : (s === maxState() ? 25 : 0);
      book.style.transform = "translateX(" + shift + "%)";
      var shown = single.matches ? [s] : (s === 0 ? [0] : (s === maxState() ? [N - 1] : [2 * s - 1, 2 * s]));
      f = single.matches ? s : (s === 0 ? 0 : 2 * s - 1);
      var lo = Math.min.apply(null, shown) - 3, hi = Math.max.apply(null, shown) + 4;
      load(lo, hi);
      status.textContent = shown.length === 1 ? T.page + (shown[0] + 1) + T.of + N : T.pages + (shown[0] + 1) + "–" + (shown[1] + 1) + T.of + N;
      prev.disabled = s === 0; next.disabled = s === maxState();
    }
    function go(dir) {
      var t = s + dir;
      if (busy || t < 0 || t > maxState()) return;
      var moving = dir > 0 ? s : s - 1;
      leaves[moving].style.zIndex = 500;
      s = t; render(false);
      busy = true;
      var done = reduce ? 0 : 520;
      setTimeout(function () { leaves.forEach(function (l, i) { l.style.zIndex = zFor(i); }); }, done);
      setTimeout(function () { busy = false; }, reduce ? 0 : 620);
    }
    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
    full.addEventListener("click", function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    });
    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });
    var x0 = null, moved = false;
    stage.addEventListener("pointerdown", function (e) { x0 = e.clientX; moved = false; });
    stage.addEventListener("pointerup", function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { go(dx < 0 ? 1 : -1); return; }
      var r = stage.getBoundingClientRect(), rel = (e.clientX - r.left) / r.width;
      if (s === 0) go(1); else if (s === maxState() && !single.matches) go(-1);
      else go(rel > 0.5 ? 1 : -1);
    });
    narrow.addEventListener ? narrow.addEventListener("change", build) : narrow.addListener(build);
    build();
  }
  document.querySelectorAll(".flipbook").forEach(init);
})();
