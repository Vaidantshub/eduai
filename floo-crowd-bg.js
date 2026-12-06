/* ═══════════════════════════════════════════════════════════════════════════
   EDUAI Layer-0 Background — Obsidian Aurora Orb + Parallax Walking Crowd
   Adapted from components/ui/modren-and-stunning-hero-section.tsx
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  var PEEPS = [
    "381d6479-f5b5-49ca-82f3-474c87c62996",
    "9df39fca-20db-4273-bf7e-488d04a13321",
    "3c8ee64a-67b3-4a2c-84d5-c665c725e7c5",
    "3ccafa92-f479-4885-a6fb-0af92993b7f6",
    "735686b6-9bd5-4ab1-9fe6-59c50b5e2eb0",
    "3f775475-8920-4f55-b7c1-16bf192a0b1f",
    "b56ceaf5-7fb3-40a2-bb1a-d41c547c71ca",
    "4bd0452d-b321-4488-b57a-0c52dc73ceb1",
    "5d3553c5-a46f-4238-bcb5-02ff60b0f907",
    "6669baf9-e6d8-476b-abd4-e3d52517aee8",
    "2a2fffcb-9e4e-4610-a2ec-c2c334e29001",
    "742a5c0b-c77f-4ab3-96eb-dbca387f5ff8",
    "da0b3073-d6fd-46d2-a1f6-747fbfedf2b1",
    "d9738cd5-9685-47c4-9eab-e004c4d83776",
    "706557e0-8408-4b07-bcab-2968cf4c493e"
  ].map(function (id) {
    return "https://floo.design/api/a/" + id + ".svg";
  });

  function mountFlooBg() {
    var root = document.getElementById("floo-bg");
    var crowd = document.getElementById("floo-crowd-stage");
    if (!root || !crowd || root.dataset.mounted === "1") return;
    root.dataset.mounted = "1";

    var mq = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var reducedMotion = !!(mq && mq.matches);

    var people = [];
    var mx = 0;
    var tx = 0;
    var last = (window.performance ? performance.now() : Date.now());
    var frame = 0;

    function place(person, anywhere) {
      var t = 31 + Math.random() * 54;
      var width = 146 + (t - 31.8) * 2.62;
      person.t = t;
      person.dir = Math.random() < 0.5 ? 1 : -1;
      person.speed = 108 / (9 + Math.random() * 27);
      person.x = anywhere
        ? -5 + Math.random() * 110
        : (person.dir > 0 ? -5 : 104);
      person.depth = (t - 31) / 54;

      person.wrapper.style.cssText =
        "top:" + t.toFixed(2) + "%;" +
        "width:" + width.toFixed(1) + "px;" +
        "height:" + (width * 1.35).toFixed(1) + "px;" +
        "z-index:" + Math.floor(t) + ";";

      person.image.style.display = "block";
      person.image.src = PEEPS[Math.floor(Math.random() * PEEPS.length)];
      person.image.style.filter = "blur(" + Math.max(0.04, (78 - t) * 0.05).toFixed(2) + "px)";
      person.image.style.transform = "scaleX(" + person.dir + ")";
    }

    var count = 64;
    for (var i = 0; i < count; i++) {
      var wrapper = document.createElement("div");
      wrapper.className = "floo-peep-wrap";

      var element = document.createElement("div");
      element.className = "floo-peep-el";

      var img = document.createElement("img");
      img.alt = "";
      img.draggable = false;
      img.decoding = "async";
      img.className = "floo-peep-img";
      img.onerror = function () { this.style.display = "none"; };

      element.appendChild(img);
      wrapper.appendChild(element);
      crowd.appendChild(wrapper);

      var person = { wrapper: wrapper, element: element, image: img, t: 31, dir: 1, speed: 6, x: 0, depth: 0 };
      place(person, true);
      people.push(person);
    }

    function applyPositions(dt) {
      mx += (tx - mx) * 0.06;
      for (var i = 0; i < people.length; i++) {
        var p = people[i];
        if (!reducedMotion && dt > 0) {
          p.x += p.dir * p.speed * dt;
          if (p.x > 104 || p.x < -6) place(p, false);
        }
        p.element.style.transform = "translate3d(calc(-50% + " + p.x.toFixed(2) + "vw), -50%, 0)";
        p.wrapper.style.transform = "translate3d(" + (-mx * p.depth * 3).toFixed(2) + "vw, 0, 0)";
      }
    }

    function animate(now) {
      frame = 0;
      if (reducedMotion || document.hidden) return;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      applyPositions(dt);
      frame = window.requestAnimationFrame(animate);
    }

    function kick() {
      if (!frame && !reducedMotion && !document.hidden) {
        last = window.performance ? performance.now() : Date.now();
        frame = window.requestAnimationFrame(animate);
      }
    }

    window.addEventListener("pointermove", function (event) {
      var w = window.innerWidth || 1440;
      tx = event.clientX / w - 0.5;
      if (reducedMotion) applyPositions(0);
    }, { passive: true });

    document.addEventListener("visibilitychange", kick);

    if (mq && mq.addEventListener) {
      mq.addEventListener("change", function () {
        reducedMotion = !!mq.matches;
        if (reducedMotion && frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        } else {
          kick();
        }
      });
    }

    applyPositions(0);
    kick();

    window.EDUAIFlooBg = { peopleCount: people.length, kick: kick };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountFlooBg);
  } else {
    mountFlooBg();
  }
})();
