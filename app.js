/* ===== Chapter 2 – Interactive lecture logic ===== */
window.addEventListener("error", e => {
  const d = document.createElement("div");
  d.id = "jsError";
  d.style.cssText = "position:fixed;bottom:10px;right:10px;background:#ff6b81;color:#000;padding:8px 12px;border-radius:8px;z-index:999;font:12px monospace";
  d.textContent = "JS error: " + e.message + " (line " + e.lineno + ")";
  document.body.appendChild(d);
});

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a * b) / gcd(a, b);
const rand = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];

/** "SO4^2-" -> SO<sub>4</sub><sup>2−</sup> ; "CuSO4·5H2O" keeps 5 as coefficient */
function chem(s) {
  const [body, charge] = String(s).split("^");
  let out = body.replace(/([A-Za-z\)\]])(\d+)/g, "$1<sub>$2</sub>");
  if (charge !== undefined) out += "<sup>" + charge.replace("-", "−") + "</sup>";
  return out;
}
function ionStr(f, q, sign) { return chem(f + "^" + (q > 1 ? q : "") + sign); }
function nuclideHTML(sym, A, Z, q = 0) {
  const c = q === 0 ? "" : (Math.abs(q) === 1 ? "" : Math.abs(q)) + (q > 0 ? "+" : "−");
  return `<span class="nuclide"><span class="scripts"><span>${A}</span><span>${Z}</span></span><span class="sym">${sym}</span>${c ? `<span class="chg">${c}</span>` : ""}</span>`;
}
function visTracker(el) {
  const st = { v: true };
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { st.v = es[0].isIntersecting; }).observe(el);
  return st;
}
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }

/* ---------- nav: scroll spy + progress ---------- */
(function nav() {
  const links = $$("nav a.nav-link");
  const secs = links.map(a => $(a.getAttribute("href")));
  window.addEventListener("scroll", () => {
    const h = document.documentElement;
    $("#progress").style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + "%";
    let idx = 0;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < 160) idx = i; });
    links.forEach((l, i) => l.classList.toggle("active", i === idx && h.scrollTop > 200));
  });
})();

/* =========================================================
   1. DALTON
   ========================================================= */
$("#postulates").innerHTML = POSTULATES.map((p, i) =>
  `<div class="postulate"><span class="hint">click ↺</span><div class="n">POSTULATE ${i + 1}</div><div>${p.t}</div><div class="modern">${p.m}</div></div>`).join("");
$$(".postulate").forEach(el => (el.onclick = () => el.classList.toggle("open")));

/* Multiple proportions */
(function multiple() {
  const btns = $("#mpButtons");
  btns.innerHTML = MULTIPLE.map((s, i) => `<button data-i="${i}">${s.label}</button>`).join("");
  function render(i) {
    $$("button", btns).forEach(b => b.classList.toggle("on", +b.dataset.i === i));
    const s = MULTIPLE[i];
    const vals = s.comps.map(([f, a, b]) => ({ f, a, b, v: (b * s.m2) / (a * s.m1) }));
    const max = Math.max(...vals.map(v => v.v));
    const min = Math.min(...vals.map(v => v.v));
    $("#mpBars").innerHTML = `<div class="muted" style="font-size:.85rem;margin-bottom:6px">Grams of <b>${s.e2}</b> that combine with <b>1.00 g of ${s.e1}</b></div>` +
      vals.map(v => `<div class="bar-wrap"><div class="bar-label"><span class="formula">${v.f}</span><span>${v.v.toFixed(3)} g ${s.e2}</span></div><div class="bar"><div style="width:0" data-w="${(v.v / max) * 100}"></div></div></div>`).join("");
    setTimeout(() => $$("#mpBars .bar > div").forEach(d => (d.style.width = d.dataset.w + "%")), 30);
    const ratios = vals.map(v => v.v / min);
    let k = 1;
    while (k < 10 && !ratios.every(r => Math.abs(r * k - Math.round(r * k)) < 0.02)) k++;
    $("#mpRatio").innerHTML = `Ratio ${vals.map(v => v.f).join(" : ")} = <b>${ratios.map(r => Math.round(r * k)).join(" : ")}</b>. Small whole numbers ✔`;
  }
  btns.onclick = e => { if (e.target.dataset.i) render(+e.target.dataset.i); };
  render(0);
})();

/* Conservation of mass */
const ELCOL = { H: "#e7ebff", O: "#ff6b6b", N: "#4f8cff", C: "#6b7393", F: "#3ddc97", Na: "#b98cff", Cl: "#a3ff6b" };
function molDots(counts) {
  return `<span class="mol">` + Object.entries(counts).flatMap(([e, n]) => Array(n).fill(e))
    .map(e => `<span class="atom" style="background:${ELCOL[e]}">${e}</span>`).join("") + `</span>`;
}
(function conservation() {
  const btns = $("#comButtons");
  btns.innerHTML = REACTIONS.map((r, i) => `<button data-i="${i}">${r.eq}</button>`).join("");
  function tally(side) {
    const t = {};
    side.forEach(([coef, c]) => Object.entries(c).forEach(([e, n]) => (t[e] = (t[e] || 0) + coef * n)));
    return t;
  }
  function render(i) {
    $$("button", btns).forEach(b => b.classList.toggle("on", +b.dataset.i === i));
    const r = REACTIONS[i];
    const L = tally(r.left), R = tally(r.right);
    const mass = t => Object.entries(t).reduce((s, [e, n]) => s + n * MASSES[e], 0);
    const side = sp => sp.map(([coef, c]) => Array(coef).fill(molDots(c)).join("")).join(`<span class="plus">+</span>`);
    const els = Object.keys(L);
    $("#comView").innerHTML = `
      <div class="rxn"><div>${side(r.left)}</div><div class="arrow">→</div><div>${side(r.right)}</div></div>
      <table class="data"><thead><tr><th>Element</th><th>Atoms in reactants</th><th>Atoms in products</th></tr></thead>
      <tbody>${els.map(e => `<tr><td><span class="atom" style="background:${ELCOL[e]}">${e}</span></td><td>${L[e]}</td><td>${R[e]} ${L[e] === R[e] ? "✔" : "✘"}</td></tr>`).join("")}</tbody></table>
      <div class="note good">Total mass: reactants <b>${mass(L).toFixed(2)} amu</b> = products <b>${mass(R).toFixed(2)} amu</b>. No atoms created or destroyed.</div>`;
  }
  btns.onclick = e => { if (e.target.dataset.i) render(+e.target.dataset.i); };
  render(0);
})();

/* =========================================================
   2. SUBATOMIC DISCOVERIES
   ========================================================= */
