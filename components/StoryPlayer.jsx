"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RUN } from "../data/tikaRun";

// ================= helpers =================
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const fmt = (n, d = 0) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const short = (p) => (p === "org.apache.tika" ? "tika" : p.replace("org.apache.tika.", ""));
const words = (s) => s.split(/\s+/).filter(Boolean).length;

const W = 1280;
const H = 720;
const CX = 380;
const CY = 352;
const R = 205;

const ORDER = RUN.order.filter((p) => RUN.packages.some((x) => x.id === p));
const SIZE = Object.fromEntries(RUN.packages.map((p) => [p.id, p.classes]));
const POS = Object.fromEntries(
  ORDER.map((id, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / ORDER.length;
    return [id, { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a), a }];
  })
);
const nodeR = (id) => 9 + Math.sqrt(SIZE[id] || 1) * 3;
const CUT = new Set(RUN.cut.map((e) => e.from + ">" + e.to));
const QUICK = new Set([
  "org.apache.tika.io>org.apache.tika.parser",
  "org.apache.tika.mime>org.apache.tika",
  "org.apache.tika.parser>org.apache.tika.parser.multiple",
]);
const TRANSLATE = "org.apache.tika.language.translate";
const TIKA = "org.apache.tika";
const MOST = RUN.plans.most_removed;
const OUT_MOST = ORDER.filter((p) => !MOST.left_on_cycle.includes(p));
const OUT_B25 = ORDER.filter((p) => !RUN.plans.budget_25.left_on_cycle.includes(p));

// Arcan's largest single cycle vs DSARP's group (computed from the run)
const DSARP_ONLY = ["org.apache.tika.language.translate", "org.apache.tika.parser.external", "org.apache.tika.parser.multiple", "org.apache.tika.renderer", "org.apache.tika.sax.xpath"];
const ARCAN_ONLY = ["config.loader", "detect.zip", "detect.microsoft.ooxml", "parser.html"];

// camera: focus point (fx, fy) is shown at the graph centre, scaled by s
const CAM0 = { fx: CX, fy: CY, s: 1 };
const camOn = (ids, s = 1.7) => {
  const pts = ids.map((i) => POS[i]);
  return { fx: pts.reduce((a, p) => a + p.x, 0) / pts.length, fy: pts.reduce((a, p) => a + p.y, 0) / pts.length, s };
};
const camLerp = (a, b, t) => ({ fx: lerp(a.fx, b.fx, t), fy: lerp(a.fy, b.fy, t), s: lerp(a.s, b.s, t) });

