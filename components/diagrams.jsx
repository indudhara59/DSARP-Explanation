// Animated SVG diagrams for the narrated videos (1280 x 720 canvas; the left ~740 px is the drawing area).

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const lerp = (a, b, t) => a + (b - a) * t;

export const TONE = {
  base: "#0a84ff",
  bad: "#ff453a",
  good: "#30d158",
  warn: "#ff9f0a",
  muted: "#636366",
  purple: "#bf5af2",
  new: "#ffd60a",
  cyan: "#64d2ff",
};
const col = (t) => TONE[t] || t || TONE.base;

// ---------- geometry ----------
function clipRect(c, w, h, to) {
  const dx = to.x - c.x;
  const dy = to.y - c.y;
  const k = Math.max(Math.abs(dx) / (w / 2), Math.abs(dy) / (h / 2)) || 1;
  return { x: c.x + dx / k, y: c.y + dy / k };
}
function clipCircle(c, r, to) {
  const dx = to.x - c.x;
  const dy = to.y - c.y;
  const d = Math.hypot(dx, dy) || 1;
  return { x: c.x + (dx / d) * r, y: c.y + (dy / d) * r };
}

// ---------- Morph: packages (boxes), classes (dots) and dependencies that change from "before" to "after" ----------
// spec = { boxes: [{id,label,x,y,w,h,tone,to:{...},show?,hideAfter?}], dots: [{id,label,x,y,tone,to,hideAfter?,show?}],
//          links: [{a,b,tone,life:"both"|"before"|"after",bend}] }
export function Morph({ spec, m = 0, show = 1 }) {
  const t = inOut(m);
  const nodes = {};
  const geo = (o) => {
    const to = o.to || {};
    return {
      x: lerp(o.x, to.x ?? o.x, t),
      y: lerp(o.y, to.y ?? o.y, t),
      w: lerp(o.w || 0, to.w ?? o.w ?? 0, t),
      h: lerp(o.h || 0, to.h ?? o.h ?? 0, t),
    };
  };
  (spec.boxes || []).forEach((b) => (nodes[b.id] = { ...geo(b), box: true }));
  (spec.dots || []).forEach((d) => (nodes[d.id] = { ...geo(d), r: d.r || 12 }));
  const vis = (o, k, n) => {
    const s = ease(seg(show, (k / Math.max(1, n)) * 0.6, (k / Math.max(1, n)) * 0.6 + 0.4));
    const gone = o.hideAfter ? 1 - t : 1;
    const born = o.showAfter ? t : 1;
    return s * gone * born;
  };

  return (
    <g>
      {(spec.boxes || []).map((b, k) => {
        const g = nodes[b.id];
        const tone = t > 0.5 && b.to && b.to.tone ? b.to.tone : b.tone;
        const label = t > 0.5 && b.to && b.to.label ? b.to.label : b.label;
        return (
          <g key={b.id} opacity={vis(b, k, spec.boxes.length)}>
            <rect x={g.x - g.w / 2} y={g.y - g.h / 2} width={g.w} height={g.h} rx="18" className="dg-box" style={{ stroke: col(tone), fill: col(tone) + "1f" }} />
            <text x={g.x} y={g.y - g.h / 2 + 22} textAnchor="middle" className="dg-box-label" style={{ fill: col(tone) }}>
              {label}
            </text>
            {b.note && (
              <text x={g.x} y={g.y + g.h / 2 + 20} textAnchor="middle" className="dg-note">
                {t > 0.5 && b.to && b.to.note ? b.to.note : b.note}
              </text>
            )}
          </g>
        );
      })}
      {(spec.links || []).map((l, k) => {
        const A = nodes[l.a];
        const B = nodes[l.b];
        if (!A || !B) return null;
        const life = l.life || "both";
        const op = life === "before" ? 1 - t : life === "after" ? t : 1;
        if (op <= 0.01) return null;
        const s = A.box ? clipRect(A, A.w, A.h, B) : clipCircle(A, A.r + 2, B);
        const e = B.box ? clipRect(B, B.w + 10, B.h + 10, A) : clipCircle(B, B.r + 7, A);
        const mx = (s.x + e.x) / 2 - (e.y - s.y) * (l.bend || 0);
        const my = (s.y + e.y) / 2 + (e.x - s.x) * (l.bend || 0);
        const tone = life === "before" && t > 0.02 ? "bad" : life === "after" ? "good" : l.tone || "muted";
        return (
          <path
            key={k}
            d={`M${s.x} ${s.y} Q${mx} ${my} ${e.x} ${e.y}`}
            className={"dg-link" + (life === "before" && t > 0.02 ? " is-gone" : "")}
            style={{ stroke: col(tone), opacity: op * ease(seg(show, 0.5, 1)) }}
            markerEnd="url(#sv-arrow)"
          />
        );
      })}
      {(spec.dots || []).map((d, k) => {
        const g = nodes[d.id];
        const tone = t > 0.5 && d.to && d.to.tone ? d.to.tone : d.tone;
        return (
          <g key={d.id} opacity={vis(d, k, spec.dots.length)}>
            <circle cx={g.x} cy={g.y} r={g.r} className="dg-dot" style={{ fill: col(tone) }} />
            {d.label && (
              <text x={g.x} y={g.y + g.r + 16} textAnchor="middle" className="dg-dot-label">
                {d.label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

// ---------- Catalog: a grid of cards ----------
export function Catalog({ items, p, cols = 2, x0 = 40, y0 = 62, w = 330, h = 66, gap = 14, start = 0.05, step = 0.05 }) {
  return (
    <g>
      {items.map((it, k) => {
        const x = x0 + (k % cols) * (w + gap);
        const y = y0 + Math.floor(k / cols) * (h + gap);
        const v = ease(seg(p, start + k * step, start + k * step + 0.08));
        const hl = it.hl;
        return (
          <g key={k} opacity={v} transform={`translate(${x} ${y + (1 - v) * 10})`}>
            <rect width={w} height={h} rx="14" className={"dg-card" + (hl ? " is-hl" : "")} style={it.tone ? { stroke: col(it.tone) } : undefined} />
            <rect x="0" y="12" width="5" height={h - 24} rx="2.5" style={{ fill: col(it.tone || "base") }} />
            <text x="20" y={h / 2 - 4} className="dg-card-title">
              {it.title}
            </text>
            <text x="20" y={h / 2 + 18} className="dg-card-sub">
              {it.sub}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// ---------- Ladder: rules applied in order; one smell passes, others drop out with a reason ----------
export function Ladder({ rules, p, tokens }) {
  const x = 60;
  const w = 430;
  const top = 66;
  const h = 58;
  const gap = 18;
  return (
    <g>
      {rules.map((r, k) => {
        const y = top + k * (h + gap);
        const v = ease(seg(p, 0.02 + k * 0.04, 0.1 + k * 0.04));
        return (
          <g key={k} opacity={v}>
            <rect x={x} y={y} width={w} height={h} rx="12" className="dg-card" />
            <text x={x + 18} y={y + 24} className="dg-card-title">
              {k + 1}. {r.q}
            </text>
            <text x={x + 18} y={y + 45} className="dg-card-sub">
              {r.a}
            </text>
            {k < rules.length - 1 && <line x1={x + w / 2} y1={y + h} x2={x + w / 2} y2={y + h + gap - 2} className="dg-link" style={{ stroke: "#48484a" }} />}
          </g>
        );
      })}
      {(tokens || []).map((tk, k) => {
        const t = seg(p, tk.at, tk.at + 0.25);
        if (t <= 0) return null;
        const stop = tk.stop ?? rules.length;
        const yStop = top + Math.min(stop, rules.length - 1) * (h + gap) + h / 2;
        const y = lerp(top - 20, stop >= rules.length ? top + rules.length * (h + gap) + 10 : yStop, inOut(t));
        const out = tk.stop != null && t >= 1 ? ease(seg(p, tk.at + 0.25, tk.at + 0.33)) : 0;
        const xx = lerp(x + w - 30, 620, out);
        return (
          <g key={k}>
            <circle cx={xx} cy={y} r="11" style={{ fill: col(tk.tone) }} className="dg-token" />
            <text x={xx} y={y + 4} textAnchor="middle" className="dg-token-label">
              {tk.label}
            </text>
            {out > 0.9 && (
              <text x="620" y={y + 30} textAnchor="middle" className="dg-note" style={{ fill: col(tk.tone) }}>
                {tk.reason}
              </text>
            )}
            {tk.stop == null && t >= 1 && (
              <text x={xx + 20} y={y + 5} className="dg-note" style={{ fill: TONE.good }}>
                {tk.reason}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

// ---------- Matrix: the solver's switches x[class, package] ----------
export function Matrix({ p, rows, cols, picks, moveRow, moveTo, m = 0 }) {
  const x0 = 200;
  const y0 = 90;
  const cw = 120;
  const ch = 58;
  return (
    <g>
      {cols.map((c, j) => (
        <text key={c} x={x0 + j * cw + cw / 2} y={y0 - 16} textAnchor="middle" className="dg-axis" opacity={ease(seg(p, 0.05, 0.15))}>
          {c}
        </text>
      ))}
      {rows.map((r, i) => {
        const v = ease(seg(p, 0.08 + i * 0.04, 0.16 + i * 0.04));
        return (
          <g key={r} opacity={v}>
            <text x={x0 - 16} y={y0 + i * ch + ch / 2 + 5} textAnchor="end" className="dg-axis">
              {r}
            </text>
            {cols.map((c, j) => {
              let on = picks[i] === j;
              let tone = "base";
              if (i === moveRow) {
                if (j === picks[i]) on = m < 0.5;
                if (j === moveTo) {
                  on = m >= 0.5;
                  tone = "good";
                }
              }
              return (
                <g key={c}>
                  <rect x={x0 + j * cw + 8} y={y0 + i * ch + 8} width={cw - 16} height={ch - 16} rx="10" className={"dg-cell" + (on ? " is-on" : "")} style={on ? { fill: col(tone), stroke: col(tone) } : undefined} />
                  <text x={x0 + j * cw + cw / 2} y={y0 + i * ch + ch / 2 + 6} textAnchor="middle" className={"dg-cell-text" + (on ? " is-on" : "")}>
                    {on ? "1" : "0"}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

// ---------- Loop: solve -> find leftover cycles -> add them -> solve again ----------
export function Loop({ p, steps, round }) {
  const cx = 370;
  const cy = 330;
  const R = 215;
  const n = steps.length;
  const spin = (p * 2.2) % 1;
  return (
    <g>
      <circle cx={cx} cy={cy} r={R} className="dg-orbit" />
      {steps.map((s, k) => {
        const a = -Math.PI / 2 + (k * 2 * Math.PI) / n;
        const x = cx + R * Math.cos(a);
        const y = cy + R * Math.sin(a);
        const active = Math.floor(spin * n) === k && p > 0.15;
        const v = ease(seg(p, 0.03 + k * 0.05, 0.12 + k * 0.05));
        return (
          <g key={k} opacity={v} transform={`translate(${x} ${y})`}>
            <rect x="-100" y="-32" width="200" height="64" rx="16" className={"dg-card" + (active ? " is-hl" : "")} />
            <text y="-4" textAnchor="middle" className="dg-card-title">
              {s.t}
            </text>
            <text y="18" textAnchor="middle" className="dg-card-sub">
              {s.s}
            </text>
          </g>
        );
      })}
      <text x={cx} y={cy - 6} textAnchor="middle" className="dg-big" opacity={ease(seg(p, 0.2, 0.3))}>
        round {Math.min(round, 1 + Math.floor(seg(p, 0.15, 0.95) * round))}
      </text>
    </g>
  );
}

// ---------- Scatter: trade-off plans, cost vs smell left ----------
export function Scatter({ p, points, xLabel, yLabel }) {
  const x0 = 110;
  const y0 = 560;
  const W = 560;
  const H = 470;
  const v = ease(seg(p, 0.02, 0.12));
  return (
    <g>
      <line x1={x0} y1={y0} x2={x0 + W * v} y2={y0} className="dg-axisline" />
      <line x1={x0} y1={y0} x2={x0} y2={y0 - H * v} className="dg-axisline" />
      <text x={x0 + W / 2} y={y0 + 40} textAnchor="middle" className="dg-axis" opacity={v}>
        {xLabel}
      </text>
      <text x={x0 - 50} y={y0 - H / 2} textAnchor="middle" className="dg-axis" transform={`rotate(-90 ${x0 - 50} ${y0 - H / 2})`} opacity={v}>
        {yLabel}
      </text>
      {points.map((pt, k) => {
        const a = ease(seg(p, pt.at, pt.at + 0.06));
        const x = x0 + pt.x * W;
        const y = y0 - pt.y * H;
        return (
          <g key={k} opacity={a} transform={`translate(${x} ${y}) scale(${0.5 + 0.5 * a})`}>
            <circle r={pt.big ? 14 : 10} style={{ fill: col(pt.tone) }} className="dg-token" />
            <text x={pt.lx ?? 18} y={pt.ly ?? 5} textAnchor={pt.anchor || "start"} className="dg-pt-label">
              {pt.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// ---------- Tree: the search tree grows level by level, the best path lights up ----------
const TREE = [
  { id: 0, x: 370, y: 70, d: 0 },
  { id: 1, x: 190, y: 190, d: 1, p: 0 },
  { id: 2, x: 370, y: 190, d: 1, p: 0 },
  { id: 3, x: 550, y: 190, d: 1, p: 0 },
  { id: 4, x: 120, y: 320, d: 2, p: 1 },
  { id: 5, x: 260, y: 320, d: 2, p: 1 },
  { id: 6, x: 480, y: 320, d: 2, p: 3 },
  { id: 7, x: 620, y: 320, d: 2, p: 3 },
  { id: 8, x: 400, y: 450, d: 3, p: 6 },
  { id: 9, x: 560, y: 450, d: 3, p: 6 },
  { id: 10, x: 480, y: 570, d: 4, p: 8 },
];
const BEST = new Set([0, 3, 6, 8, 10]);
export function Tree({ p, labels = {} }) {
  const grow = seg(p, 0.05, 0.7);
  const best = ease(seg(p, 0.72, 0.85));
  return (
    <g>
      {TREE.filter((n) => n.p != null).map((n) => {
        const par = TREE[n.p];
        const v = ease(seg(grow, (n.d - 1) / 4, n.d / 4));
        const isBest = BEST.has(n.id) && BEST.has(par.id);
        return (
          <line
            key={"e" + n.id}
            x1={par.x}
            y1={par.y}
            x2={lerp(par.x, n.x, v)}
            y2={lerp(par.y, n.y, v)}
            className="dg-link"
            style={{ stroke: isBest && best > 0 ? TONE.good : "#48484a", strokeWidth: isBest && best > 0 ? 4 : 2.5 }}
          />
        );
      })}
      {TREE.map((n) => {
        const v = n.d === 0 ? ease(seg(p, 0.02, 0.08)) : ease(seg(grow, n.d / 4 - 0.05, n.d / 4));
        const isBest = BEST.has(n.id) && best > 0;
        return (
          <g key={n.id} opacity={v} transform={`translate(${n.x} ${n.y})`}>
            <circle r={n.d === 0 ? 26 : 20} className="dg-dot" style={{ fill: isBest ? TONE.good : n.d === 0 ? TONE.purple : "#3a3a3c" }} />
            {labels[n.id] && (
              <text y={n.d === 0 ? -36 : 38} textAnchor="middle" className="dg-dot-label">
                {labels[n.id]}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

// ---------- Layers: stacked checks ----------
export function Layers({ p, items }) {
  return (
    <g>
      {items.map((it, k) => {
        const y = 60 + k * 128;
        const v = ease(seg(p, 0.05 + k * 0.17, 0.14 + k * 0.17));
        return (
          <g key={k} opacity={0.25 + 0.75 * v} transform={`translate(${40 + (1 - v) * 20} ${y})`}>
            <rect width="660" height="104" rx="18" className={"dg-card" + (v > 0.9 ? " is-hl" : "")} style={v > 0.9 ? { stroke: col(it.tone) } : undefined} />
            <text x="28" y="44" className="dg-layer-tag" style={{ fill: col(it.tone) }}>
              {it.tag}
            </text>
            <text x="110" y="42" className="dg-card-title">
              {it.t}
            </text>
            <text x="110" y="70" className="dg-card-sub">
              {it.s}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// ---------- Bars: signed contributions to a total ----------
export function Bars({ p, items, scale = 300, total, x0 = 430 }) {
  return (
    <g>
      <line x1={x0} y1="40" x2={x0} y2={60 + items.length * 62} className="dg-axisline" />
      {items.map((it, k) => {
        const y = 60 + k * 62;
        const v = ease(seg(p, 0.06 + k * 0.08, 0.16 + k * 0.08));
        const w = Math.abs(it.v) * scale * v;
        const neg = it.v < 0;
        return (
          <g key={k} opacity={ease(seg(p, 0.04 + k * 0.08, 0.1 + k * 0.08))}>
            <text x="40" y={y + 24} className="dg-card-title">
              {it.label}
            </text>
            <rect x={neg ? x0 - w : x0} y={y} width={w} height="36" rx="8" style={{ fill: neg ? TONE.bad : TONE.good }} />
            <text x={neg ? x0 - w - 8 : x0 + w + 8} y={y + 24} textAnchor={neg ? "end" : "start"} className="dg-bar-val">
              {it.text}
            </text>
          </g>
        );
      })}
      {total && (
        <g opacity={ease(seg(p, 0.75, 0.85))}>
          <text x="40" y={80 + items.length * 62} className="dg-card-title" style={{ fill: TONE.base }}>
            {total.label}
          </text>
          <text x={x0 + 10} y={80 + items.length * 62} className="dg-big" style={{ fill: TONE.base }}>
            {total.text}
          </text>
        </g>
      )}
    </g>
  );
}

// ---------- Chain: a vertical list of steps, lit one after another ----------
export function Chain({ p, items, a = 0.05, b = 0.9 }) {
  const step = (b - a) / items.length;
  return (
    <g>
      {items.map((it, k) => {
        const y = 58 + k * 68;
        const v = ease(seg(p, a + k * step, a + (k + 0.6) * step));
        return (
          <g key={k} opacity={0.2 + 0.8 * v}>
            <circle cx="80" cy={y + 24} r="17" style={{ fill: v > 0.9 ? col(it.tone || "good") : "#3a3a3c" }} />
            <text x="80" y={y + 29} textAnchor="middle" className="dg-chain-num">
              {it.badge ?? k + 1}
            </text>
            {k < items.length - 1 && <line x1="80" y1={y + 41} x2="80" y2={y + 77} className="dg-link" style={{ stroke: "#48484a" }} />}
            <text x="116" y={y + 22} className="dg-card-title">
              {it.t}
            </text>
            <text x="116" y={y + 44} className="dg-card-sub">
              {it.s}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// ---------- DDmin: delta debugging finds the operations that break the build ----------
export function DDmin({ p, ops, bad }) {
  const x0 = 60;
  const y0 = 120;
  const w = 76;
  const gap = 8;
  const halves = [
    [0, 4, 0.2, "first half: compiles"],
    [4, 8, 0.36, "second half: errors"],
    [4, 6, 0.52, "split again: errors in this part"],
    [5, 6, 0.64, "found the culprit"],
  ];
  return (
    <g>
      {ops.map((o, k) => {
        const x = x0 + k * (w + gap);
        const isBad = bad.includes(k);
        const drop = isBad ? ease(seg(p, 0.75, 0.85)) : 0;
        return (
          <g key={k} opacity={ease(seg(p, 0.02 + k * 0.015, 0.08 + k * 0.015)) * (1 - 0.7 * drop)} transform={`translate(${x} ${y0 + drop * 140})`}>
            <rect width={w} height="70" rx="12" className="dg-card" style={isBad && p > 0.64 ? { stroke: TONE.bad } : undefined} />
            <text x={w / 2} y="32" textAnchor="middle" className="dg-card-title">
              {o}
            </text>
            <text x={w / 2} y="54" textAnchor="middle" className="dg-card-sub">
              step {k + 1}
            </text>
          </g>
        );
      })}
      {halves.map(([a, b, at, label], k) => {
        const v = ease(seg(p, at, at + 0.06)) * (1 - seg(p, at + 0.14, at + 0.16));
        const x1 = x0 + a * (w + gap);
        const x2 = x0 + b * (w + gap) - gap;
        const bad2 = label.includes("error") || label.includes("culprit");
        return (
          <g key={k} opacity={v}>
            <path d={`M${x1} ${y0 - 14} L${x1} ${y0 - 28} L${x2} ${y0 - 28} L${x2} ${y0 - 14}`} className="dg-bracket" style={{ stroke: bad2 ? TONE.bad : TONE.good }} />
            <text x={(x1 + x2) / 2} y={y0 - 40} textAnchor="middle" className="dg-note" style={{ fill: bad2 ? TONE.bad : TONE.good }}>
              {label}
            </text>
          </g>
        );
      })}
      <g opacity={ease(seg(p, 0.82, 0.9))}>
        <text x="370" y="420" textAnchor="middle" className="dg-big" style={{ fill: TONE.good }}>
          the rest compiles: keep it
        </text>
        <text x="370" y="452" textAnchor="middle" className="dg-note">
          dropped steps are reported with their errors
        </text>
      </g>
    </g>
  );
}

// ---------- Affinity: two candidate packages compared on six clues ----------
export function Affinity({ p, clues }) {
  const v = ease(seg(p, 0.02, 0.12));
  return (
    <g transform="translate(0 24)">
      <g opacity={v}>
        <rect x="40" y="40" width="200" height="70" rx="16" className="dg-box" style={{ stroke: TONE.muted, fill: "#63636622" }} />
        <text x="140" y="72" textAnchor="middle" className="dg-card-title">package P</text>
        <text x="140" y="94" textAnchor="middle" className="dg-card-sub">where it is now</text>
        <rect x="500" y="40" width="200" height="70" rx="16" className="dg-box" style={{ stroke: TONE.good, fill: "#30d15822" }} />
        <text x="600" y="72" textAnchor="middle" className="dg-card-title">package Q</text>
        <text x="600" y="94" textAnchor="middle" className="dg-card-sub">a candidate</text>
        <circle cx="370" cy="75" r="30" className="dg-dot" style={{ fill: TONE.new }} />
        <text x="370" y="81" textAnchor="middle" className="dg-token-label" style={{ fontSize: 16 }}>X</text>
      </g>
      {clues.map((c, k) => {
        const y = 160 + k * 64;
        const a = ease(seg(p, 0.12 + k * 0.08, 0.22 + k * 0.08));
        return (
          <g key={c.n} opacity={a}>
            <text x="370" y={y + 4} textAnchor="middle" className="dg-card-title">{c.n}</text>
            <text x="370" y={y + 24} textAnchor="middle" className="dg-card-sub">{c.s}</text>
            <rect x={250 - 200 * c.p * a} y={y - 12} width={200 * c.p * a} height="22" rx="6" style={{ fill: TONE.muted }} />
            <rect x="490" y={y - 12} width={200 * c.q * a} height="22" rx="6" style={{ fill: TONE.good }} />
          </g>
        );
      })}
    </g>
  );
}