(function crt() {
  let E = false, B = false;
  function target() { if (E && !B) return ["C", 230]; if (B && !E) return ["A", 70]; return ["B", 150]; }
  function render() {
    const [pt, t] = target();
    const y1 = (t + 750) / 6;
    const path = `M86,150 L300,150 Q360,150 420,${y1} L716,${t}`;
    let marks = "";
    if (B) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) marks += `<text x="${310 + i * 20}" y="${138 + j * 18}" fill="#b98cff" font-size="13" opacity=".8">⊗</text>`;
    $("#crt").innerHTML = `
      <defs>
        <linearGradient id="glass" x1="0" x2="1"><stop offset="0" stop-color="#101a3d"/><stop offset="1" stop-color="#16224f"/></linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <path d="M60,110 L430,110 L716,40 L716,260 L430,190 L60,190 Z" fill="url(#glass)" stroke="#3a4a8a" stroke-width="2"/>
      <rect x="716" y="40" width="10" height="220" fill="#1f6f4f"/>
      <text x="740" y="74" fill="#e7ebff" font-weight="700">A</text>
      <text x="740" y="154" fill="#e7ebff" font-weight="700">B</text>
      <text x="740" y="234" fill="#e7ebff" font-weight="700">C</text>
      <text x="694" y="285" fill="#9aa5d6" font-size="12">Fluorescent screen</text>
      <rect x="76" y="125" width="8" height="50" fill="#ff6b81"/><text x="40" y="215" fill="#ff9aab" font-size="12">Cathode (−)</text>
      <rect x="196" y="112" width="8" height="30" fill="#4f8cff"/><rect x="196" y="158" width="8" height="30" fill="#4f8cff"/>
      <text x="168" y="215" fill="#8fb6ff" font-size="12">Anode (+)</text>
      <path d="M80,125 L80,70 L200,70 L200,112" fill="none" stroke="#9aa5d6" stroke-dasharray="3 3"/>
      <text x="96" y="62" fill="#9aa5d6" font-size="12">High voltage</text>
      <rect x="300" y="116" width="120" height="6" fill="${E ? "#ff6b81" : "#3a4160"}"/>
      <rect x="300" y="178" width="120" height="6" fill="${E ? "#4f8cff" : "#3a4160"}"/>
      <text x="425" y="124" fill="${E ? "#ff9aab" : "#6b7393"}" font-weight="700">−</text>
      <text x="425" y="188" fill="${E ? "#8fb6ff" : "#6b7393"}" font-weight="700">+</text>
      ${marks}
      <text x="300" y="100" fill="${B ? "#b98cff" : "#6b7393"}" font-size="12">${B ? "Magnetic field ⊗ (into page)" : "magnet off"}</text>
      <text x="300" y="210" fill="${E ? "#e7ebff" : "#6b7393"}" font-size="12">${E ? "Electric field on" : "plates off"}</text>
      <path d="${path}" fill="none" stroke="#5dffb0" stroke-width="3" stroke-dasharray="8 8" filter="url(#glow)">
        <animate attributeName="stroke-dashoffset" from="32" to="0" dur="0.5s" repeatCount="indefinite"/>
      </path>
      <circle cx="719" cy="${t}" r="7" fill="#5dffb0" filter="url(#glow)"><animate attributeName="r" values="5;9;5" dur="1s" repeatCount="indefinite"/></circle>`;
    $("#crtE").textContent = "Electric field: " + (E ? "ON" : "OFF");
    $("#crtB").textContent = "Magnetic field: " + (B ? "ON" : "OFF");
    $("#crtE").classList.toggle("on", E);
    $("#crtB").classList.toggle("on", B);
    const msg = {
      "B0": "No fields: the rays travel in a straight line and hit point <b>B</b>.",
      "C": "Electric field only: the rays bend <b>toward the + plate</b> (point <b>C</b>). Opposite charges attract, so the rays must be <b>negative</b>.",
      "A": "Magnetic field only: the rays bend the other way to point <b>A</b>. A magnet only deflects <b>moving charged particles</b>.",
      "B2": "Both fields: the electric and magnetic effects <b>cancel</b>, so the beam hits <b>B</b>. Thomson balanced the two forces like this to measure the charge-to-mass ratio <b>e/m</b>."
    };
    $("#crtMsg").innerHTML = pt === "B" ? (E && B ? msg.B2 : msg.B0) : msg[pt];
  }
  $("#crtE").onclick = () => { E = !E; render(); };
  $("#crtB").onclick = () => { B = !B; render(); };
  render();
})();

/* Millikan */
(function millikan() {
  const cv = $("#oilCanvas"), ctx = cv.getContext("2d"), vis = visTracker(cv);
  const drops = [...Array(14)].map(() => ({ x: 30 + Math.random() * 340, y: 60 + Math.random() * 150, r: 3 + Math.random() * 3 }));
  let sel = -1, selN = 0, rows = [];
  function frame() {
    requestAnimationFrame(frame);
    if (!vis.v) return;
    ctx.fillStyle = "#070b18"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = "#ff6b81"; ctx.fillRect(20, 30, 360, 8);
    ctx.fillStyle = "#4f8cff"; ctx.fillRect(20, 222, 360, 8);
    ctx.fillStyle = "#e7ebff"; ctx.font = "bold 14px Inter, sans-serif";
    ctx.fillText("+", 384, 40); ctx.fillText("−", 384, 232);
    ctx.font = "11px Inter, sans-serif"; ctx.fillStyle = "#9aa5d6";
    ctx.fillText("charged plates", 160, 20); ctx.fillText("🔬 microscope view", 150, 252);
    drops.forEach((d, i) => {
      d.x += (Math.random() - 0.5) * 0.6; d.y += (Math.random() - 0.5) * 0.6;
      d.x = Math.max(25, Math.min(375, d.x)); d.y = Math.max(48, Math.min(212, d.y));
      ctx.fillStyle = i === sel ? "#ffc65c" : "rgba(255,198,92,.45)";
      circle(ctx, d.x, d.y, d.r); ctx.fill();
      if (i === sel) {
        ctx.strokeStyle = "#5dffb0"; ctx.lineWidth = 2; circle(ctx, d.x, d.y, d.r + 7); ctx.stroke();
        ctx.fillStyle = "#5dffb0"; ctx.font = "bold 12px Inter, sans-serif";
        ctx.fillText(`q = ${selN} × e`, d.x + 12, d.y - 8);
      }
    });
  }
  frame();
  function renderTable() {
    $("#dropTable tbody").innerHTML = rows.map((r, i) =>
      `<tr><td>${i + 1}</td><td class="mono">−${r.q.toFixed(3)} × 10⁻¹⁹</td><td>${(r.q / 1.6022).toFixed(2)} ≈ <b style="color:var(--good)">${r.n}</b></td></tr>`).join("") +
      (rows.length >= 3 ? `<tr><td colspan="3" style="color:var(--good)">Every charge is a whole-number multiple of <b>1.6022 × 10⁻¹⁹ C</b>, the charge of one electron!</td></tr>` : "");
  }
  $("#dropBtn").onclick = () => {
    const n = 1 + Math.floor(Math.random() * 6);
    const q = n * 1.6022 * (1 + (Math.random() - 0.5) * 0.012);
    rows.push({ n, q }); if (rows.length > 8) rows.shift();
    sel = Math.floor(Math.random() * drops.length); selN = n;
    renderTable();
  };
  $("#dropReset").onclick = () => { rows = []; sel = -1; renderTable(); };
})();

/* Radioactivity */
(function radioactivity() {
  const cv = $("#radCanvas"), ctx = cv.getContext("2d"), vis = visTracker(cv);
  let on = true, parts = [], t = 0;
  const T = { a: { c: "#ff9f43", vx: 2.5, a: 0.003, r: 4 }, b: { c: "#54a0ff", vx: 4, a: -0.018, r: 2.5 }, g: { c: "#a3ff6b", vx: 5, a: 0, r: 2 } };
  $("#radField").onclick = e => { on = !on; e.target.classList.toggle("on", on); e.target.textContent = "Plates: " + (on ? "ON" : "OFF"); };
  function statics() {
    ctx.fillStyle = "#3a4160"; ctx.fillRect(20, 110, 70, 80);
    ctx.fillStyle = "#070b18"; ctx.fillRect(60, 144, 30, 12);
    ctx.fillStyle = "#ffc65c"; circle(ctx, 55, 150, 8); ctx.fill();
    ctx.fillStyle = "#9aa5d6"; ctx.font = "12px Inter, sans-serif";
    ctx.fillText("Lead block +", 18, 208); ctx.fillText("radioactive source", 18, 222);
    ctx.fillStyle = on ? "#ff6b81" : "#444a66"; ctx.fillRect(250, 30, 350, 10);
    ctx.fillStyle = on ? "#4f8cff" : "#444a66"; ctx.fillRect(250, 260, 350, 10);
    ctx.fillStyle = "#fff"; ctx.font = "bold 20px Inter, sans-serif";
    ctx.fillText("+", 420, 24); ctx.fillText("−", 420, 292);
    ctx.fillStyle = "#2a3566"; ctx.fillRect(740, 10, 12, 280);
    ctx.font = "bold 18px Inter, sans-serif";
    if (on) {
      ctx.fillStyle = T.b.c; ctx.fillText("β", 760, 32);
      ctx.fillStyle = T.g.c; ctx.fillText("γ", 760, 156);
      ctx.fillStyle = T.a.c; ctx.fillText("α", 760, 208);
    } else { ctx.fillStyle = "#e7ebff"; ctx.fillText("αβγ", 755, 156); }
  }
  function frame() {
    requestAnimationFrame(frame);
    if (!vis.v) return;
    ctx.fillStyle = "rgba(7,11,24,0.2)"; ctx.fillRect(0, 0, cv.width, cv.height);
    statics();
    if (t++ % 4 === 0) parts.push({ k: "abg"[Math.floor(Math.random() * 3)], x: 90, y: 150 + (Math.random() - 0.5) * 4, vy: 0 });
    parts.forEach(p => {
      const ty = T[p.k];
      p.x += ty.vx;
      if (on && p.x > 250 && p.x < 600) p.vy += ty.a;
      p.y += p.vy;
      ctx.fillStyle = ty.c; circle(ctx, p.x, p.y, ty.r); ctx.fill();
    });
    parts = parts.filter(p => p.x < 740 && p.y > 0 && p.y < 300);
  }
  frame();
})();

