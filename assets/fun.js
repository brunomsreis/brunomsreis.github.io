/*
 * Small playful touches, all optional and local to the visitor's browser:
 *  1. Projects you have opened "light on" (yellow glow) on the home page,
 *     the portfolio and the "Next project" card. Stored only in localStorage
 *     (key "visited-projects"); nothing is sent anywhere.
 *  2. Easter eggs: click the home-page asterisk five times, or type the
 *     Konami code anywhere.
 */
(function () {
  "use strict";
  var KEY = "visited-projects";
  var d = document, w = window;
  var reduce = w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function norm(path) {
    return path.replace(/index\.html$/, "").replace(/\/+$/, "") || "/";
  }
  function read() {
    try { return JSON.parse(w.localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function write(list) {
    try { w.localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage blocked */ }
  }

  var css = d.createElement("style");
  css.textContent =
    ".is-visited{position:relative}" +
    ".portfolio-item.is-visited,.pn-next.is-visited{box-shadow:0 0 0 2px #ffed00,0 0 22px rgba(255,237,0,.45)}" +
    ".work-item .is-visited .work-image{box-shadow:0 0 0 2px #ffed00,0 0 22px rgba(255,237,0,.45);border-radius:10px}" +
    ".visited-dot{position:absolute;top:10px;right:10px;z-index:3;background:#ffed00;color:#111;font:700 .72rem/1 Montserrat,Arial,sans-serif;padding:5px 9px;border-radius:30px;pointer-events:none}" +
    ".fun-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;background:#111;color:#fff;border:2px solid #ffed00;border-radius:30px;padding:12px 20px;font:600 .95rem/1.3 Montserrat,Arial,sans-serif;max-width:90vw;text-align:center}" +
    ".fun-toast a{color:#ffed00}" +
    ".fun-star{position:fixed;z-index:9998;pointer-events:none;font-size:22px;animation:fun-fly 1.4s ease-out forwards}" +
    "@keyframes fun-fly{from{transform:translate(0,0) scale(.6) rotate(0);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(1.3) rotate(240deg);opacity:0}}";
  d.head.appendChild(css);

  function init() {
    var path = norm(w.location.pathname);

    /* 1. Record this project page as seen (only pages that end with the project navigation) */
    var list = read();
    if (d.querySelector(".project-nav") && list.indexOf(path) === -1) {
      list.push(path);
      write(list);
    }

    /* Mark the links to projects already seen */
    var seen = {};
    list.forEach(function (p) { seen[p] = true; });
    d.querySelectorAll(".portfolio-item, .work-item a, .pn-next").forEach(function (a) {
      if (!a.pathname) return;
      if (seen[norm(a.pathname)]) {
        a.classList.add("is-visited");
        if (a.classList.contains("portfolio-item")) {
          var b = d.createElement("span");
          b.className = "visited-dot";
          b.textContent = "Seen";
          a.appendChild(b);
        }
      }
    });
    var counter = d.getElementById("explored");
    if (counter) {
      var total = d.querySelectorAll(".portfolio-item").length;
      var count = 0;
      d.querySelectorAll(".portfolio-item").forEach(function (a) { if (seen[norm(a.pathname)]) count++; });
      counter.textContent = count ? "You have lit up " + count + " of " + total + " projects." : "";
    }

    /* 2. Easter eggs */
    var toastTimer;
    function toast(html) {
      var t = d.querySelector(".fun-toast");
      if (!t) {
        t = d.createElement("div");
        t.className = "fun-toast";
        t.setAttribute("role", "status");
        d.body.appendChild(t);
      }
      t.innerHTML = html;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { t.remove(); }, 6000);
    }
    function burst(x, y) {
      if (reduce) return;
      for (var i = 0; i < 18; i++) {
        var s = d.createElement("span");
        s.className = "fun-star";
        s.setAttribute("aria-hidden", "true");
        s.textContent = i % 3 ? "✦" : "✱";
        s.style.left = x + "px";
        s.style.top = y + "px";
        s.style.color = "#ffed00";
        var a = Math.random() * Math.PI * 2, r = 80 + Math.random() * 140;
        s.style.setProperty("--dx", Math.cos(a) * r + "px");
        s.style.setProperty("--dy", Math.sin(a) * r + "px");
        d.body.appendChild(s);
        setTimeout(function (el) { el.remove(); }.bind(null, s), 1500);
      }
    }
    var star = d.querySelector(".doodle-star");
    if (star) {
      var clicks = 0, clickTimer;
      star.addEventListener("click", function (e) {
        clicks++;
        clearTimeout(clickTimer);
        clickTimer = setTimeout(function () { clicks = 0; }, 1500);
        if (clicks >= 5) {
          clicks = 0;
          burst(e.clientX, e.clientY);
          toast("✱ You found the asterisk. Say hi? <a href=\"/contact/\">Let&rsquo;s talk</a>");
        }
      });
    }
    var code = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"], pos = 0;
    d.addEventListener("keydown", function (e) {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName)) return;
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = k === code[pos] ? pos + 1 : (k === code[0] ? 1 : 0);
      if (pos === code.length) {
        pos = 0;
        burst(w.innerWidth / 2, w.innerHeight / 2);
        toast("🕹️ Konami code! Lights on. <a href=\"/places.html\">See where I have been</a>");
      }
    });
  }

  if (d.readyState !== "loading") init();
  else d.addEventListener("DOMContentLoaded", init);
})();
