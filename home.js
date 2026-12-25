// The characters of the games walk around on the page. They stand on whatever has data-floor.
// Puf's monster keeps the rule of his game: it moves only while Puf looks the other way.
(function () {
  "use strict";
  var root = document.documentElement, stage = document.getElementById("stage");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var I = "#1b0a2e", G = 1500;
  function lang() { return root.classList.contains("only-en") ? "en" : "tr"; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  // ---------- drawings, all facing right, feet on the bottom edge ----------
  var PUF = '<svg viewBox="0 0 64 78" width="58" height="71">' +
    '<g class="tail"><path d="M5 34Q-5 39-9 52" fill="none" stroke="' + I + '" stroke-width="12" stroke-linecap="round"/><path d="M5 34Q-5 39-9 52" fill="none" stroke="#ff3d6e" stroke-width="5.5" stroke-linecap="round"/></g>' +
    '<path d="M25 24Q14 12 20 2Q30 6 29 24Z" fill="#fff" stroke="' + I + '" stroke-width="3.5" stroke-linejoin="round"/><path d="M22 9L26 20" stroke="#9a94a8" stroke-width="2" stroke-linecap="round"/>' +
    '<g fill="#fff" stroke="' + I + '" stroke-width="3.5"><rect class="lg" x="17" y="66" width="13" height="10" rx="4.5"/><rect class="lg" x="36" y="66" width="13" height="10" rx="4.5"/></g>' +
    '<path d="M9 21Q32 25 55 21Q62 20 60 28Q57 45 60 63Q61 71 54 70Q32 66 10 70Q3 71 4 63Q7 45 4 28Q2 20 9 21Z" fill="#ffd84d" stroke="' + I + '" stroke-width="4"/>' +
    '<path d="M7 62Q32 59 57 62L57 66Q32 63 8 67Z" fill="#f0b429"/><path d="M12 44Q11 52 12 57" stroke="#fff3b8" stroke-width="3" stroke-linecap="round" fill="none"/>' +
    '<ellipse cx="22" cy="57" rx="4" ry="2.6" fill="#ff9d6e"/>' +
    '<g class="open"><g fill="#fff" stroke="' + I + '" stroke-width="3"><ellipse cx="31" cy="48" rx="8" ry="9.5"/><ellipse cx="50" cy="48" rx="7.5" ry="9.5"/></g><g fill="' + I + '"><circle cx="34" cy="49" r="4.6"/><circle cx="53" cy="49" r="4.4"/></g><g fill="#fff"><circle cx="35.6" cy="47" r="1.7"/><circle cx="54.6" cy="47" r="1.7"/></g></g>' +
    '<path class="smile" d="M37 60Q41 64 45 60" fill="none" stroke="' + I + '" stroke-width="3" stroke-linecap="round"/><path class="gulp" d="M35 62Q37.500 58 40 61T45 61T49 60" fill="none" stroke="' + I + '" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M4 29Q32 37 60 29L60 39Q32 47 4 39Z" fill="#ff3d6e" stroke="' + I + '" stroke-width="3.5" stroke-linejoin="round"/><circle cx="5" cy="34" r="5" fill="#ff3d6e" stroke="' + I + '" stroke-width="3.500"/>' +
    '<circle cx="59" cy="59" r="5" fill="#ffd84d" stroke="' + I + '" stroke-width="3.5"/></svg>';

  var CREEP = '<svg viewBox="0 0 108 72" width="92" height="61">' +
    '<g class="m" stroke="' + I + '" stroke-width="4" stroke-linejoin="round"><path d="M12 34L9 10L25 29Z"/><path d="M27 29L25 6L40 26Z"/><path d="M43 26L42 7L56 25Z"/><path d="M59 25L60 9L72 25Z"/></g>' +
    '<g class="md" stroke="' + I + '" stroke-width="3.5"><rect class="lg" x="14" y="59" width="11" height="11" rx="5"/><rect class="lg" x="33" y="59" width="11" height="11" rx="5"/><rect class="lg" x="66" y="59" width="11" height="11" rx="5"/><rect class="lg" x="84" y="59" width="11" height="11" rx="5"/></g>' +
    '<path class="m" d="M4 48Q4 28 28 26Q60 20 86 26Q104 32 104 49Q104 63 90 63L18 63Q4 63 4 48Z" stroke="' + I + '" stroke-width="4.5"/>' +
    '<path d="M14 42Q17 34 30 33" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/>' +
    '<g class="wake"><g fill="#fff" stroke="' + I + '" stroke-width="3"><circle cx="69" cy="39" r="8.500"/><circle cx="89" cy="39" r="8.500"/></g><g fill="' + I + '"><circle cx="72" cy="40" r="4.4"/><circle cx="92" cy="40" r="4.4"/></g><path d="M58 28L77 35M101 28L83 35" stroke="' + I + '" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M60 49L101 48Q98 60 80 60Q63 60 60 49Z" fill="#5c1230" stroke="' + I + '" stroke-width="3" stroke-linejoin="round"/><path d="M63 50L67 55L71 50L75 55L79 50L83 55L87 49.500L91 54L95 49.500L98 53L99 49Z" fill="#fff"/></g>' +
    '<g class="sleep"><path d="M62 41Q69 48 76 41M83 41Q90 48 97 41" fill="none" stroke="' + I + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="81" cy="54" r="3" fill="#5c1230" stroke="' + I + '" stroke-width="2.500"/>' +
    '<g class="flower"><path d="M36 28L36 16" stroke="' + I + '" stroke-width="8" stroke-linecap="round"/><path d="M36 28L36 14" stroke="#5fa08d" stroke-width="4"/><g fill="#fff" stroke="' + I + '" stroke-width="3"><circle cx="36" cy="-3" r="6"/><circle cx="45" cy="3" r="6"/><circle cx="42" cy="13" r="6"/><circle cx="30" cy="13" r="6"/><circle cx="27" cy="3" r="6"/></g><circle cx="36" cy="5" r="9" fill="#fff"/><circle cx="36" cy="5" r="5" fill="#ffb45e"/></g></g></svg>';

  var DOT = '<svg viewBox="0 0 92 84" width="68" height="62"><defs><radialGradient id="lime" cx=".42" cy=".25" r=".85"><stop offset="0" stop-color="#e4f94a"/><stop offset=".55" stop-color="#b9e62f"/><stop offset="1" stop-color="#57b81c"/></radialGradient></defs>' +
    '<g fill="#17141f" stroke="#111" stroke-width="3"><ellipse class="lg" cx="35" cy="75" rx="12" ry="7"/><ellipse class="lg" cx="58" cy="75" rx="12" ry="7"/></g>' +
    '<circle cx="46" cy="38" r="33" fill="url(#lime)" stroke="#111" stroke-width="4.500"/><path d="M25 22Q31 13 41 11" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="6" stroke-linecap="round"/>' +
    '<g fill="#ff9f6b" fill-opacity=".75"><ellipse cx="32" cy="50" rx="6" ry="4"/><ellipse cx="73" cy="47" rx="4" ry="4"/></g>' +
    '<g fill="#111"><ellipse cx="44" cy="36" rx="6.500" ry="10"/><ellipse cx="66" cy="35" rx="6" ry="10"/></g><g fill="#fff"><circle cx="46" cy="32" r="3"/><circle cx="68" cy="31" r="3"/><circle cx="43" cy="42" r="1.600"/><circle cx="65" cy="41" r="1.600"/></g>' +
    '<path d="M36 21L50 21M62 19L73 12" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M47 55Q60 58 68 48" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/>' +
    '<g fill="#fff" stroke="#111" stroke-width="3.500"><circle class="hand" cx="10" cy="50" r="8"/><circle class="hand" cx="82" cy="50" r="8"/></g></svg>';

  var BLOT = '<svg viewBox="0 0 60 80" width="48" height="64"><path d="M30 4C35 16 56 34 56 53A26 25 0 0 1 4 53C4 34 25 16 30 4Z" fill="#1f3c9e" stroke="#0e1a44" stroke-width="3" stroke-linejoin="round"/><ellipse cx="17" cy="38" rx="3.500" ry="6" transform="rotate(22 17 38)" fill="#fff" fill-opacity=".35"/>' +
    '<g fill="#fff"><ellipse cx="26" cy="50" rx="7.500" ry="8.500"/><ellipse cx="44" cy="50" rx="7" ry="8.500"/></g><g fill="#0e1a44"><circle cx="29" cy="51" r="3.800"/><circle cx="47" cy="51" r="3.800"/></g><path d="M28 64L43 64Q42 71 35.500 71Q29 71 28 64Z" fill="#fff"/></svg>';

  function bead(color) {
    return '<svg viewBox="0 0 34 36" width="30" height="32"><g fill="#2b2447"><rect class="lg" x="7" y="28" width="7" height="7" rx="3"/><rect class="lg" x="20" y="28" width="7" height="7" rx="3"/></g><rect x="3" y="3" width="28" height="28" rx="8" fill="' + color + '" stroke="#2b2447" stroke-width="3.500"/><rect x="7.500" y="6.500" width="19" height="6" rx="3" fill="#fff" fill-opacity=".45"/><g fill="#2b2447"><circle cx="17" cy="19" r="2.500"/><circle cx="25" cy="19" r="2.500"/></g></svg>';
  }

  var SAYS = {
    puf: { tr: ["Arkamda biri mi var?", "Bakınca duruyor, yemin ederim!", "Korkmuyorum. Birazcık."], en: ["Is someone behind me?", "It stops when I look, I swear!", "I'm not scared. Just a bit."] },
    awake: { tr: ["Şşş! Arkasını dönmesin.", "Kimse yok, devam et."], en: ["Shh! Don't tell him.", "Nobody here, carry on."] },
    stone: { tr: ["Ben taşım.", "Ben hep böyleydim.", "Bak, çiçeğim bile var."], en: ["I'm a rock.", "I was always like this.", "Look, I even have a flower."] },
    dot: { tr: ["Ben olsam basmazdım.", "O tuş yalan söylüyor.", "Alt tarafı bir tuş!"], en: ["I wouldn't press that.", "That button is lying.", "It's just a button!"] },
    blot: { tr: ["Çizgimi kendim çizerim!", "Silgi gören oldu mu?", "Hoppa! Leke bende."], en: ["I draw my own line!", "Has anyone seen an eraser?", "Oops! That stain is mine."] },
    beads: { tr: ["Sıraya gir!", "Geçit töreni başlasın!", "Kırmızı, kaynak yapma!"], en: ["Get in line!", "Let the parade begin!", "Red, no cutting in!"] },
    hi: { tr: ["Selam!", "Naber?", "Hoş geldin!"], en: ["Hi!", "What's up?", "Hello there!"] },
    told: { tr: ["Ben demiştim!"], en: ["I told you!"] }
  };

  // ---------- floors ----------
  var floors = [], width = 0, head = 0;
  function measure() {
    var top = window.pageYOffset;
    width = document.body.clientWidth;
    floors = [].map.call(document.querySelectorAll("[data-floor]"), function (e) {
      var r = e.getBoundingClientRect();
      return { l: r.left + 14, r: r.right - 14, y: r.top + top };
    });
    var h = document.querySelector("h1").getBoundingClientRect();
    head = h.top + top + h.height / 2;
  }

  // ---------- one character ----------
  function make(kind, art, w, floor, at, speed) {
    var el = document.createElement("div"), f = document.createElement("div"), b = document.createElement("div");
    el.className = "c " + kind; f.className = "f"; b.className = "b"; f.innerHTML = art;
    el.appendChild(b); el.appendChild(f); stage.appendChild(el);
    var fl = floors[floor], a = {
      kind: kind, el: el, f: f, b: b, legs: [].slice.call(f.querySelectorAll(".lg")), w: w, h: +f.firstChild.getAttribute("height"),
      floor: floor, x: fl.l + (fl.r - fl.l) * at, y: fl.y, vx: 0, vy: 0, dir: 1, speed: speed, air: false, walk: true,
      until: 0, step: Math.random() * 6, sq: 0, sv: 0, talk: 0, met: 0, seen: 0, came: 0
    };
    el.addEventListener("click", function () { poke(a); });
    return a;
  }
  function lines(a) { return SAYS[a.kind === "creep" ? (a.stone ? "stone" : "awake") : a.kind]; }
  function say(a, set, time) {
    a.b.textContent = pick((set || lines(a))[lang()]);
    a.b.classList.add("on"); a.talk = now + (time || 2.4);
    a.bw = a.b.offsetWidth / 2 + 6;
  }
  function hop(a, vx, vy) { if (a.air || a.stone) return; a.air = true; a.vx = vx; a.vy = vy; a.sq = -.12; }
  function poke(a) { say(a); if (!calm.matches) hop(a, 0, -430); else draw(a); }
  function leap(a, to, tx) { // a jump that lands exactly on another floor
    var y1 = floors[to].y, apex = Math.min(a.y, y1) - 54, up = a.y - apex;
    var t = Math.sqrt(2 * up / G) + Math.sqrt(2 * (y1 - apex) / G);
    a.air = true; a.vy = -Math.sqrt(2 * G * up); a.vx = (tx - a.x) / t; a.goal = to; a.sq = -.2;
    if (Math.abs(tx - a.x) > 6) a.dir = tx > a.x ? 1 : -1;
    a.el.classList.add("air");
  }
  function room(a, x) { var fl = floors[a.floor]; return x > fl.l + a.w / 2 && x < fl.r - a.w / 2; }
  function clampTo(a, i, x) { var fl = floors[i]; return Math.max(fl.l + a.w / 2 + 2, Math.min(fl.r - a.w / 2 - 2, x)); }

  // Whoever is out of sight comes along with the reader, but never more than three at a time.
  function away(i) { var y = floors[i].y - window.pageYOffset; return y < 45 || y > window.innerHeight + 25; }
  function crowd(i) { return cast.filter(function (o) { return (o.goal === undefined ? o.floor : o.goal) === i; }).reduce(function (n, o) { return n + (o === lead ? 2 : 1); }, 0); }
  function called(a) { return away(a.floor) && cast.filter(function (o) { return !away(o.floor); }).length < 3; }
  function next(a) {
    var up = a.floor - 1, down = a.floor + 1;
    if (away(a.floor)) return floors[a.floor].y < window.pageYOffset + window.innerHeight * .5 ? down : up;
    var list = [up, down].filter(function (i) { return i >= 0 && i < floors.length && !away(i) && crowd(i) < 2; });
    list.sort(function (p, q) { return crowd(p) - crowd(q) || Math.random() - .5; });
    return list.length ? list[0] : -1;
  }

  var now = 0, last = 0, cast = [], puf, creep, dot, blot, lead, tail = [], trail = [], pointer = null, inkAt = 0;
  var COLORS = ["#f4525c", "#ff9a2e", "#ffd23f", "#2fc27a", "#37a3ff", "#9a6bff"], GAP = .56;

  function think(a) {
    if (a.air || a.stone) return;
    var fl = floors[a.floor], come = a !== creep && called(a);
    if (a === creep) return hunt();
    if (now > a.until || (come && now > a.came)) {
      var dice = come ? 1 : Math.random();
      if (a.walk && a !== lead && dice < .4) { a.walk = false; a.until = now + rnd(.8, 2); if (Math.random() < .25) say(a); return; }
      if (dice > .62) {
        var to = next(a);
        if (to >= 0) { leap(a, to, clampTo(a, to, a.x + rnd(-110, 110))); a.walk = true; a.until = now + rnd(4, 8); a.came = now + rnd(1.3, 2.2); return; }
      }
      if (!a.walk && Math.random() < .4) a.dir = -a.dir;
      a.walk = true; a.until = now + rnd(2.5, 6);
      if (a === dot && Math.random() < .5 && room(a, a.x + a.dir * 100)) return hop(a, a.dir * 130, -480);
    }
    if (a === puf && watch()) return;
    if ((a.dir > 0 && a.x > fl.r - a.w / 2) || (a.dir < 0 && a.x < fl.l + a.w / 2)) a.dir = -a.dir;
  }

  // Puf: jumps when it is right behind him, climbs over it when it is a stone.
  function watch() {
    if (creep.floor !== puf.floor || creep.air) return false;
    var d = creep.x - puf.x, near = Math.abs(d);
    if (creep.stone && d * puf.dir > 0 && near < 84) {
      var x = puf.x + puf.dir * 172;
      if (room(puf, x)) { hop(puf, puf.dir * 172 / .72, -540); return true; }
      puf.dir = -puf.dir; puf.walk = true; puf.until = now + 3;
      return true;
    }
    if (!creep.stone && d * puf.dir < 0 && near < 80) {
      puf.dir = -puf.dir; puf.scare = now + 1.3; puf.walk = false; puf.until = now + rnd(1, 1.8);
      hop(puf, 0, -330);
      if (Math.random() < .5) say(Math.random() < .5 ? puf : creep, null, 1.9);
      return true;
    }
    return false;
  }
  function hunt() {
    if (creep.floor !== puf.floor) {
      creep.walk = false;
      if (!creep.lost) creep.lost = now + 1.4;
      if (now > creep.lost && !puf.air) {
        var to = creep.floor + (puf.floor > creep.floor ? 1 : -1), side = to === puf.floor ? puf.x - puf.dir * 190 : creep.x;
        creep.lost = 0; leap(creep, to, clampTo(creep, to, side));
      }
      return;
    }
    creep.lost = 0;
    var d = puf.x - creep.x;
    creep.walk = now > creep.seen && Math.abs(d) > 60;
    if (Math.abs(d) > 12) creep.dir = d > 0 ? 1 : -1;
  }
  function gaze() { // seen: stone at once. unseen: a short wobble first, then it lives
    var s = !creep.air && creep.floor === puf.floor && (creep.x - puf.x) * puf.dir > 0;
    if (s && !creep.stone) { creep.stone = true; creep.walk = false; creep.el.classList.add("stone"); }
    if (!s && creep.stone) { creep.stone = false; creep.seen = now + .45; creep.el.classList.remove("stone"); creep.sv = 5; }
  }
  function greet() {
    for (var i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) {
      var a = [puf, dot, blot][i], b = [puf, dot, blot][j];
      if (a.floor !== b.floor || a.air || b.air || Math.abs(a.x - b.x) > 82 || now < a.met || now < b.met) continue;
      a.met = b.met = now + 14; a.dir = b.x > a.x ? 1 : -1; b.dir = -a.dir;
      a.walk = b.walk = false; a.until = b.until = now + 1.7;
      say(a, SAYS.hi, 1.6); hop(b, 0, -300);
    }
  }

  function move(a, dt) {
    if (a.air) {
      a.x += a.vx * dt; a.vy += G * dt; a.y += a.vy * dt;
      var to = a.goal === undefined ? a.floor : a.goal;
      if (a.vy > 0 && a.y >= floors[to].y) {
        a.floor = to; a.goal = undefined; a.y = floors[to].y; a.air = false; a.vx = 0; a.sq = .24; a.sv = 0;
        a.x = clampTo(a, to, a.x); a.el.classList.remove("air");
      }
    } else {
      a.y = floors[a.floor].y;
      if (a.walk && !a.stone) { a.x += a.dir * a.speed * dt; a.step += dt * a.speed * .19; }
    }
    a.sv += (-a.sq * 420 - a.sv * 17) * dt; a.sq += a.sv * dt;
  }
  function draw(a) {
    var lift = 0, tilt = 0, w = a.w, going = a.walk && !a.air && !a.stone;
    if (a === blot && going) { lift = Math.abs(Math.sin(a.step * .62)) * 13; tilt = Math.cos(a.step * .62) * 4; }
    else if (going) { lift = Math.abs(Math.sin(a.step)) * 2; tilt = Math.sin(a.step) * 2; }
    var stretch = a.air ? Math.min(.13, Math.abs(a.vy) / 7000) : 0, q = a.sq - stretch;
    a.el.style.transform = "translate(" + (a.x - w / 2).toFixed(1) + "px," + (a.y - a.h + 2).toFixed(1) + "px)";
    a.f.style.transform = "translateY(" + (-lift).toFixed(1) + "px) rotate(" + tilt.toFixed(1) + "deg) scale(" + (a.dir * (1 + q * .8)).toFixed(3) + "," + (1 - q).toFixed(3) + ")";
    for (var i = 0; i < a.legs.length; i++) a.legs[i].style.transform = going ? "translateY(" + (-Math.max(0, Math.sin(a.step + i * Math.PI)) * 5).toFixed(1) + "px)" : "";
    if (a.talk) {
      if (now > a.talk) { a.talk = 0; a.b.classList.remove("on"); }
      else a.b.style.marginLeft = (Math.max(a.bw, Math.min(width - a.bw, a.x)) - a.x).toFixed(0) + "px";
    }
  }

  // The parade: every bead repeats what the first one did a moment ago, jumps too.
  function lineUp() {
    trail = [];
    for (var t = GAP * 6; t > 0; t -= .05) trail.push({ t: now - t, x: lead.x - lead.dir * lead.speed * t, y: lead.y, d: lead.dir, a: false, s: lead.step - t * lead.speed * .19 });
  }
  function parade() {
    trail.push({ t: now, x: lead.x, y: lead.y, d: lead.dir, a: lead.air, s: lead.step });
    while (trail.length > 2 && trail[1].t < now - GAP * 6) trail.shift();
    var k = trail.length - 1;
    tail.forEach(function (b, i) {
      while (k > 0 && trail[k].t > now - GAP * (i + 1)) k--;
      var p = trail[k];
      if (b.air && !p.a) { b.sq = .24; b.sv = 0; }
      b.x = p.x; b.y = p.y; b.dir = p.d; b.air = p.a; b.step = p.s; b.walk = true; b.floor = lead.floor;
      b.sv += (-b.sq * 420 - b.sv * 17) * .016; b.sq += b.sv * .016;
      draw(b);
    });
  }
  function ink() {
    if (blot.air || !blot.walk || now < inkAt) return;
    inkAt = now + .42;
    var s = document.createElement("i");
    s.className = "ink"; s.style.left = (blot.x - 8) + "px"; s.style.top = (blot.y - 2) + "px";
    stage.insertBefore(s, stage.firstChild);
    setTimeout(function () { s.remove(); }, 3600);
  }
  function eyes() { // the letters of the title look at the mouse, or at Puf
    var tx = pointer ? pointer.x : puf.x, ty = pointer ? pointer.y : puf.y - 30 - window.pageYOffset;
    if (window.pageYOffset > head + 80) return;
    var dx = tx - width / 2, dy = ty - head + window.pageYOffset, l = Math.max(120, Math.hypot(dx, dy));
    root.style.setProperty("--px", (dx / l).toFixed(2)); root.style.setProperty("--py", (dy / l).toFixed(2));
  }

  function frame(ms) {
    if (calm.matches) return;
    var t = ms / 1000, dt = Math.min(.04, t - last || 0); last = t; now += dt;
    gaze(); greet();
    cast.forEach(function (a) { think(a); move(a, dt); draw(a); });
    puf.el.classList.toggle("scared", now < (puf.scare || 0));
    parade(); ink(); eyes();
    requestAnimationFrame(frame);
  }
  function still() { now += 3; measure(); cast.concat(tail).forEach(function (a, i) { a.air = false; a.walk = false; a.y = floors[a.floor].y; draw(a); }); }

  // ---------- the button nobody should press ----------
  var presses = 0, NO = {
    tr: ["Basma dedim!", "Yine mi?", "Her yer boncuk oldu!", "Dinlemiyorsun ki…", "Tamam, bas."],
    en: ["I said don't!", "Again?", "Beads everywhere!", "You never listen…", "Fine, press it."]
  };
  function press() {
    var i = presses++ % NO.tr.length, b = document.getElementById("dont");
    b.querySelector("[lang=tr]").textContent = NO.tr[i]; b.querySelector("[lang=en]").textContent = NO.en[i];
    if (!cast.length) return;
    say(dot, SAYS.told, 2);
    if (calm.matches || !document.body.animate) return;
    cast.forEach(function (a) { hop(a, 0, rnd(-620, -420)); });
    for (var n = 0; n < 28; n++) (function () {
      var d = document.createElement("i"), h = window.innerHeight, x = rnd(0, width - 18), s = rnd(-60, 60);
      d.className = "bead"; d.style.left = x + "px"; d.style.background = pick(COLORS); document.body.appendChild(d);
      d.animate([{ transform: "none", easing: "ease-in" }, { transform: "translate(" + s + "px," + (h - 6) + "px) rotate(300deg)", easing: "ease-out", offset: .6 }, { transform: "translate(" + s * 1.5 + "px," + (h - 90) + "px) rotate(420deg)", easing: "ease-in", offset: .8 }, { transform: "translate(" + s * 2 + "px," + (h + 40) + "px) rotate(560deg)" }],
        { duration: rnd(1300, 2200), delay: rnd(0, 500), fill: "both" }).onfinish = function () { d.remove(); };
    })();
  }

  document.getElementById("dont").addEventListener("click", press);
  document.getElementById("lang").addEventListener("click", function () {
    var l = lang() === "tr" ? "en" : "tr";
    root.className = "js only-" + l; root.lang = l;
    try { localStorage.setItem("dgn-lang", l); } catch (e) { }
  });
  root.lang = lang();

  function start() {
    measure();
    if (floors.length < 6) return;
    lead = make("beads", bead(COLORS[0]), 30, 0, .55, 54);
    puf = make("puf", PUF, 58, 1, .62, 54);
    creep = make("creep", CREEP, 92, 1, .2, 82);
    dot = make("dot", DOT, 68, 3, .4, 62);
    blot = make("blot", BLOT, 48, 2, .6, 50);
    cast = [lead, puf, creep, dot, blot];
    for (var i = 1; i < 6; i++) { var b = make("beads", bead(COLORS[i]), 30, 0, .5, 54); b.x = lead.x - i * 30; tail.push(b); }
    cast.forEach(function (a, i) { a.until = rnd(3, 6); a.met = 4;
      if (i && !calm.matches) { a.air = true; a.goal = a.floor; a.y -= 150 + i * 60; a.el.classList.add("air"); } // they drop in
    });
    lineUp();
    new ResizeObserver(function () {
      var old = floors; measure();
      if (calm.matches) return still();
      cast.forEach(function (a) { a.x = clampTo(a, a.floor, a.x); if (a.air && old[a.floor]) a.y += floors[a.floor].y - old[a.floor].y; });
      if (!lead.air) { lead.y = floors[lead.floor].y; lineUp(); }
    }).observe(document.body);
    window.addEventListener("pointermove", function (e) { pointer = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null; }, { passive: true });
    if (calm.matches) still(); else requestAnimationFrame(frame);
    if (calm.addEventListener) calm.addEventListener("change", function () { if (calm.matches) still(); else requestAnimationFrame(frame); });
  }
  if (document.readyState === "complete") start(); else window.addEventListener("load", start);
})();