/* =========================================================
   3. ATOMIC MODELS
   ========================================================= */
(function goldFoil() {
  const cv = $("#goldCanvas"), ctx = cv.getContext("2d"), vis = visTracker(cv);
  let model = "R", parts = [], pending = 0, t = 0, cnt = { p: 0, s: 0, b: 0 };
  const FX = 400, K = 0.2, centers = [...Array(6)].map((_, i) => 40 + 60 * i);
  const eOff = [[-12, -10], [10, -14], [14, 8], [-8, 14], [2, 0]];
  function setModel(m) {
    model = m; $("#gfThomson").classList.toggle("on", m === "T"); $("#gfRuth").classList.toggle("on", m === "R");
    reset();
  }
  function reset() { cnt = { p: 0, s: 0, b: 0 }; updateStats(); }
  function updateStats() { $("#gfPass").textContent = cnt.p; $("#gfSmall").textContent = cnt.s; $("#gfBack").textContent = cnt.b; }
  $("#gfThomson").onclick = () => setModel("T");
  $("#gfRuth").onclick = () => setModel("R");
  $("#gfBurst").onclick = () => (pending += 200);
  $("#gfReset").onclick = reset;
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
  function drawFoil() {
    centers.forEach(cy => {
      if (model === "T") {
        ctx.fillStyle = "rgba(255,107,129,.35)"; circle(ctx, FX, cy, 29); ctx.fill();
        ctx.fillStyle = "#6ea8ff"; eOff.forEach(([dx, dy]) => { circle(ctx, FX + dx, cy + dy, 3); ctx.fill(); });
      } else {
        ctx.strokeStyle = "rgba(110,168,255,.28)"; ctx.setLineDash([3, 4]); circle(ctx, FX, cy, 29); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = "#ffc65c"; circle(ctx, FX, cy, 3); ctx.fill();
      }
    });
    ctx.fillStyle = "#9aa5d6"; ctx.font = "12px Inter, sans-serif";
    ctx.fillText(model === "T" ? "Gold atoms: Thomson model (spread-out + charge)" : "Gold atoms: nuclear model (tiny dense nucleus)", 430, 16);
    ctx.fillText("α source →", 6, 16);
  }
  function frame() {
    requestAnimationFrame(frame);
    if (!vis.v) return;
    ctx.fillStyle = "rgba(7,11,24,0.25)"; ctx.fillRect(0, 0, cv.width, cv.height);
    drawFoil();
    let spawnN = Math.min(pending, 3); pending -= spawnN;
    if (t++ % 6 === 0) spawnN++;
    for (let i = 0; i < spawnN; i++) parts.push({ x: 0, y: 12 + Math.random() * 356, vx: 4, vy: 0, hit: false, c: "#ff9f43" });
    parts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (!p.hit && p.x >= FX) {
        p.hit = true;
        let ang;
        if (model === "T") { ang = gauss() * 0.01; cnt.p++; }
        else {
          const cy = centers.reduce((a, c) => (Math.abs(c - p.y) < Math.abs(a - p.y) ? c : a));
          const b = p.y - cy;
          const th = 2 * Math.atan(K / Math.max(Math.abs(b), 0.01));
          ang = (b < 0 ? -1 : 1) * th;
          const deg = (th * 180) / Math.PI;
          if (deg < 3) cnt.p++; else if (deg < 90) { cnt.s++; p.c = "#ffc65c"; } else { cnt.b++; p.c = "#ff6b81"; }
        }
        p.vx = 4 * Math.cos(ang); p.vy = 4 * Math.sin(ang);
        updateStats();
      }
      ctx.fillStyle = p.c; circle(ctx, p.x, p.y, p.c === "#ff6b81" ? 4 : 2.2); ctx.fill();
    });
    parts = parts.filter(p => p.x >= -5 && p.x <= 805 && p.y >= -5 && p.y <= 385);
  }
  frame();
})();

(function nucleusScale() {
  const s = $("#nucSize");
  function render() {
    const cm = +s.value, m = cm * 1000;
    $("#nucVal").textContent = cm.toFixed(1) + " cm";
    $("#nucDot").style.width = $("#nucDot").style.height = Math.max(4, cm * 6) + "px";
    $("#atomVal").textContent = m >= 1000 ? (m / 1000).toFixed(m >= 10000 ? 0 : 1) + " km" : Math.round(m).toLocaleString() + " m";
    $("#atomCompare").innerHTML = `A nucleus of ${cm.toFixed(1)} cm means the electrons are about <b>${Math.round(m / 100).toLocaleString()} football fields</b> away. Between them is mostly <b>empty space</b>.`;
  }
  s.oninput = render; render();
})();

/* =========================================================
   4. ATOM BUILDER & ISOTOPES
   ========================================================= */
(function atomBuilder() {
  let p = 6, n = 6, e = 6;
  const SHELLS = [2, 8, 8, 18, 18, 32, 32];
  function svg() {
    const N = p + n, cx = 180, cy = 180;
    let nuc = "";
    for (let i = N - 1; i >= 0; i--) {
      const r = 4.2 * Math.sqrt(i), th = i * 2.39996;
      const isP = Math.floor(((i + 1) * p) / N) > Math.floor((i * p) / N);
      nuc += `<circle cx="${cx + r * Math.cos(th)}" cy="${cy + r * Math.sin(th)}" r="4.6" fill="${isP ? "#ff6b81" : "#9aa5d6"}" stroke="#070b18" stroke-width=".8"/>`;
    }
    const R0 = 4.2 * Math.sqrt(N) + 8;
    const shells = []; let left = e;
    for (const cap of SHELLS) { if (left <= 0) break; shells.push(Math.min(cap, left)); left -= cap; }
    const gap = Math.min(26, (172 - R0 - 10) / Math.max(shells.length, 1));
    let sh = "";
    shells.forEach((cnt, i) => {
      const r = R0 + 12 + gap * i;
      let dots = "";
      for (let k = 0; k < cnt; k++) {
        const a = (k / cnt) * Math.PI * 2;
        dots += `<circle cx="${cx + r * Math.cos(a)}" cy="${cy + r * Math.sin(a)}" r="3.6" fill="#6ea8ff"/>`;
      }
      sh += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#2a3566"/><g>${dots}<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${i % 2 ? -360 : 360} ${cx} ${cy}" dur="${10 + i * 5}s" repeatCount="indefinite"/></g>`;
    });
    $("#atomSvg").innerHTML = sh + nuc + `<text x="10" y="350" fill="#6b7393" font-size="11">Simplified picture, not to scale</text>`;
  }
  function render() {
    const sym = SYMBOLS[p - 1], name = NAMES[p - 1], A = p + n, q = p - e;
    $("#cP").textContent = p; $("#cN").textContent = n; $("#cE").textContent = e;
    $("#nuclide").innerHTML = nuclideHTML(sym, A, p, q);
    const type = q > 0 ? `<span class="pill cation">cation</span>` : q < 0 ? `<span class="pill anion">anion</span>` : `<span class="pill neutral">neutral atom</span>`;
    $("#atomInfo").innerHTML = `
      <div>Element<b>${name}</b></div>
      <div>Atomic number Z<b>${p}</b></div>
      <div>Mass number A = ${p} + ${n}<b>${A}</b></div>
      <div>Net charge = ${p} − ${e}<b>${q > 0 ? "+" + q : q < 0 ? "−" + -q : "0"}</b></div>
      <div>Type<b>${type}</b></div>
      <div>Name<b>${name}-${A}</b></div>`;
    svg();
  }
  document.querySelector(".builder").addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.p) { p = Math.min(118, Math.max(1, p + +b.dataset.p)); }
    if (b.dataset.n) { n = Math.min(180, Math.max(0, n + +b.dataset.n)); }
    if (b.dataset.e) { e = Math.min(120, Math.max(0, e + +b.dataset.e)); }
    render();
  });
  render();
})();