function edgePath(a, b, sa = { x: 0, y: 0 }, sb = { x: 0, y: 0 }) {
  const A = { x: POS[a].x + sa.x, y: POS[a].y + sa.y };
  const B = { x: POS[b].x + sb.x, y: POS[b].y + sb.y };
  const mx = (A.x + B.x) / 2;
  const my = (A.y + B.y) / 2;
  const c = { x: mx + (CX - mx) * 0.42, y: my + (CY - my) * 0.42 };
  const ra = nodeR(a) + 2;
  const rb = nodeR(b) + 6;
  const da = Math.hypot(c.x - A.x, c.y - A.y) || 1;
  const db = Math.hypot(c.x - B.x, c.y - B.y) || 1;
  const s = { x: A.x + ((c.x - A.x) / da) * ra, y: A.y + ((c.y - A.y) / da) * ra };
  const e = { x: B.x + ((c.x - B.x) / db) * rb, y: B.y + ((c.y - B.y) / db) * rb };
  return `M${s.x.toFixed(1)} ${s.y.toFixed(1)} Q${c.x.toFixed(1)} ${c.y.toFixed(1)} ${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
}

// ================= graph layer =================
function Graph({ g }) {
  const shown = g.show ?? 1;
  const outOf = (id) => (g.out && g.out[id]) || 0;
  const offset = (id) => {
    const t = ease(outOf(id));
    let x = Math.cos(POS[id].a) * 38 * t;
    let y = Math.sin(POS[id].a) * 38 * t;
    if (g.merge && id === TRANSLATE) {
      const m = inOut(g.merge);
      x = (POS[TIKA].x - POS[id].x) * m;
      y = (POS[TIKA].y - POS[id].y) * m;
    }
    return { x, y };
  };
  const visible = (i) => clamp(shown * ORDER.length - i);
  const cam = g.cam || CAM0;
  const tx = CX - cam.s * cam.fx;
  const ty = CY - cam.s * cam.fy;
  const only = g.edgeOnly ? new Set(g.edgeOnly) : null;

  return (
    <g opacity={g.dim ?? 1} transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${cam.s.toFixed(3)})`}>
      <circle cx={CX} cy={CY} r={R + 46} className="sv-ring" opacity={ease(g.group || 0)} />
      {g.group > 0 && (
        <text x={CX} y={CY - R - 58} textAnchor="middle" className="sv-ring-label" opacity={ease(g.group)}>
          group C-pac-c78d01d3 · 17 packages · rank 1 of 209
        </text>
      )}

      {RUN.edges.map((e, k) => {
        const ia = ORDER.indexOf(e.from);
        const ib = ORDER.indexOf(e.to);
        const vis = Math.min(visible(ia), visible(ib));
        const drawn = clamp((g.edges ?? 1) * RUN.edges.length - k);
        if (vis <= 0 || drawn <= 0) return null;
        const key = e.from + ">" + e.to;
        let cls = "sv-edge";
        let op = 0.36;
        if (g.cut && CUT.has(key)) {
          cls = "sv-edge sv-cut";
          op = 0.35 + 0.65 * g.cut;
        }
        if (g.quick && QUICK.has(key)) {
          cls = "sv-edge sv-quick";
          op = 1;
        }
        if (only) op *= only.has(key) ? 1 : 0.15;
        if (only && only.has(key)) cls = "sv-edge sv-quick";
        if (outOf(e.from) > 0 || outOf(e.to) > 0) op *= 1 - 0.8 * Math.max(outOf(e.from), outOf(e.to));
        if (g.merge && (e.from === TRANSLATE || e.to === TRANSLATE)) op *= 1 - g.merge;
        return (
          <path
            key={key}
            d={edgePath(e.from, e.to, offset(e.from), offset(e.to))}
            className={cls}
            opacity={op * vis}
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - ease(drawn)}
            markerEnd="url(#sv-arrow)"
          />
        );
      })}

      {g.extra > 0 && (
        <g opacity={ease(g.extra)}>
          <line x1={POS["org.apache.tika.metadata"].x} y1={POS["org.apache.tika.metadata"].y} x2={CX + 40} y2={CY - 30} className="sv-edge sv-cut" />
          <circle cx={CX + 40} cy={CY - 30} r={16 + 4 * Math.sin(g.extra * 12)} className="sv-node-new" />
          <text x={CX + 40} y={CY + 2} textAnchor="middle" className="sv-label sv-label-bad">
            new: parser.external2
          </text>
        </g>
      )}

      {g.ghosts > 0 &&
        ARCAN_ONLY.map((n, k) => (
          <g key={n} opacity={ease(g.ghosts)}>
            <circle cx={34} cy={40 + k * 40} r="13" className="sv-node-ghost" />
            <text x={56} y={44 + k * 40} className="sv-label sv-label-ghost">
              {n}
            </text>
          </g>
        ))}

      {ORDER.map((id, i) => {
        const v = visible(i);
        if (v <= 0) return null;
        const o = offset(id);
        const p = POS[id];
        const isOut = outOf(id) > 0.5;
        const r = nodeR(id) * (g.merge && id === TRANSLATE ? 1 - 0.7 * inOut(g.merge) : 1) * (0.4 + 0.6 * ease(v));
        const pulse = g.pulse && !isOut ? 1 + 0.08 * Math.sin(g.pulse * 30) : 1;
        const lx = p.x + Math.cos(p.a) * (nodeR(id) + 14) + o.x;
        const ly = p.y + Math.sin(p.a) * (nodeR(id) + 14) + o.y;
        const anchor = Math.cos(p.a) > 0.3 ? "start" : Math.cos(p.a) < -0.3 ? "end" : "middle";
        const focus = g.focus && g.focus.includes(id);
        const hideLabel = g.merge > 0.9 && id === TRANSLATE;
        const cmp = g.compare ? (DSARP_ONLY.includes(id) ? " is-new" : " is-shared") : "";
        return (
          <g key={id} opacity={ease(v) * (g.merge && id === TRANSLATE ? 1 - 0.95 * g.merge : 1) * (g.fade && !focus ? 1 - 0.6 * g.fade : 1)}>
            <circle
              cx={p.x + o.x}
              cy={p.y + o.y}
              r={r * pulse}
              className={"sv-node" + (isOut ? " is-out" : "") + (focus ? " is-focus" : "") + (g.pulse && !isOut ? " is-hot" : "") + cmp}
            />
            {g.sizes > 0 && (
              <text x={p.x + o.x} y={p.y + o.y + 4} textAnchor="middle" className="sv-size" opacity={ease(g.sizes)}>
                {SIZE[id]}
              </text>
            )}
            {!hideLabel && <text x={lx} y={ly + 4} textAnchor={anchor} className={"sv-label" + (isOut ? " is-out" : "") + (focus ? " is-focus" : "")}>
              {short(id)}
            </text>}
          </g>
        );
      })}

      {(g.dots || []).map((d, k) => {
        const t = inOut(d.t);
        if (t <= 0 || t >= 1) return null;
        const a = POS[d.from];
        const b = POS[d.to] || { x: CX + 40, y: CY - 30 };
        const x = a.x + (b.x - a.x) * t;
        const y = a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * 40;
        return (
          <g key={k}>
            <circle cx={x} cy={y} r="5" className="sv-dot" />
            {d.label && (
              <text x={x + 9} y={y - 8} className="sv-dot-label">
                {d.label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

// ================= panel building blocks =================
const Count = ({ to, p, a = 0, b = 0.5, d = 0 }) => <>{fmt(to * ease(seg(p, a, b)), d)}</>;
const appear = (p, at) => ({ opacity: ease(seg(p, at, at + 0.07)), transform: `translateX(${(1 - ease(seg(p, at, at + 0.07))) * 16}px)` });
const Item = ({ p, at, children, tone }) => (
  <li className={"sv-item" + (tone ? " is-" + tone : "")} style={appear(p, at)}>
    {children}
  </li>
);
function Panel({ kicker, title, wide, children }) {
  return (
    <div className={"sv-panel" + (wide ? " is-wide" : "")}>
      {kicker && <div className="sv-kicker">{kicker}</div>}
      {title && <h3 className="sv-title">{title}</h3>}
      {children}
    </div>
  );
}
const Stat = ({ label, children, tone }) => (
  <div className={"sv-stat" + (tone ? " is-" + tone : "")}>
    <div className="sv-stat-num">{children}</div>
    <div className="sv-stat-label">{label}</div>
  </div>
);
const Bar = ({ label, v, max, p, a, tone, text }) => (
  <div className="sv-bar">
    <span className="sv-bar-label">{label}</span>
    <span className="sv-bar-track">
      <span className={"sv-bar-fill" + (tone ? " is-" + tone : "")} style={{ width: (Math.abs(v) / max) * 100 * ease(seg(p, a, a + 0.2)) + "%" }} />
    </span>
    <span className="sv-bar-val">{text ?? v}</span>
  </div>
);
const Code = ({ lines, p, a = 0.1, step = 0.035 }) => (
  <pre className="sv-code">
    {lines.map((l, k) => (
      <span key={k} className={l.startsWith("+") ? "add" : l.startsWith("-") ? "del" : l.startsWith("@@") || l.startsWith("#") ? "meta" : ""} style={{ opacity: ease(seg(p, a + k * step, a + k * step + 0.05)) }}>
        {l + "\n"}
      </span>
    ))}
  </pre>
);
const Formula = ({ parts, p, a = 0.2 }) => (
  <div className="sv-formula">
    {parts.map(([label, value, op], k) => (
      <span key={k} className="sv-f-part" style={{ opacity: ease(seg(p, a + k * 0.07, a + k * 0.07 + 0.06)) }}>
        {op && <em>{op}</em>}
        <b>{value}</b>
        <small>{label}</small>
      </span>
    ))}
  </div>
);

// ================= scenes =================
// Each scene: chapter, narration (sentences, spoken and subtitled), render(p) -> { g, panel, center }
const SCENES = [
  {
    chapter: "Intro",
    narration: [
      "This is a walkthrough of DSARP on a real project.",
      "We take the largest architectural smell in Apache Tika, a cycle between seventeen core packages, and follow it through every stage of the pipeline.",
      "Every number you will see comes from an actual run of DSARP on Tika.",
    ],
    render: (p) => ({
      g: { show: ease(seg(p, 0.15, 0.8)), edges: ease(seg(p, 0.3, 1)), dim: 0.3 },
      center: (
        <div className="sv-titlecard" style={{ opacity: ease(seg(p, 0, 0.12)) * (1 - seg(p, 0.92, 1)) }}>
          <div className="sv-kicker">DSARP, explained on a real smell</div>
          <h2>The largest cycle in Apache Tika, from detection to a verified plan</h2>
          <p>Apache Tika · commit 697d7c0 · tika-core</p>
        </div>
      ),
    }),
  },
  {
    chapter: "The problem",
    narration: [
      "A cyclic dependency is a group of packages that all depend on each other, directly or through others.",
      "None of them can be understood, tested or released on its own: change one, and the effect can travel all the way around.",
      "In Tika, the core packages form exactly such a knot. Each circle is a package; its size shows how many classes it has.",
    ],
    render: (p) => ({
      g: { sizes: seg(p, 0.6, 0.75), pulse: p > 0.25 && p < 0.6 ? p : 0, cam: camLerp(CAM0, { fx: CX, fy: CY, s: 1.08 }, ease(seg(p, 0, 1))) },
      panel: (
        <Panel kicker="Why it matters" title="A knot of 17 packages">
          <ul className="sv-list">
            <Item p={p} at={0.05}>Every package here can reach every other package through dependencies</Item>
            <Item p={p} at={0.3}>So none of them can be built, tested or reused in isolation</Item>
            <Item p={p} at={0.6}>Circle size = number of classes: metadata 42, sax 39, parser 25, detect 25 …</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "0 · Detect",
    narration: [
      "Stage zero, detect.",
      "DSARP checks out Tika at commit six nine seven d seven c zero, and reads the output of two smell detectors.",
      "Arcan reports 278 smells, including 143 cycles between packages.",
      "Designite reports 287 smells.",
      "Arcan's largest package cycle has sixteen packages, 127 dependencies, and a severity of 7.2.",
    ],
    render: (p) => ({
      g: { dim: 0.35 },
      panel: (
        <Panel kicker="Stage 0 · Detect" title="Two detectors read the same commit">
          <div className="sv-stats">
            <Stat label="smells from Arcan"><Count to={278} p={p} a={0.3} b={0.55} /></Stat>
            <Stat label="smells from Designite"><Count to={287} p={p} a={0.5} b={0.7} /></Stat>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.1}>Files: smell-characteristics.csv, smell-affects.csv, component-metrics.csv (Arcan); ArchitectureSmells.csv, DesignSmells.csv, TypeMetrics.csv (Designite)</Item>
            <Item p={p} at={0.4}>Arcan: 143 package cycles, 118 class cycles, 13 hubs, 3 unstable, 1 god component</Item>
            <Item p={p} at={0.58}>Designite: 81 cycles, 77 feature concentrations, 65 scattered functionalities, 40 unstable, 21 god components</Item>
            <Item p={p} at={0.75} tone="bad">Arcan's largest package cycle: 16 packages, 127 dependencies, severity 7.22</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "1 · Normalize",
    narration: [
      "Stage one, normalize.",
      "Both tools are merged into one table of 565 smells.",
      "DSARP checks the commit, makes every file path relative to the repository, and labels test and generated code.",
      "Forty-six smells are reported by both tools.",
      "Nothing is thrown away here. But DSARP already warns that Designite also analysed build output, so 37 classes were counted more than once.",
    ],
    render: (p) => ({
      g: { dim: 0.35 },
      panel: (
        <Panel kicker="Stage 1 · Normalize (ingest)" title="One table, nothing dropped">
          <div className="sv-stats">
            <Stat label="smells in one table"><Count to={565} p={p} a={0.1} b={0.3} /></Stat>
            <Stat label="confirmed by both tools" tone="good"><Count to={46} p={p} a={0.5} b={0.65} /></Stat>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.25}>Commit checked · paths made repository-relative · test and generated code labelled</Item>
            <Item p={p} at={0.42}>342 packages and 2,600 classes in the component table</Item>
            <Item p={p} at={0.55}>Flags: 3 test-only smells, 5 with external members, 4 with parent packages</Item>
            <Item p={p} at={0.72} tone="bad">Designite also analysed build output: 37 classes counted more than once</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "2 · Program model",
    narration: [
      "Stage two, the program model.",
      "DSARP does not trust the detectors' graphs. It parses all 1,782 Java files with the JDK compiler API, and records every dependency javac can resolve, even without the project's libraries.",
      "That gives 2,244 types, 22,468 members, and 90,970 dependencies, in fourteen seconds.",
      "It also reads 105 Maven modules and 608 commits of history.",
      "Arcan's classes match the code almost perfectly. Only eighty percent of Designite's do: Designite analysed a different version of Tika.",
    ],
    render: (p) => ({
      g: { edges: ease(seg(p, 0.1, 0.75)) },
      panel: (
        <Panel kicker="Stage 2 · Program model" title="DSARP reads the code itself">
          <div className="sv-stats sv-stats-3">
            <Stat label="types"><Count to={2244} p={p} a={0.3} b={0.5} /></Stat>
            <Stat label="members"><Count to={22468} p={p} a={0.3} b={0.5} /></Stat>
            <Stat label="dependencies"><Count to={90970} p={p} a={0.3} b={0.5} /></Stat>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.12}>1,782 Java files read by javac (JDK compiler API) in 14.2 s · 4,225 uses of external library types stay unresolved</Item>
            <Item p={p} at={0.55}>105 Maven modules · 608 commits · 517 co-change pairs · 67 wiring references</Item>
            <Item p={p} at={0.7} tone="good">Arcan's classes found in the code: 99.9%</Item>
            <Item p={p} at={0.8} tone="bad">Designite's: 80% (413 classes in files that do not exist at this commit)</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "3 · Decide",
    narration: [
      "Stage three, triage.",
      "For every smell, DSARP decides whether it is worth planning a refactoring.",
      "512 smells are kept. 52 are dropped, each with a reason.",
      "For example, 21 Designite smells name elements that are not in the analysed code, and 12 cycles exist only through test code.",
    ],
    render: (p) => ({
      g: { dim: 0.4 },
      panel: (
        <Panel kicker="Stage 3 · Triage" title="Keep, drop or report">
          <div className="sv-stats sv-stats-3">
            <Stat label="kept" tone="good"><Count to={512} p={p} a={0.3} b={0.45} /></Stat>
            <Stat label="dropped" tone="bad"><Count to={52} p={p} a={0.4} b={0.5} /></Stat>
            <Stat label="report only">1</Stat>
          </div>
          <div className="sv-bars">
            <Bar label="not in the analysed code (Designite)" v={21} max={21} p={p} a={0.55} tone="bad" />
            <Bar label="cycle only through tests (5 + 7)" v={12} max={21} p={p} a={0.6} tone="bad" />
            <Bar label="no such cycle in the code (Designite)" v={8} max={21} p={p} a={0.65} tone="bad" />
            <Bar label="central element not production (1 + 5)" v={6} max={21} p={p} a={0.7} tone="bad" />
            <Bar label="test code only (1 + 4)" v={5} max={21} p={p} a={0.75} tone="bad" />
          </div>
        </Panel>
      ),
    }),
  },
  {
    chapter: "3 · Group",
    narration: [
      "Cycles that share a strongly connected component must be solved together.",
      "So DSARP merges 101 Arcan cycles and 18 Designite cycles into a single group.",
      "It holds seventeen production packages, with 91 dependencies between them, made of 497 dependencies between classes.",
    ],
    render: (p) => ({
      g: { group: seg(p, 0.35, 0.55), pulse: p > 0.55 ? p : 0 },
      panel: (
        <Panel kicker="Stage 3 · Triage" title="119 cycles become one group">
          <div className="sv-merge">
            {Array.from({ length: 24 }).map((_, k) => {
              const t = ease(seg(p, 0.15 + k * 0.007, 0.45 + k * 0.007));
              return <span key={k} className="sv-chip" style={{ transform: `translate(${(1 - t) * ((k % 6) - 2.5) * 34}px, ${(1 - t) * (Math.floor(k / 6) - 1.5) * 22}px) scale(${1 - 0.6 * t})`, opacity: 1 - 0.85 * t }} />;
            })}
            <span className="sv-group-badge" style={{ opacity: ease(seg(p, 0.42, 0.55)) }}>1 group</span>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.3}>101 Arcan + 18 Designite cycles lie in one strongly connected component</Item>
            <Item p={p} at={0.6}><b>17 packages</b> · 296 classes · 91 package dependencies · 497 class dependencies</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "3 · Arcan vs DSARP",
    narration: [
      "Why seventeen packages, when Arcan's largest cycle had sixteen?",
      "Arcan lists individual cycles. DSARP takes the whole component, in its own production graph at this commit.",
      "Twelve packages are in both. Five more lie on the cycle in DSARP's graph, such as renderer and parser dot multiple.",
      "And four of Arcan's packages, such as config dot loader and detect dot zip, are not on the production cycle at this commit.",
    ],
    render: (p) => ({
      g: { group: 1, compare: p > 0.3, ghosts: seg(p, 0.68, 0.8), cam: camLerp(CAM0, { fx: CX - 40, fy: CY, s: 0.92 }, ease(seg(p, 0.6, 0.75))) },
      panel: (
        <Panel kicker="Stage 3 · A closer look" title="Arcan's 16 vs DSARP's 17">
          <div className="sv-legend">
            <span style={appear(p, 0.3)}><i className="sv-sw shared" /> in both (12)</span>
            <span style={appear(p, 0.45)}><i className="sv-sw new" /> only on DSARP's cycle (5)</span>
            <span style={appear(p, 0.68)}><i className="sv-sw ghost" /> only in Arcan's cycle (4)</span>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.15}>Arcan reports single cycles; DSARP groups the whole strongly connected component</Item>
            <Item p={p} at={0.48}>DSARP only: language.translate, parser.external, parser.multiple, renderer, sax.xpath</Item>
            <Item p={p} at={0.72}>Arcan only: config.loader, detect.zip, detect.microsoft.ooxml, parser.html</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "3 · Rank",
    narration: [
      "Then DSARP ranks all 209 groups.",
      "Priority is the normalised severity, times PageRank plus one tenth, times one plus the change activity, times a boost of 1.2 when both tools agree.",
      "This group has the highest PageRank, and the most changes, of any group.",
      "So it scores 0.88, times 1.1, times 2, times 1.2: a priority of 2.33. It is ranked first.",
    ],
    render: (p) => ({
      g: { group: 1, dim: 0.45 },
      panel: (
        <Panel kicker="Stage 3 · Priority" title="Ranked 1st of 209 groups">
          <div className="sv-fname">severity_n × (0.1 + pagerank_n) × (1 + changes_n) × boost × within</div>
          <Formula
            p={p}
            a={0.45}
            parts={[
              ["severity 7.22 / 8.17", "0.883", ""],
              ["0.1 + PageRank (max)", "1.1", "×"],
              ["1 + changes (535, max)", "2.0", "×"],
              ["both tools agree", "1.2", "×"],
              ["not within one package", "1.0", "×"],
              ["priority", "2.332", "="],
            ]}
          />
        </Panel>
      ),
    }),
  },
  {
    chapter: "3 · Scope and quick fixes",
    narration: [
      "Triage also limits where a plan may move code: the seventeen packages, and 169 neighbouring packages.",
      "And it finds three cheap fixes.",
      "The dependency from io to parser is only an unused import of TikaInputStream.",
      "The dependencies from mime to tika, and from parser to parser dot multiple, exist only through deprecated methods.",
    ],
    render: (p) => ({
      g: { group: 1, quick: seg(p, 0.3, 0.45), cam: camLerp(CAM0, camOn(["org.apache.tika.io", "org.apache.tika.parser", "org.apache.tika.mime", TIKA, "org.apache.tika.parser.multiple"], 1.25), ease(seg(p, 0.3, 0.5)) * (1 - ease(seg(p, 0.9, 1)))) },
      panel: (
        <Panel kicker="Stage 3 · Scope and quick fixes" title="Three fixes without moving a class">
          <ul className="sv-list">
            <Item p={p} at={0.05}>Scope: 17 core packages + 169 neighbouring packages</Item>
            <Item p={p} at={0.4} tone="good">io → parser: unused import (TikaInputStream)</Item>
            <Item p={p} at={0.6} tone="good">mime → tika: only via deprecated MimeTypes#getMimeType(File)</Item>
            <Item p={p} at={0.72} tone="good">parser → parser.multiple: only via deprecated ParserDecorator#withFallbacks</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "4 · Learn",
    narration: [
      "Stage four. Where does a class belong? DSARP learns it from Tika itself.",
      "It mines 350 class moves from the history, and builds 970 training examples.",
      "A logistic regression weighs six features: dependencies out and in, co-changes, name similarity, the package name, and the package size.",
      "Name similarity and dependencies get the largest weights.",
      "The learned model ranks the right package first 75 percent of the time, against 68 percent with fixed weights.",
    ],
    render: (p) => ({
      g: { group: 1, dim: 0.35 },
      panel: (
        <Panel kicker="Stage 4 · Learned affinity" title="Learned from Tika's own history">
          <div className="sv-stats">
            <Stat label="class moves mined"><Count to={350} p={p} a={0.15} b={0.3} /></Stat>
            <Stat label="training examples"><Count to={970} p={p} a={0.15} b={0.3} /></Stat>
          </div>
          <div className="sv-bars">
            <Bar label="semantic (names)" v={0.888} max={0.9} p={p} a={0.35} text="0.89" />
            <Bar label="structural in" v={0.799} max={0.9} p={p} a={0.38} text="0.80" />
            <Bar label="structural out" v={0.757} max={0.9} p={p} a={0.41} text="0.76" />
            <Bar label="package name" v={0.716} max={0.9} p={p} a={0.44} text="0.72" />
            <Bar label="package size" v={0.365} max={0.9} p={p} a={0.47} text="0.37" />
            <Bar label="co-change" v={0.196} max={0.9} p={p} a={0.5} text="0.20" />
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.78} tone="good">Top-1: learned 0.745 vs fixed weights 0.684 (MRR 0.854 vs 0.814)</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "Measure",
    narration: [
      "How big is the problem?",
      "DSARP orders the packages so that as many dependencies as possible point the same way.",
      "Twenty-two dependencies still point backwards.",
      "These red arrows must all disappear before the cycle is gone.",
    ],
    render: (p) => ({
      g: { group: 1, cut: seg(p, 0.3, 0.6) },
      panel: (
        <Panel kicker="Measuring the smell" title="22 dependencies keep the cycle alive">
          <div className="sv-stats">
            <Stat label="packages on the cycle" tone="bad">17</Stat>
            <Stat label="dependencies to cut" tone="bad"><Count to={22} p={p} a={0.3} b={0.6} /></Stat>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.15}>Packages are placed in an order (approximate minimum feedback arc set, Eades et al.)</Item>
            <Item p={p} at={0.45}>Red = a dependency that points backwards in that order</Item>
            <Item p={p} at={0.65}>7 of them leave parser; utils and config have 3 each</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "5a · The model",
    narration: [
      "Stage five, the constraint solver.",
      "For this group, the model has 100 movable classes, 21 candidate packages, and 708 dependencies between classes.",
      "That becomes 757 variables and 2,907 constraints.",
      "Each class must sit in exactly one package, a remaining class dependency creates a package dependency, and every known cycle must lose an edge.",
      "HiGHS solves it in under a second. Removing the smell comes first; the cost of the change comes second.",
    ],
    render: (p) => ({
      g: { group: 1, dim: 0.35 },
      panel: (
        <Panel kicker="Stage 5a · Constraint plans" title="757 variables, 2,907 constraints">
          <div className="sv-stats sv-stats-3">
            <Stat label="movable classes"><Count to={100} p={p} a={0.15} b={0.3} /></Stat>
            <Stat label="candidate packages"><Count to={21} p={p} a={0.15} b={0.3} /></Stat>
            <Stat label="class dependencies"><Count to={708} p={p} a={0.15} b={0.3} /></Stat>
          </div>
          <pre className="sv-code" style={appear(p, 0.5)}>
            <span className="meta">{"# one package per class\n"}</span>
            {"sum_p x[c,p] = 1\n"}
            <span className="meta">{"# a remaining class dependency creates a package dependency\n"}</span>
            {"E[q,r] >= x[c,q] + x[t,r] - 1 - removed\n"}
            <span className="meta">{"# every known cycle loses an edge\n"}</span>
            {"sum(E on cycle) - sum(b) <= len(cycle) - 1\n"}
            <span className="meta">{"# smell first, change second\n"}</span>
            {"minimise  W * remaining + change_cost"}
          </pre>
        </Panel>
      ),
    }),
  },
  {
    chapter: "5a · Most removed",
    narration: [
      "The plan that removes the most moves 31 classes.",
      "Five packages leave the cycle, and the dependencies to cut drop from 22 to 9.",
      "But the simulation on the whole repository shows the price: a brand new package, parser dot external two, and new smells elsewhere.",
      "With the cost of 31 moves, its score is minus 0.52. It is not recommended.",
    ],
    render: (p) => {
      const dots = MOST.moves.filter((m) => m.from && POS[m.from]).slice(0, 20).map((m, k) => ({ from: m.from, to: m.to, t: seg(p, 0.05 + k * 0.01, 0.17 + k * 0.01) }));
      const out = Object.fromEntries(OUT_MOST.map((id) => [id, seg(p, 0.3, 0.42) * (1 - seg(p, 0.94, 1))]));
      return {
        g: { group: 1, cut: 0.4, dots, out, extra: seg(p, 0.5, 0.6) * (1 - seg(p, 0.94, 1)), pulse: p > 0.55 && p < 0.92 ? p : 0 },
        panel: (
          <Panel kicker="Stage 5a · Plan most_removed" title="31 moves: half the cycle, new smells">
            <div className="sv-stats">
              <Stat label="packages left on the cycle"><Count to={12} p={p} a={0.3} b={0.42} /></Stat>
              <Stat label="dependencies left to cut"><Count to={9} p={p} a={0.3} b={0.42} /></Stat>
            </div>
            <ul className="sv-list">
              <Item p={p} at={0.08}>e.g. ParserUtils utils → parser, Digester digest → parser, ParserDecorator parser → mime</Item>
              <Item p={p} at={0.32} tone="good">Off the cycle: {OUT_MOST.map(short).join(", ")}</Item>
              <Item p={p} at={0.52} tone="bad">New package parser.external2 and new smells (3.3 in the score)</Item>
              <Item p={p} at={0.75} tone="bad">Score −0.521 → not recommended</Item>
            </ul>
          </Panel>
        ),
      };
    },
  },
  {
    chapter: "5a · Cheaper plans",
    narration: [
      "Cheaper plans do less.",
      "With half the budget, 17 moves still add new smells.",
      "With a quarter, ten operations, including the quick fixes, take three packages off the cycle, but turn utils into an unstable dependency.",
      "Then there are merges: a package with at most eight classes that is tangled with another can be merged into it. Three merges are possible here.",
    ],
    render: (p) => {
      const out = Object.fromEntries(OUT_B25.map((id) => [id, seg(p, 0.35, 0.45) * (1 - seg(p, 0.6, 0.68))]));
      return {
        g: { group: 1, out, dim: 0.7 },
        panel: (
          <Panel kicker="Stage 5a · Trade-off plans" title="Budgets and merges">
            <div className="sv-cards is-tight">
              {[
                ["budget_50", "17 moves · 14 left on the cycle · 4.5 new smells", "−0.903", "bad", 0.1],
                ["budget_25", "6 moves, 1 dead method, 1 import, 2 interfaces · 14 left · utils becomes unstable", "+0.036", "", 0.3],
                ["merge translate → tika", "3 moves · 16 left · no new smell", "+0.054", "good", 0.6],
                ["merge multiple → parser", "3 moves · 16 left · no new smell", "+0.047", "", 0.68],
                ["merge writefilter → metadata", "4 moves · blocked by the Java checks", "+0.034", "bad", 0.76],
              ].map(([n, d, sc, tone, at]) => (
                <div key={n} className={"sv-card" + (tone ? " is-" + tone : "")} style={appear(p, at)}>
                  <b>{n}</b>
                  <span>{d}</span>
                  <em>score {sc}</em>
                </div>
              ))}
            </div>
          </Panel>
        ),
      };
    },
  },
  {
    chapter: "5b · Search",
    narration: [
      "Stage five b, the tree search.",
      "Monte Carlo tree search only starts when no plan can be recommended, the best plan creates new smells, or the solver is far from optimal.",
      "Here, the best plan is clean and optimal. So the search, and the language model, are not needed.",
    ],
    render: (p) => ({
      g: { group: 1, dim: 0.4 },
      panel: (
        <Panel kicker="Stage 5b · Tree search" title="Skipped, and why">
          <ul className="sv-checks">
            {[
              ["A plan can be recommended", "good"],
              ["The best plan creates no new smell", "good"],
              ["Solver gap 0 (≤ 0.1)", "good"],
              ["→ MCTS and the language model stay off", ""],
            ].map(([c, tone], k) => (
              <li key={c} className={tone ? "is-" + tone : ""} style={appear(p, 0.3 + k * 0.12)}>
                {c}
              </li>
            ))}
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "6 · Score",
    narration: [
      "Stage six. Every plan is applied in memory to the whole code base, checked against Java rules, and scored.",
      "The winner merges language dot translate into org dot apache dot tika.",
      "Its benefit is one package of seventeen off the cycle, times 0.9, because the cycle still exists: 0.053.",
      "Plus 0.05 for one other smell removed, minus 0.30 times its normalised cost: a score of 0.054.",
      "It is the best plan without new smells. But DSARP's own confidence is low.",
    ],
    render: (p) => ({
      g: { group: 1, focus: [TIKA, TRANSLATE], fade: seg(p, 0.2, 0.3) },
      panel: (
        <Panel kicker="Stage 6 · Simulate, check, score" title="Why the merge wins">
          <Formula
            p={p}
            a={0.4}
            parts={[
              ["benefit: 1/17 × 0.9", "0.0529", ""],
              ["1 other smell removed × 0.05", "0.0500", "+"],
              ["0.30 × normalised cost 0.164", "0.0492", "−"],
              ["score", "0.0537", "="],
            ]}
          />
          <ul className="sv-list">
            <Item p={p} at={0.15}>Checks: 3 warnings, 0 blocked · 8 edits in 14 files · 0 API breaks (3 stubs)</Item>
            <Item p={p} at={0.82} tone="bad">Confidence: low (0.188): no plan of this kind verified before</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "7 · Explain",
    narration: [
      "Stage seven. The report says exactly what to do.",
      "Move Translator, DefaultTranslator and EmptyTranslator to org dot apache dot tika.",
      "For DefaultTranslator, 8 percent of its dependencies are with org dot apache dot tika, against 35 percent with its current package, so DSARP marks the move with a warning.",
      "The dependency from translate to utils disappears. New ones from tika to config and utils appear.",
    ],
    render: (p) => {
      const names = ["Translator", "DefaultTranslator", "EmptyTranslator"];
      const dots = names.map((n, k) => ({ from: TRANSLATE, to: TIKA, label: n, t: seg(p, 0.18 + k * 0.07, 0.38 + k * 0.07) }));
      return {
        g: { group: 1, dots, merge: seg(p, 0.45, 0.62), focus: [TIKA, TRANSLATE], cam: camLerp(CAM0, { ...camOn([TIKA, TRANSLATE], 1.4), fy: camOn([TIKA, TRANSLATE]).fy + 60 }, ease(seg(p, 0, 0.15)) * (1 - ease(seg(p, 0.88, 1)))) },
        panel: (
          <Panel kicker="Stage 7 · Explain" title="What, why and how">
            <ul className="sv-list">
              <Item p={p} at={0.08}><b>What:</b> move 3 classes from language.translate to org.apache.tika</Item>
              <Item p={p} at={0.35}><b>Evidence:</b> DefaultTranslator 8% of dependencies with tika vs 35% with its package; Translator 9% vs 23%</Item>
              <Item p={p} at={0.55} tone="bad"><b>Warning:</b> low fit to the new package (affinity 0.04 vs 0.23)</Item>
              <Item p={p} at={0.72}><b>Removes</b> translate → utils · <b>adds</b> tika → config, tika → utils</Item>
              <Item p={p} at={0.84}><b>How:</b> package lines, 3 file moves, imports in the users, keep a deprecated stub per class</Item>
            </ul>
          </Panel>
        ),
      };
    },
  },
  {
    chapter: "8 · The patch",
    narration: [
      "Stage eight. The plan is applied to a clean copy of Tika.",
      "Here is part of the real patch. The package line of Translator changes, and every import of the old name is rewritten.",
      "Sixteen files change in all, including the annotation processor and a configuration file that name the class as text.",
      "For existing users, three deprecated stubs stay in the old package.",
    ],
    render: (p) => ({
      g: { group: 1, merge: 1, dim: 0.25 },
      panel: (
        <Panel kicker="Stage 8 · Verify: the real patch" title="16 files, +25 −25 lines" wide>
          <Code
            p={p}
            a={0.12}
            lines={[
              "# tika-core/…/language/translate/Translator.java → org/apache/tika/Translator.java",
              "-package org.apache.tika.language.translate;",
              "+package org.apache.tika;",
              "# tika-core/src/main/java/org/apache/tika/Tika.java",
              "-import org.apache.tika.language.translate.DefaultTranslator;",
              "-import org.apache.tika.language.translate.Translator;",
              "+import org.apache.tika.DefaultTranslator;",
              "+import org.apache.tika.Translator;",
              "# tika-annotation-processor/…/TikaComponentProcessor.java",
              '-SERVICE_INTERFACES.put("org.apache.tika.language.translate.Translator", "translators");',
              '+SERVICE_INTERFACES.put("org.apache.tika.Translator", "translators");',
              "# compat.patch: deprecated stubs keep old code compiling",
              "+ * @deprecated use {@link org.apache.tika.DefaultTranslator}",
            ]}
          />
        </Panel>
      ),
    }),
  },
  {
    chapter: "8 · The checks",
    narration: [
      "Then the compiler decides.",
      "All three moves compile with zero new errors, so delta debugging has nothing to drop.",
      "Smells are detected again on the compiled code: sixteen packages remain on the cycle, exactly what the simulation predicted.",
      "The patch applies to a clean checkout, and the reflection check passes.",
      "The project's own build and tests were not run here, so the result is graded level one.",
    ],
    render: (p) => {
      const checks = [
        ["Clean git worktree at commit 697d7c0", ""],
        ["Rewrite: 3 moves, imports and wiring in 16 files", ""],
        ["javac: 3 of 3 operations compile · 0 new errors", "good"],
        ["Delta debugging: nothing to drop", "good"],
        ["Re-detected on compiled code: 16 packages · as predicted", "good"],
        ["git apply --check: patch and compat patch apply", "good"],
        ["Reflection gate: no new lookups, no old names in strings", "good"],
        ["Maven build + tests: not run here → level 1", "bad"],
      ];
      return {
        g: { group: 1, merge: 1, dim: 0.45 },
        panel: (
          <Panel kicker="Stage 8 · Verify on the real code" title="The compiler has the last word">
            <ul className="sv-checks">
              {checks.map(([c, tone], k) => (
                <li key={c} className={tone ? "is-" + tone : ""} style={appear(p, 0.06 + k * 0.1)}>
                  {c}
                </li>
              ))}
            </ul>
          </Panel>
        ),
      };
    },
  },
  {
    chapter: "9 · Outcome",
    narration: [
      "The outcome. The cycle shrinks from seventeen packages to sixteen, safely.",
      "Twenty-two dependencies remain, and moving classes alone cannot remove them without creating new smells.",
      "That needs a design change in the core of Tika, and DSARP says so honestly.",
      "The next steps are design advice, and the full build and tests on the cluster.",
    ],
    render: (p) => ({
      g: { group: 1, merge: 1, cut: seg(p, 0.25, 0.45) },
      panel: (
        <Panel kicker="Stage 9 · Report" title="Reduced, not removed">
          <div className="sv-stats">
            <Stat label="packages on the cycle" tone="good">17 → 16</Stat>
            <Stat label="dependencies still to cut" tone="bad">22</Stat>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.12}>Status: reduced · grade 1 here (compiler only)</Item>
            <Item p={p} at={0.3} tone="bad">Moves alone cannot break the core cycle without new smells</Item>
            <Item p={p} at={0.55}>Needs a design change: new abstractions in tika-core</Item>
            <Item p={p} at={0.75}>Next: dsarp advise, then dsarp verify with the Maven build and tests on Noctua 2</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "End",
    narration: [
      "That is DSARP: detect, normalize, model, triage, learn, plan, rank, explain, and verify.",
      "You can run every step on your own repository, at any commit.",
    ],
    render: (p) => ({
      g: { group: 1, merge: 1, dim: 0.25 },
      center: (
        <div className="sv-titlecard" style={{ opacity: ease(seg(p, 0, 0.2)) }}>
          <div className="sv-kicker">Summary</div>
          <h2>119 reported cycles → 1 group → 8 plans → 1 recommendation that compiles</h2>
          <p>dsarp checkout · ingest · model · triage · learn · plan · explain · verify</p>
        </div>
      ),
    }),
  },
];

// timing from the narration: ~2.5 words per second plus a short pause
for (const s of SCENES) {
  const total = s.narration.reduce((a, x) => a + words(x), 0);
  s.speech = (total / 2.5) * 1000;
  s.dur = Math.max(6000, s.speech + 1600);
  let acc = 0;
  s.cues = s.narration.map((x) => {
    const start = 400 + (acc / total) * s.speech;
    acc += words(x);
    return start;
  });
}
const STARTS = SCENES.reduce((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + SCENES[i - 1].dur], []);
const TOTAL = STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].dur;
const mmss = (ms) => {
  const s = Math.floor(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};
const sceneAt = (t) => {
  let i = 0;
  for (let k = 0; k < SCENES.length; k++) if (t >= STARTS[k]) i = k;
  return i;
};
const cueAt = (i, localMs) => {
  let c = 0;
  SCENES[i].cues.forEach((s, k) => {
    if (localMs >= s - 200) c = k;
  });
  return c;
};

function pickVoice() {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const vs = window.speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
  const pref = ["Samantha", "Google US English", "Microsoft Aria", "Microsoft Jenny", "Daniel", "Karen", "Alex", "Google UK English Female"];
  for (const n of pref) {
    const v = vs.find((x) => x.name.includes(n));
    if (v) return v;
  }
  return vs[0] || null;
}

// ================= player =================
export default function StoryPlayer() {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [started, setStarted] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [canSpeak, setCanSpeak] = useState(false);
  const last = useRef(0);
  const frame = useRef(0);
  const box = useRef(null);
  const speechDone = useRef(true);
  const holdSince = useRef(0);
  const voiceRef = useRef(true);
  const tRef = useRef(0);
  tRef.current = t;
  voiceRef.current = voiceOn && canSpeak;

  useEffect(() => {
    const ok = typeof window !== "undefined" && "speechSynthesis" in window;
    setCanSpeak(ok);
    if (ok) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
    return () => ok && window.speechSynthesis.cancel();
  }, []);

  const stopSpeech = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    speechDone.current = true;
  };

  const speakFrom = useCallback(
    (i, cue) => {
      if (!voiceRef.current) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const voice = pickVoice();
      const lines = SCENES[i].narration.slice(cue);
      if (!lines.length) return;
      speechDone.current = false;
      holdSince.current = 0;
      lines.forEach((line, k) => {
        const u = new SpeechSynthesisUtterance(line.replace(/·/g, ","));
        if (voice) u.voice = voice;
        u.lang = (voice && voice.lang) || "en-US";
        u.rate = Math.min(1.6, 1.0 * speed);
        if (k === lines.length - 1) {
          u.onend = () => (speechDone.current = true);
          u.onerror = () => (speechDone.current = true);
        }
        synth.speak(u);
      });
    },
    [speed]
  );

  // animation clock; waits at the end of a scene while the narrator is still speaking
  useEffect(() => {
    if (!playing) return undefined;
    last.current = performance.now();
    const tick = (now) => {
      const dt = (now - last.current) * speed;
      last.current = now;
      setT((v) => {
        let n = v + dt;
        const i = sceneAt(v);
        const end = STARTS[i] + SCENES[i].dur;
        if (voiceRef.current && !speechDone.current && n >= end - 1) {
          if (!holdSince.current) holdSince.current = now;
          if (now - holdSince.current < 12000) n = end - 1;
        }
        if (n >= TOTAL) {
          setPlaying(false);
          return TOTAL;
        }
        return n;
      });
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [playing, speed]);

  const idx = sceneAt(t);
  const scene = SCENES[idx];
  const localMs = t - STARTS[idx];
  const local = clamp(localMs / scene.dur);
  const cue = cueAt(idx, localMs);

  // narration follows the scene
  const lastSpoken = useRef(-1);
  useEffect(() => {
    if (!playing || !voiceOn || !canSpeak) return;
    if (lastSpoken.current !== idx) {
      lastSpoken.current = idx;
      speakFrom(idx, cueAt(idx, tRef.current - STARTS[idx]));
    }
  }, [idx, playing, voiceOn, canSpeak, speakFrom]);

  const play = useCallback(() => {
    setStarted(true);
    const from = tRef.current >= TOTAL ? 0 : tRef.current;
    setT(from);
    const i = sceneAt(from);
    lastSpoken.current = i;
    if (voiceRef.current) speakFrom(i, cueAt(i, from - STARTS[i]));
    setPlaying(true);
  }, [speakFrom]);

  const pause = useCallback(() => {
    setPlaying(false);
    stopSpeech();
  }, []);

  const seek = useCallback(
    (ms) => {
      setStarted(true);
      const v = clamp(ms, 0, TOTAL);
      setT(v);
      const i = sceneAt(v);
      lastSpoken.current = i;
      stopSpeech();
      if (playing && voiceRef.current) speakFrom(i, cueAt(i, v - STARTS[i]));
    },
    [playing, speakFrom]
  );

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    voiceRef.current = next && canSpeak;
    if (!next) stopSpeech();
    else if (playing) {
      const i = sceneAt(tRef.current);
      speakFrom(i, cueAt(i, tRef.current - STARTS[i]));
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (!box.current) return;
      const r = box.current.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      if (e.key === " ") {
        e.preventDefault();
        playing ? pause() : play();
      } else if (e.key === "ArrowRight") seek(tRef.current + 5000);
      else if (e.key === "ArrowLeft") seek(tRef.current - 5000);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing, play, pause, seek]);

  const out = useMemo(() => scene.render(local), [scene, local]);
  const fade = Math.min(ease(seg(local, 0, 0.05)), 1 - seg(local, 0.97, 1) * 0.6);

  const fullscreen = () => {
    const el = box.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen && document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
  };

  return (
    <div className="sv-wrap">
      <div className="sv-player" ref={box}>
        <div className="sv-screen" onClick={() => (playing ? pause() : play())}>
          <svg viewBox={`0 0 ${W} ${H}`} className="sv-svg" role="img" aria-label="Narrated animation of one smell going through DSARP">
            <defs>
              <marker id="sv-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M1 1L9 5L1 9z" fill="context-stroke" />
              </marker>
            </defs>
            <g style={{ opacity: fade }}>
              <Graph g={out.g || {}} />
            </g>
          </svg>
          <div className="sv-overlay" style={{ opacity: fade }}>
            {out.panel}
            {out.center}
          </div>
          <div className="sv-caption" style={{ opacity: Math.min(ease((localMs - SCENES[idx].cues[cue] + 250) / 350), 1 - seg(local, 0.985, 1)) }}>
            <span>{scene.narration[cue]}</span>
          </div>
          <div className="sv-chapter-tag">
            {idx + 1}/{SCENES.length} · {scene.chapter}
          </div>
          {!started && (
            <button className="sv-bigplay" onClick={(e) => { e.stopPropagation(); play(); }} aria-label="Play">
              <span />
              Play the narrated story · {mmss(TOTAL)}
            </button>
          )}
        </div>

        <div className="sv-subline" aria-live="polite">{scene.narration[cue]}</div>

        <div className="sv-controls">
          <button className="sv-ctl" onClick={() => (playing ? pause() : play())} aria-label={playing ? "Pause" : "Play"}>
            {playing ? (
              <svg viewBox="0 0 24 24" width="18" height="18"><rect x="5" y="4" width="5" height="16" rx="1" fill="currentColor" /><rect x="14" y="4" width="5" height="16" rx="1" fill="currentColor" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 4l14 8-14 8z" fill="currentColor" /></svg>
            )}
          </button>
          <button className="sv-ctl" onClick={() => seek(STARTS[Math.max(0, idx - (local < 0.1 ? 1 : 0))])} aria-label="Previous chapter">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor" /></svg>
          </button>
          <button className="sv-ctl" onClick={() => seek(STARTS[Math.min(SCENES.length - 1, idx + 1)])} aria-label="Next chapter">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor" /></svg>
          </button>
          <span className="sv-time">{mmss(t)} / {mmss(TOTAL)}</span>
          <div className="sv-scrub">
            <div className="sv-scrub-track">
              <div className="sv-scrub-fill" style={{ width: (t / TOTAL) * 100 + "%" }} />
              {STARTS.slice(1).map((s) => (
                <span key={s} className="sv-tick" style={{ left: (s / TOTAL) * 100 + "%" }} />
              ))}
            </div>
            <input type="range" min="0" max={TOTAL} step="50" value={t} onChange={(e) => seek(Number(e.target.value))} aria-label="Seek" />
          </div>
          {canSpeak && (
            <button className={"sv-ctl" + (voiceOn ? " is-on" : "")} onClick={toggleVoice} aria-label={voiceOn ? "Mute narration" : "Turn narration on"} title={voiceOn ? "Narration on" : "Narration off"}>
              {voiceOn ? (
                <svg viewBox="0 0 24 24" width="17" height="17"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" width="17" height="17"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              )}
            </button>
          )}
          <button className="sv-ctl sv-speed" onClick={() => setSpeed(speed === 1 ? 1.25 : speed === 1.25 ? 1.5 : speed === 1.5 ? 0.75 : 1)} aria-label="Playback speed">
            {speed}x
          </button>
          <button className="sv-ctl" onClick={fullscreen} aria-label="Full screen">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 9V4h5v2H6v3zM20 9V4h-5v2h3v3zM4 15v5h5v-2H6v-3zM20 15v5h-5v-2h3v-3z" fill="currentColor" /></svg>
          </button>
        </div>
      </div>

      <div className="sv-chapters">
        {SCENES.map((s, i) => (
          <button key={i} className={"sv-chapter" + (i === idx ? " is-active" : "") + (i < idx ? " is-done" : "")} onClick={() => seek(STARTS[i])}>
            <span className="sv-chapter-time">{mmss(STARTS[i])}</span>
            <span>{s.chapter}</span>
          </button>
        ))}
      </div>

      <details className="sv-transcript">
        <summary>Full transcript</summary>
        {SCENES.map((s, i) => (
          <p key={i}>
            <button className="sv-tr-time" onClick={() => seek(STARTS[i])}>{mmss(STARTS[i])}</button> <b>{s.chapter}.</b> {s.narration.join(" ")}
          </p>
        ))}
      </details>
    </div>
  );
}