$("#hIsotopes").innerHTML = [["Protium", 1, 0], ["Deuterium", 2, 1], ["Tritium", 3, 2]].map(([nm, A, nn]) => {
  let nuc = `<circle cx="${nn ? 40 : 50}" cy="50" r="9" fill="#ff6b81"/>`;
  for (let i = 0; i < nn; i++) nuc += `<circle cx="${50 + i * 14 - (nn === 2 ? 4 : 0)}" cy="${50 + (i === 1 ? 10 : 0)}" r="9" fill="#9aa5d6"/>`;
  return `<div class="result center"><svg viewBox="0 0 100 100" width="90"><circle cx="50" cy="50" r="40" fill="none" stroke="#2a3566"/>${nuc}<circle cx="90" cy="50" r="5" fill="#6ea8ff"/></svg>
    <div style="font-size:1.8rem">${nuclideHTML("H", A, 1)}</div><b>${nm}</b><div class="muted" style="font-size:.85rem">1 p · ${nn} n · 1 e</div></div>`;
}).join("");

(function practice() {
  let cur;
  function next() {
    cur = rand(NUCLIDES);
    $("#pracNuclide").innerHTML = nuclideHTML(cur.s, cur.A, cur.Z, cur.q);
    ["#pracP", "#pracN", "#pracE"].forEach(s => ($(s).value = ""));
    $("#pracFb").textContent = ""; $("#pracFb").className = "feedback center";
  }
  $("#pracCheck").onclick = () => {
    const P = cur.Z, N = cur.A - cur.Z, E = cur.Z - cur.q;
    const ok = +$("#pracP").value === P && +$("#pracN").value === N && +$("#pracE").value === E && $("#pracE").value !== "";
    $("#pracFb").className = "feedback center " + (ok ? "ok" : "no");
    $("#pracFb").innerHTML = ok ? "✔ Correct!" : `✘ Answer: ${P} p⁺, ${N} n (${cur.A} − ${cur.Z}), ${E} e⁻${cur.q ? ` (${cur.Z} ${cur.q > 0 ? "−" : "+"} ${Math.abs(cur.q)})` : ""}`;
  };
  $("#pracNext").onclick = next;
  next();
})();

/* =========================================================
   5. PERIODIC TABLE
   ========================================================= */
(function periodicTable() {
  function pos(Z) {
    if (Z === 1) return [1, 1]; if (Z === 2) return [1, 18];
    if (Z <= 10) return [2, Z <= 4 ? Z - 2 : Z + 8];
    if (Z <= 18) return [3, Z <= 12 ? Z - 10 : Z];
    if (Z <= 36) return [4, Z - 18];
    if (Z <= 54) return [5, Z - 36];
    if (Z <= 56) return [6, Z - 54];
    if (Z === 57) return [6, 3];
    if (Z <= 71) return [9, Z - 54];
    if (Z <= 86) return [6, Z - 68];
    if (Z <= 88) return [7, Z - 86];
    if (Z === 89) return [7, 3];
    if (Z <= 103) return [10, Z - 86];
    return [7, Z - 100];
  }
  const AGROUP = { 1: "1A", 2: "2A", 3: "3B", 4: "4B", 5: "5B", 6: "6B", 7: "7B", 8: "8B", 9: "8B", 10: "8B", 11: "1B", 12: "2B", 13: "3A", 14: "4A", 15: "5A", 16: "6A", 17: "7A", 18: "8A" };
  const GNAME = { 1: "Alkali metals", 2: "Alkaline earth metals", 17: "Halogens", 18: "Noble gases" };
  const els = SYMBOLS.map((s, i) => {
    const Z = i + 1, [row, col] = pos(Z);
    const cat = NONMETALS.includes(s) ? "nonmetal" : METALLOIDS.includes(s) ? "metalloid" : "metal";
    return { Z, s, name: NAMES[i], row, col, cat };
  });
  const grid = $("#ptGrid");
  let html = "";
  for (let c = 1; c <= 18; c++) html += `<div class="glabel" style="grid-row:1;grid-column:${c}">${c}<br>${AGROUP[c]}</div>`;
  html += `<div style="grid-row:9;grid-column:1/-1;height:8px"></div>`;
  els.forEach(el => {
    const r = el.row >= 9 ? el.row + 1 : el.row + 1;
    html += `<div class="el ${el.cat}" data-z="${el.Z}" style="grid-row:${r};grid-column:${el.col}" title="${el.name}"><small>${el.Z}</small>${el.s}<span class="ion"></span></div>`;
  });
  grid.innerHTML = html;
  let showIons = false, filter = "all";
  const test = {
    all: () => true, metal: e => e.cat === "metal", nonmetal: e => e.cat === "nonmetal", metalloid: e => e.cat === "metalloid",
    alkali: e => e.col === 1 && e.Z !== 1 && e.row < 9, alkaline: e => e.col === 2 && e.row < 9, halogen: e => e.col === 17 && e.row < 9,
    noble: e => e.col === 18, diatomic: e => DIATOMIC.includes(e.s), ions: e => !!COMMON_IONS[e.s]
  };
  function apply() {
    $$(".el", grid).forEach(d => {
      const el = els[d.dataset.z - 1];
      const pass = test[filter](el) && (!showIons || COMMON_IONS[el.s]);
      d.classList.toggle("dim", !pass);
      $(".ion", d).textContent = showIons && COMMON_IONS[el.s] ? COMMON_IONS[el.s].split("/")[0] : "";
    });
  }
  $("#ptFilters").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.f === "ions") { showIons = !showIons; b.classList.toggle("on", showIons); }
    else { filter = b.dataset.f; $$("#ptFilters button").forEach(x => x.dataset.f !== "ions" && x.classList.toggle("on", x === b)); }
    apply();
  };
  grid.onclick = e => {
    const d = e.target.closest(".el"); if (!d) return;
    $$(".el.sel", grid).forEach(x => x.classList.remove("sel")); d.classList.add("sel");
    const el = els[d.dataset.z - 1];
    const period = el.row === 9 ? 6 : el.row === 10 ? 7 : el.row;
    const group = el.row >= 9 ? (el.row === 9 ? "Lanthanide (f-block)" : "Actinide (f-block)") : `Group ${el.col} (${AGROUP[el.col]})${GNAME[el.col] && !(el.col === 1 && el.Z === 1) ? " · " + GNAME[el.col] : ""}`;
    const color = { metal: "var(--metal)", nonmetal: "var(--nonmetal)", metalloid: "var(--metalloid)" }[el.cat];
    let extra = "";
    if (DIATOMIC.includes(el.s)) extra = `Exists as a diatomic molecule <b>${chem(el.s + "2")}</b>.`;
    if (el.col === 18) extra = `Noble gas: exists as single atoms (<b>monatomic</b>).`;
    $("#elPanel").innerHTML = `<div class="tile" style="background:${color}">${el.s}</div>
      <div><div style="font-size:1.3rem;font-weight:800">${el.name}</div>
      <div class="muted">Z = ${el.Z} · Period ${period} · ${group}</div>
      <div>Category: <b style="color:${color}">${el.cat}</b>${COMMON_IONS[el.s] ? ` · Common ion charge: <b>${COMMON_IONS[el.s]}</b>` : ""}</div>
      <div class="muted">${extra}</div></div>`;
  };
  apply();
})();

/* =========================================================
   6. MOLECULES & IONS
   ========================================================= */
(function classify() {
  const CATS = [["diatomic", "Diatomic molecule"], ["polyatomic", "Polyatomic molecule"], ["ion", "Ion"]];
  let queue, cur, score;
  $("#clsButtons").innerHTML = CATS.map(([k, l]) => `<button data-k="${k}">${l}</button>`).join("");
  $("#clsBins").innerHTML = CATS.map(([k, l]) => `<div class="bin" data-bin="${k}"><h4>${l}</h4></div>`).join("");
  function start() {
    queue = shuffle(CLASSIFY); score = 0;
    $$(".bin").forEach(b => (b.innerHTML = `<h4>${$("h4", b).textContent}</h4>`));
    next();
  }
  function next() {
    cur = queue.shift();
    if (!cur) {
      $("#clsTarget").innerHTML = `🎉 Done! ${score}/${CLASSIFY.length} on the first try`;
      $("#clsButtons").style.display = "none";
      $("#clsFb").innerHTML = `<button class="primary" id="clsAgain">Play again</button>`;
      $("#clsAgain").onclick = () => { $("#clsButtons").style.display = ""; $("#clsFb").textContent = ""; start(); };
      return;
    }
    cur.miss = false;
    $("#clsTarget").innerHTML = chem(cur.f);
  }
  $("#clsButtons").onclick = e => {
    const k = e.target.dataset.k; if (!k || !cur) return;
    if (k === cur.c) {
      if (!cur.miss) score++;
      $(`.bin[data-bin="${k}"]`).insertAdjacentHTML("beforeend", `<span class="chip good">${chem(cur.f)}</span>`);
      $("#clsFb").className = "feedback center ok"; $("#clsFb").textContent = "✔ Correct";
      next();
    } else {
      cur.miss = true;
      const why = cur.c === "ion" ? "it has a net charge" : cur.c === "diatomic" ? "it has exactly 2 atoms" : "it has more than 2 atoms";
      $("#clsFb").className = "feedback center no"; $("#clsFb").textContent = `✘ Not quite. Hint: ${why}.`;
    }
  };
  start();
})();

(function ionMaker() {
  const LIST = [["Na", 11, 23], ["Mg", 12, 24], ["Al", 13, 27], ["K", 19, 39], ["Ca", 20, 40], ["Li", 3, 7], ["Cl", 17, 35], ["O", 8, 16], ["N", 7, 14], ["S", 16, 32], ["F", 9, 19], ["Br", 35, 79]];
  const sel = $("#ionEl");
  sel.innerHTML = LIST.map(([s, z], i) => `<option value="${i}">${NAMES[z - 1]} (${s})</option>`).join("");
  let e = 11;
  function cur() { return LIST[+sel.value]; }
  function render() {
    const [s, Z, A] = cur(); const q = Z - e;
    $("#ionNuclide").innerHTML = nuclideHTML(s, A, Z, q);
    const expected = COMMON_IONS[s];
    let d;
    if (q === 0) d = `<span class="pill neutral">neutral atom</span> protons = electrons`;
    else if (q > 0) d = `<span class="pill cation">cation</span> lost ${q} electron${q > 1 ? "s" : ""}`;
    else d = `<span class="pill anion">anion</span> gained ${-q} electron${q < -1 ? "s" : ""}`;
    $("#ionDesc").innerHTML = d + `<div class="muted" style="margin-top:6px">${NAMES[Z - 1]} usually forms an ion with charge <b>${expected}</b></div>`;
    const dots = (n, c) => `<div style="display:flex;flex-wrap:wrap;gap:3px">${Array(n).fill(`<span style="width:12px;height:12px;border-radius:50%;background:${c};display:inline-block"></span>`).join("")}</div>`;
    $("#ionCounts").innerHTML = `<div class="counter" style="display:block"><b>Protons: ${Z}</b>${dots(Z, "#ff6b81")}</div><div class="counter" style="display:block"><b>Electrons: ${e}</b>${dots(e, "#6ea8ff")}</div>`;
  }
  sel.onchange = () => { e = cur()[1]; render(); };
  $("#ionLose").onclick = () => { if (e > 0) e--; render(); };
  $("#ionGain").onclick = () => { if (e < cur()[1] + 4) e++; render(); };
  $("#ionResetBtn").onclick = () => { e = cur()[1]; render(); };
  render();
})();

/* =========================================================
   7. FORMULAS
   ========================================================= */
function parseFormula(str) {
  str = str.replace(/\s/g, "");
  let i = 0;
  function group() {
    const counts = {};
    while (i < str.length && str[i] !== ")") {
      let part;
      if (str[i] === "(") { i++; part = group(); if (str[i] !== ")") throw "Missing ')'"; i++; }
      else {
        const m = /^[A-Z][a-z]?/.exec(str.slice(i));
        if (!m) throw `Unexpected character "${str[i]}"`;
        if (!SYMBOLS.includes(m[0])) throw `"${m[0]}" is not an element symbol`;
        i += m[0].length; part = { [m[0]]: 1 };
      }
      const num = /^\d+/.exec(str.slice(i)); let k = 1;
      if (num) { k = +num[0]; i += num[0].length; }
      for (const el in part) counts[el] = (counts[el] || 0) + part[el] * k;
    }
    return counts;
  }
  const c = group();
  if (i < str.length) throw "Unexpected ')'";
  if (!Object.keys(c).length) throw "Enter a formula";
  return c;
}
(function empirical() {
  const presets = ["C6H6", "C6H12", "H2O2", "H2O", "B2H6", "N2O4", "Na2CO3", "C2H2", "H3PO4", "C6H12O6", "O3", "N2H4"];
  $("#empPresets").innerHTML = presets.map(p => `<button data-f="${p}">${chem(p)}</button>`).join("");
  function run() {
    try {
      const c = parseFormula($("#empIn").value);
      const ns = Object.values(c), g = ns.reduce(gcd);
      const emp = Object.entries(c).map(([e, n]) => e + (n / g > 1 ? n / g : "")).join("");
      $("#empOut").innerHTML = `
        <div class="muted">Atom counts: ${Object.entries(c).map(([e, n]) => `${e} = ${n}`).join(", ")}</div>
        <div class="muted">Greatest common factor of (${ns.join(", ")}) = <b>${g}</b></div>
        <div style="margin-top:8px">Empirical formula:</div><div class="big-formula">${chem(emp)}</div>
        <div class="muted">${g === 1 ? "The subscripts are already the smallest whole numbers, so empirical = molecular." : `Divide every subscript by ${g}.`}</div>`;
    } catch (err) { $("#empOut").innerHTML = `<span style="color:var(--bad)">⚠ ${err}</span>`; }
  }
  $("#empGo").onclick = run;
  $("#empIn").onkeydown = e => { if (e.key === "Enter") run(); };
  $("#empPresets").onclick = e => { const b = e.target.closest("button"); if (b) { $("#empIn").value = b.dataset.f; run(); } };
  run();
})();

(function models() {
  const COL = { O: "#ff5a5a", H: "#f2f4ff", N: "#4f8cff", C: "#3b3f55" };
  const MOLS = {
    H2O: { name: "Water", atoms: [["O", 100, 90], ["H", 52, 135], ["H", 148, 135]], bonds: [[0, 1], [0, 2]] },
    NH3: { name: "Ammonia", atoms: [["N", 100, 80], ["H", 48, 118], ["H", 152, 118], ["H", 100, 152]], bonds: [[0, 1], [0, 2], [0, 3]] },
    CH4: { name: "Methane", atoms: [["C", 100, 100], ["H", 100, 36], ["H", 42, 128], ["H", 158, 128], ["H", 100, 166]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] }
  };
  $("#modelMol").innerHTML = Object.keys(MOLS).map(k => `<button data-m="${k}">${MOLS[k].name} (${chem(k)})</button>`).join("");
  const defs = `<defs>${Object.entries(COL).map(([e, c]) => `<radialGradient id="g${e}" cx="35%" cy="35%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".75"/></radialGradient>`).join("")}</defs>`;
  function render(k) {
    $$("#modelMol button").forEach(b => b.classList.toggle("on", b.dataset.m === k));
    const m = MOLS[k], A = m.atoms;
    const wrap = (title, inner) => `<div><svg class="sim" viewBox="0 0 200 200">${defs}${inner}</svg><div class="center muted" style="font-size:.85rem;margin-top:4px">${title}</div></div>`;
    const a = `<foreignObject x="0" y="60" width="200" height="80"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#e7ebff;font:700 44px Cambria,Georgia,serif;text-align:center">${chem(k)}</div></foreignObject>`;
    const shorten = (i, j, d) => { const [, x1, y1] = A[i], [, x2, y2] = A[j]; const L = Math.hypot(x2 - x1, y2 - y1); const ux = (x2 - x1) / L, uy = (y2 - y1) / L; return [x1 + ux * d, y1 + uy * d, x2 - ux * d, y2 - uy * d]; };
    const b = m.bonds.map(([i, j]) => { const [x1, y1, x2, y2] = shorten(i, j, 16); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e7ebff" stroke-width="3"/>`; }).join("") +
      A.map(([e, x, y]) => `<text x="${x}" y="${y + 9}" text-anchor="middle" fill="${e === "H" ? "#e7ebff" : COL[e] === "#3b3f55" ? "#c9cde8" : COL[e]}" font-size="26" font-weight="700">${e}</text>`).join("");
    const c = m.bonds.map(([i, j]) => `<line x1="${A[i][1]}" y1="${A[i][2]}" x2="${A[j][1]}" y2="${A[j][2]}" stroke="#8a90ad" stroke-width="7"/>`).join("") +
      A.map(([e, x, y]) => `<circle cx="${x}" cy="${y}" r="${e === "H" ? 14 : 22}" fill="url(#g${e})"/>`).join("");
    const [, cx0, cy0] = A[0];
    const d = [A[0], ...A.slice(1)].map(([e, x, y], i) => { const X = cx0 + (x - cx0) * 0.55, Y = cy0 + (y - cy0) * 0.55; return `<circle cx="${X}" cy="${Y}" r="${e === "H" ? 28 : 44}" fill="url(#g${e})"/>`; }).join("");
    $("#modelViews").innerHTML = wrap("(a) Molecular formula", a) + wrap("(b) Structural formula", b) + wrap("(c) Ball-and-stick", c) + wrap("(d) Space-filling", d);
  }
  $("#modelMol").onclick = e => { const bt = e.target.closest("button"); if (bt) render(bt.dataset.m); };
  render("H2O");
})();

/* =========================================================
   8. IONIC COMPOUNDS
   ========================================================= */
function ionicCompound(cat, an) {
  const L = lcm(cat.q, an.q), nc = L / cat.q, na = L / an.q;
  const part = (f, n, poly) => (n === 1 ? f : poly ? `(${f})${n}` : f + n);
  const formula = part(cat.f, nc, cat.poly) + part(an.f, na, an.poly);
  return { formula, nc, na, L, name: cat.n + " " + an.n };
}
(function ionicBuilder() {
  $("#catSel").innerHTML = CATIONS.map((c, i) => `<option value="${i}">${c.n} (${c.f}${c.q > 1 ? c.q : ""}+)</option>`).join("");
  $("#anSel").innerHTML = ANIONS.map((a, i) => `<option value="${i}">${a.n} (${a.f}${a.q > 1 ? a.q : ""}−)</option>`).join("");
  $("#catSel").value = 0; $("#anSel").value = 18; // Al + O
  function render() {
    const cat = CATIONS[$("#catSel").value], an = ANIONS[$("#anSel").value];
    const r = ionicCompound(cat, an);
    const tile = (f, q, s, col, n) => Array(n).fill(`<span class="ion-tile" style="border-color:${col}">${ionStr(f, q, s)}</span>`).join("");
    const alt = cat.alt || an.alt ? `<div class="muted">Classical / common name: ${(cat.alt || cat.n)} ${(an.alt || an.n)}</div>` : "";
    const polyNote = (cat.poly && r.nc > 1) || (an.poly && r.na > 1) ? `<li>A polyatomic ion with a subscript greater than 1 goes in <b>parentheses</b>.</li>` : "";
    const romanNote = /\(/.test(cat.n) ? `<li>${cat.n.split("(")[0]} can form more than one cation, so its charge is shown with a Roman numeral: <b>${cat.n}</b>.</li>` : "";
    const hgNote = cat.f === "Hg2" ? `<li>Mercury(I) exists as the pair <b>${chem("Hg2^2+")}</b>.</li>` : "";
    $("#ionicOut").innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">${tile(cat.f, cat.q, "+", "#4f8cff", r.nc)}${tile(an.f, an.q, "-", "#ff6b81", r.na)}</div>
      <div class="big-formula" style="margin-top:8px">${chem(r.formula)}</div>
      <div class="name">${r.name}</div>${alt}
      <ol class="steps">
        <li>Ions: <b>${ionStr(cat.f, cat.q, "+")}</b> and <b>${ionStr(an.f, an.q, "-")}</b></li>
        <li>Lowest common multiple of the charges ${cat.q} and ${an.q} = <b>${r.L}</b></li>
        <li>Charge balance: <b>${r.nc}(+${cat.q}) + ${r.na}(−${an.q}) = 0</b></li>
        ${polyNote}${romanNote}${hgNote}
        <li>Name: cation first, then anion → <b>${r.name}</b></li>
      </ol>`;
  }
  $("#catSel").onchange = render; $("#anSel").onchange = render;
  $("#ionicRandom").onclick = () => { $("#catSel").value = Math.floor(Math.random() * CATIONS.length); $("#anSel").value = Math.floor(Math.random() * ANIONS.length); render(); };
  render();
})();

/* =========================================================
   9. NAMING
   ========================================================= */
$$(".flow .node[data-r]").forEach(n => (n.onclick = () => { n.classList.toggle("active"); $("#" + n.dataset.r).classList.toggle("show"); }));

(function ideTable() {
  const rows = Math.max(...IDE.map(g => g[1].length));
  let h = `<thead><tr>${IDE.map(g => `<th>${g[0]}</th>`).join("")}</tr></thead><tbody>`;
  for (let r = 0; r < rows; r++) h += `<tr>${IDE.map(g => { const x = g[1][r]; return `<td>${x ? `${x[0]} → <b>${x[1]}</b> (${chem(x[2])})` : ""}</td>`; }).join("")}</tr>`;
  $("#ideTable").innerHTML = h + "</tbody>";
})();

(function transitionMetals() {
  $("#tmButtons").innerHTML = TM.map((t, i) => `<button data-i="${i}">${chem(t.f)}</button>`).join("");
  function render(i) {
    $$("#tmButtons button").forEach(b => b.classList.toggle("on", +b.dataset.i === i));
    const t = TM[i], tot = t.na * t.aq, each = tot / t.nm;
    $("#tmOut").innerHTML = `<div class="big-formula">${chem(t.f)}</div>
      <ol class="steps">
        <li>Anion: <b>${ionStr(t.an, t.aq, "-")}</b> (${t.anName}) × ${t.na} = total charge <b>−${tot}</b></li>
        <li>The metal must balance this: ${t.nm} ${t.metal} atom${t.nm > 1 ? "s" : ""} = +${tot} → each ${t.metal} is <b>+${each}</b>${t.nm > 1 ? ` (${tot}/${t.nm})` : ""}</li>
        <li>Stock name: <b style="color:var(--good)">${t.mn}(${ROMAN[each]}) ${t.anName}</b></li>
        <li>Classical name: <b style="color:var(--warn)">${t.classical}</b></li>
      </ol>`;
  }
  $("#tmButtons").onclick = e => { const b = e.target.closest("button"); if (b) render(+b.dataset.i); };
  render(0);
})();

function molecularName(s1, n1, s2, n2) {
  const name1 = MOL_FIRST.find(x => x[0] === s1)[1];
  const root = MOL_SECOND.find(x => x[0] === s2)[1];
  let p2 = PREFIXES[n2];
  if (/^o/.test(root) && /[ao]$/.test(p2)) p2 = p2.slice(0, -1);
  return { name: (n1 === 1 ? "" : PREFIXES[n1]) + name1 + " " + p2 + root, formula: s1 + (n1 > 1 ? n1 : "") + s2 + (n2 > 1 ? n2 : "") };
}
(function molecularNamer() {
  $("#m1").innerHTML = MOL_FIRST.map(([s, n]) => `<option value="${s}">${n} (${s})</option>`).join("");
  $("#m2").innerHTML = MOL_SECOND.map(([s, n]) => `<option value="${s}">${n} (${s})</option>`).join("");
  const nums = [...Array(10)].map((_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("");
  $("#m1n").innerHTML = nums; $("#m2n").innerHTML = nums;
  $("#molPresets").innerHTML = MOL_PRESETS.map((p, i) => `<button data-i="${i}">${chem(p[0] + (p[1] > 1 ? p[1] : "") + p[2] + (p[3] > 1 ? p[3] : ""))}</button>`).join("");
  let h = "<thead><tr><th>Prefix</th><th>#</th><th>Prefix</th><th>#</th></tr></thead><tbody>";
  for (let i = 1; i <= 5; i++) h += `<tr><td>${PREFIXES[i]}-</td><td>${i}</td><td>${PREFIXES[i + 5]}-</td><td>${i + 5}</td></tr>`;
  $("#prefixTable").innerHTML = h + "</tbody>";
  function render() {
    const s1 = $("#m1").value, n1 = +$("#m1n").value, s2 = $("#m2").value, n2 = +$("#m2n").value;
    if (s1 === s2) { $("#molOut").innerHTML = `<span style="color:var(--warn)">Pick two different elements.</span>`; return; }
    const r = molecularName(s1, n1, s2, n2);
    const root = MOL_SECOND.find(x => x[0] === s2)[1];
    const elided = /^o/.test(root) && /[ao]$/.test(PREFIXES[n2]);
    $("#molOut").innerHTML = `<div class="big-formula">${chem(r.formula)}</div><div class="name">${r.name}</div>
      <ol class="steps">
        <li>1st element: ${n1 === 1 ? `1 atom → <b>no "mono-"</b> on the first element` : `<b>${PREFIXES[n1]}-</b> (${n1})`}</li>
        <li>2nd element: <b>${PREFIXES[n2]}-</b> (${n2}) + root + <b>"-ide"</b> → ${root}${elided ? ` (the final "${PREFIXES[n2].slice(-1)}" is dropped before "oxide")` : ""}</li>
      </ol>`;
  }
  ["#m1", "#m1n", "#m2", "#m2n"].forEach(s => ($(s).onchange = render));
  $("#molPresets").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    const p = MOL_PRESETS[+b.dataset.i];
    $("#m1").value = p[0]; $("#m1n").value = p[1]; $("#m2").value = p[2]; $("#m2n").value = p[3]; render();
  };
  $("#m1").value = "N"; $("#m1n").value = 2; $("#m2").value = "O"; $("#m2n").value = 4;
  render();
})();

/* =========================================================
   10. ACIDS
   ========================================================= */
(function binaryAcids() {
  let idx = 1, aq = false;
  $("#binButtons").innerHTML = BIN_ACIDS.map((b, i) => `<button data-i="${i}">${chem(b.an)} ${b.ann}</button>`).join("");
  function render() {
    $$("#binButtons button").forEach(b => b.classList.toggle("on", +b.dataset.i === idx));
    $("#stateGas").classList.toggle("on", !aq); $("#stateAq").classList.toggle("on", aq);
    const b = BIN_ACIDS[idx];
    const root = b.ann.replace(/ide$/, "");
    $("#binOut").innerHTML = `<div class="big-formula">${chem(b.f)}<span class="muted" style="font-size:1.2rem">(${aq ? "aq" : "g"})</span></div>
      <div class="name">${aq ? b.aq : b.gas}</div>
      <div class="muted">${aq ? `<b>hydro</b> + ${root} + <b>ic acid</b>. It releases H⁺ in water.` : `Pure molecular compound: "hydrogen" + anion name (${b.ann}).`}</div>`;
  }
  $("#binButtons").onclick = e => { const b = e.target.closest("button"); if (b) { idx = +b.dataset.i; render(); } };
  $("#stateGas").onclick = () => { aq = false; render(); };
  $("#stateAq").onclick = () => { aq = true; render(); };
  render();
})();

(function oxoacids() {
  let fam = "Cl", lvl = 1;
  const LBL = [["+1 O", "per…ic"], ["reference", "…ic"], ["−1 O", "…ous"], ["−2 O", "hypo…ous"]];
  $("#oxoFam").innerHTML = Object.keys(OXO).map(k => `<button data-k="${k}">${k}</button>`).join("");
  function render() {
    $$("#oxoFam button").forEach(b => b.classList.toggle("on", b.dataset.k === fam));
    const F = OXO[fam];
    if (!F[lvl]) lvl = 1;
    $("#ladder").innerHTML = F.map((x, i) => x
      ? `<div class="rung ${i === lvl ? "active" : ""}" data-l="${i}"><div><div class="tagO">${LBL[i][0]}</div><b>${LBL[i][1]}</b></div><div class="acid">${chem(x[0])}<br><small class="muted">${x[1]}</small></div><div class="anion">${chem(x[2])}<br><small>${x[3]}</small></div></div>`
      : `<div class="rung none"><div><div class="tagO">${LBL[i][0]}</div><b>${LBL[i][1]}</b></div><div class="muted">not common</div><div></div></div>`).join("");
    const x = F[lvl], ref = F[1];
    $("#oxoOut").innerHTML = `<div class="big-formula">${chem(x[0])}</div><div class="name">${x[1]}</div>
      <div class="muted">${lvl === 1 ? "This is the reference \"-ic\" acid." : `Compared with ${chem(ref[0])} (${ref[1]}): ${LBL[lvl][0]} atom${lvl === 3 ? "s" : ""}.`}</div>
      <div style="margin-top:8px">Remove all H⁺ → <b class="formula">${chem(x[2])}</b> <b style="color:var(--good)">${x[3]}</b></div>`;
  }
  $("#oxoFam").onclick = e => { const b = e.target.closest("button"); if (b) { fam = b.dataset.k; lvl = 1; render(); } };
  $("#ladder").onclick = e => { const r = e.target.closest(".rung"); if (r && r.dataset.l) { lvl = +r.dataset.l; render(); } };
  render();
})();

(function hRemoval() {
  let fam = "H3PO4";
  $("#hrFam").innerHTML = Object.keys(HREMOVE).map(k => `<button data-k="${k}">${chem(k)}</button>`).join("");
  const sl = $("#hrSlider");
  function render() {
    $$("#hrFam button").forEach(b => b.classList.toggle("on", b.dataset.k === fam));
    const L = HREMOVE[fam]; sl.max = L.length - 1; if (+sl.value > L.length - 1) sl.value = L.length - 1;
    const k = +sl.value;
    $("#hrOut").innerHTML = `<div class="muted">H⁺ removed: <b>${k}</b></div><div class="big-formula">${chem(L[k][0])}</div><div class="name">${L[k][1]}</div>
      <div style="margin-top:10px">${L.map((x, i) => `<span class="chip ${i === k ? "good" : ""}">${chem(x[0])}</span>`).join(" → ")}</div>`;
  }
  $("#hrFam").onclick = e => { const b = e.target.closest("button"); if (b) { fam = b.dataset.k; sl.value = 0; render(); } };
  sl.oninput = render;
  render();
})();

/* =========================================================
   11. HYDRATES
   ========================================================= */
(function hydrates() {
  $("#hySalt").innerHTML = HY_SALTS.map((s, i) => `<option value="${i}">${s[1]} (${s[0]})</option>`).join("");
  $("#hyN").innerHTML = [...Array(10)].map((_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("");
  function render() {
    const s = HY_SALTS[+$("#hySalt").value], n = +$("#hyN").value;
    $("#hyOut").innerHTML = `<div class="big-formula">${chem(s[0])}·${n > 1 ? n : ""}${chem("H2O")}</div>
      <div class="name">${s[1]} ${PREFIXES[n]}hydrate</div><div class="muted">${n} water molecule${n > 1 ? "s" : ""} per formula unit → prefix "${PREFIXES[n]}-"</div>`;
  }
  $("#hySalt").onchange = () => { $("#hyN").value = HY_SALTS[+$("#hySalt").value][2]; render(); };
  $("#hyN").onchange = render;
  $("#hyN").value = 2; render();

  let hyd = true;
  function crystal() {
    $("#crystal").style.background = hyd ? "linear-gradient(135deg,#4aa3ff,#1f5fd6)" : "linear-gradient(135deg,#ffffff,#d7dbe8)";
    $("#crystal").style.boxShadow = hyd ? "0 0 40px rgba(74,163,255,.5)" : "0 0 30px rgba(255,255,255,.25)";
    $("#crystalF").innerHTML = hyd ? `${chem("CuSO4")}·5${chem("H2O")}` : chem("CuSO4");
    $("#crystalN").textContent = hyd ? "copper(II) sulfate pentahydrate: blue" : "anhydrous copper(II) sulfate: white";
    $("#heatBtn").textContent = hyd ? "🔥 Heat (remove water)" : "💧 Add water back";
  }
  $("#heatBtn").onclick = () => { hyd = !hyd; crystal(); };
  crystal();
})();

$("#flipGrid").innerHTML = COMMON_NAMES.map(([f, c, s]) =>
  `<div class="flip"><div class="inner"><div class="face front">${chem(f)}</div><div class="face back"><b>${c}</b><span>${s}</span></div></div></div>`).join("");
$$(".flip").forEach(f => (f.onclick = () => f.classList.toggle("flipped")));

/* =========================================================
   QUIZ
   ========================================================= */
(function quiz() {
  const card = $("#quizCard");
  let qs = [], i = 0, score = 0;
  function mk(q, correct, distractors, ex) {
    const opts = [correct];
    for (const d of distractors) if (!opts.includes(d) && opts.length < 4) opts.push(d);
    return { q, opts: shuffle(opts), ans: correct, ex };
  }
  const gens = [
    () => { const n = rand(NUCLIDES); const N = n.A - n.Z; return mk(`How many <b>neutrons</b> are in ${nuclideHTML(n.s, n.A, n.Z, n.q)}?`, String(N), [String(n.A), String(n.Z), String(n.A + n.Z), String(N + 1), String(N - 1)], `n = A − Z = ${n.A} − ${n.Z} = ${N}`); },
    () => { const n = rand(NUCLIDES.filter(x => x.q !== 0)); const E = n.Z - n.q; return mk(`How many <b>electrons</b> are in ${nuclideHTML(n.s, n.A, n.Z, n.q)}?`, String(E), [String(n.Z), String(n.Z + n.q), String(n.A - n.Z), String(E + 2)], `e = Z − charge = ${n.Z} − (${n.q}) = ${E}`); },
    () => {
      const c = rand(CATIONS), a = rand(ANIONS), r = ionicCompound(c, a);
      const part = (f, n, poly) => (n === 1 ? f : poly ? `(${f})${n}` : f + n);
      const wrong = [part(c.f, r.na, c.poly) + part(a.f, r.nc, a.poly), c.f + a.f, part(c.f, a.q, c.poly) + part(a.f, c.q, a.poly), part(c.f, r.nc + 1, c.poly) + part(a.f, r.na, a.poly), c.f + part(a.f, 2, a.poly)];
      return mk(`What is the formula of <b>${r.name}</b>?`, chem(r.formula), wrong.map(chem), `${r.nc}(+${c.q}) + ${r.na}(−${a.q}) = 0`);
    },
    () => {
      const c = rand(CATIONS), a = rand(ANIONS), r = ionicCompound(c, a);
      const others = shuffle(ANIONS).slice(0, 3).map(x => c.n + " " + x.n);
      return mk(`What is the name of <b>${chem(r.formula)}</b>?`, r.name, [c.n + " " + a.n.replace(/ate$/, "ite").replace(/ide$/, "ate"), ...others], "Name the cation first, then the anion.");
    },
    () => {
      const p = rand(MOL_PRESETS), r = molecularName(...p);
      const n1 = MOL_FIRST.find(x => x[0] === p[0])[1], root = MOL_SECOND.find(x => x[0] === p[2])[1];
      const wrong = ["mono" + n1 + " " + PREFIXES[p[3]] + root, n1 + " " + root, (p[3] > 1 ? PREFIXES[p[3]] : "") + n1 + " " + (p[1] > 1 ? PREFIXES[p[1]] : "mono") + root, n1 + " " + PREFIXES[Math.min(10, p[3] + 1)] + root];
      return mk(`Name the molecular compound <b>${chem(r.formula)}</b>.`, r.name, wrong, "Prefix both elements (no mono- on the first), and add -ide to the second.");
    },
    () => {
      const fam = rand(Object.keys(OXO)), F = OXO[fam].filter(Boolean), x = rand(F);
      const rest = F.filter(y => y !== x).map(y => y[1]);
      const fake = ["hydro" + x[1].replace(/^(per|hypo)/, "").replace("ous", "ic"), x[1].replace(/ic acid$/, "ous acid").replace(/^per/, ""), "hypo" + x[1].replace(/^(per|hypo)/, "").replace("ic acid", "ous acid")];
      return mk(`What is the name of <b>${chem(x[0])}</b>?`, x[1], [...shuffle(rest), ...fake], `Reference acid: ${chem(OXO[fam][1][0])} = ${OXO[fam][1][1]}`);
    },
    () => {
      const x = rand(COMMON_NAMES);
      return mk(`What is the common name of <b>${chem(x[0])}</b>?`, x[1], shuffle(COMMON_NAMES.filter(y => y !== x)).map(y => y[1]), `Systematic name: ${x[2]}`);
    }
  ];
  function build() {
    const fromBank = shuffle(QUIZ_BANK).slice(0, 5).map(([q, o, c, ex]) => ({ q, opts: shuffle(o), ans: o[c], ex }));
    const gen = shuffle(gens).slice(0, 5).map(g => g());
    qs = shuffle([...fromBank, ...gen]); i = 0; score = 0; show();
  }
  function show() {
    if (i >= qs.length) {
      const pct = Math.round((score / qs.length) * 100);
      card.innerHTML = `<div class="center"><div class="big" style="font-size:3rem">${pct >= 80 ? "🏆" : pct >= 50 ? "👍" : "📚"}</div>
        <h3>You scored ${score} / ${qs.length}</h3><p class="muted">${pct >= 80 ? "Excellent! You've got this chapter down." : pct >= 50 ? "Good work. Review the sections you missed and try again." : "Keep going. Re-read the sections and play with the interactives."}</p>
        <button class="primary" id="qAgain">New quiz</button></div>`;
      $("#qAgain").onclick = build;
      return;
    }
    const q = qs[i];
    card.innerHTML = `<div class="quiz-top"><span>Question ${i + 1} of ${qs.length}</span><span>Score: ${score}</span></div>
      <div class="quiz-bar"><div style="width:${(i / qs.length) * 100}%"></div></div>
      <div class="quiz-q">${q.q}</div>
      <div class="quiz-opts">${q.opts.map((o, k) => `<button data-k="${k}">${o}</button>`).join("")}</div>
      <div class="explain" id="qEx"></div>`;
    $(".quiz-opts", card).onclick = e => {
      const b = e.target.closest("button"); if (!b || card.dataset.locked === "1") return;
      card.dataset.locked = "1";
      const chosen = q.opts[+b.dataset.k], ok = chosen === q.ans;
      if (ok) score++;
      $$(".quiz-opts button", card).forEach(x => { if (q.opts[+x.dataset.k] === q.ans) x.classList.add("correct"); });
      if (!ok) b.classList.add("wrong");
      $("#qEx").className = "explain show";
      $("#qEx").innerHTML = `<div class="note ${ok ? "good" : "warn"}">${ok ? "✔ Correct!" : "✘ Not quite."} ${q.ex || ""}</div><button class="primary" id="qNext">${i + 1 < qs.length ? "Next question →" : "See results"}</button>`;
      $("#qNext").onclick = () => { card.dataset.locked = "0"; i++; show(); };
    };
  }
  build();
})();
