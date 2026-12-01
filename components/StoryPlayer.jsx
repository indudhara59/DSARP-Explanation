"use client";

import VideoPlayer from "./VideoPlayer";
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
      "Every number you will see comes from an actual run of DSARP version 0.18.6 on Tika.",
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
      "It would also change 53 public types and members that other projects may use, above the limit of 30. So it is blocked, with a score of minus 0.59.",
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
              <Item p={p} at={0.75} tone="bad">53 public API changes (limit 30) → blocked · score −0.588</Item>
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
      "With half the budget, 17 moves still add new smells. With a quarter, ten operations take three packages off the cycle, but add a new unstable dependency.",
      "Then there are merges of small packages. Merging translate into tika, or multiple into parser, is clean, but takes only one package off the cycle. Merging writefilter into metadata is blocked, because a class there is created through a constructor that is not public.",
      "So far, no plan removes a lot without side effects.",
    ],
    render: (p) => {
      const out = Object.fromEntries(OUT_B25.map((id) => [id, seg(p, 0.25, 0.35) * (1 - seg(p, 0.45, 0.52))]));
      return {
        g: { group: 1, out, dim: 0.7 },
        panel: (
          <Panel kicker="Stage 5a · Trade-off plans" title="Budgets and merges">
            <div className="sv-cards is-tight">
              {[
                ["budget_50", "17 moves · 14 left on the cycle · 4.5 new smells", "−0.951", "bad", 0.1],
                ["budget_25", "10 steps · 14 left · 1 new unstable dependency", "+0.031", "", 0.22],
                ["merge multiple → parser", "3 moves · 16 left · clean", "+0.037", "good", 0.5],
                ["merge translate → tika", "3 moves · 16 left · clean", "+0.028", "good", 0.56],
                ["merge writefilter → metadata", "4 moves · blocked: non-public constructor", "+0.008", "bad", 0.66],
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
      "It only starts when no plan can be recommended, the best plan creates new smells, or the solver is far from optimal.",
      "Here, the best solver plan, the clean merge, is optimal, so the tree search is skipped. But no plan removes the smell cleanly, so the planners of stage five c start.",
    ],
    render: (p) => ({
      g: { group: 1, dim: 0.4 },
      panel: (
        <Panel kicker="Stage 5b · Tree search" title="Skipped, but more planners start">
          <ul className="sv-checks">
            {[
              ["A clean plan exists (merge multiple → parser)", "good"],
              ["Solver gap 0", "good"],
              ["→ tree search and language model stay off", ""],
              ["No plan removes the smell completely and cleanly", "bad"],
              ["→ stage 5c: Pareto planner and cycle breaker", "good"],
            ].map(([c, tone], k) => (
              <li key={c} className={tone ? "is-" + tone : ""} style={appear(p, 0.15 + k * 0.13)}>
                {c}
              </li>
            ))}
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "5c · Pareto planner",
    narration: [
      "Stage five c. First, the Pareto planner.",
      "It puts every step that any planner proposed into one pool: 73 steps, including 30 moves from community detection. Each step is simulated alone. 8 steps create a new smell on their own, and 2 are blocked, so they are left out. The 40 most useful remain.",
      "CP-SAT chooses sets of steps, and the simulation checks each set: 75 simulations in one and a half seconds.",
      "Pareto max: 6 steps, including deleting the deprecated getMimeType, removing the unused import, and moving MetadataWriteFilter into metadata. It takes three packages off the cycle, cleanly, with a score of 0.157.",
    ],
    render: (p) => {
      const PM = RUN.plans.pareto_max;
      const outP = ORDER.filter((x) => !PM.left_on_cycle.includes(x));
      const dots = PM.moves.filter((m) => m.from && POS[m.from] && POS[m.to]).map((m, k) => ({ from: m.from, to: m.to, t: seg(p, 0.7 + k * 0.03, 0.82 + k * 0.03) }));
      const out = Object.fromEntries(outP.map((id) => [id, seg(p, 0.85, 0.93)]));
      return {
        g: { group: 1, dots, out, dim: 0.85 },
        panel: (
          <Panel kicker="Stage 5c · Pareto planner" title="Clean sets from a pool of steps">
            <div className="sv-stats sv-stats-3">
              <Stat label="steps in the pool"><Count to={73} p={p} a={0.15} b={0.3} /></Stat>
              <Stat label="left out alone" tone="bad"><Count to={10} p={p} a={0.3} b={0.4} /></Stat>
              <Stat label="simulations"><Count to={75} p={p} a={0.45} b={0.6} /></Stat>
            </div>
            <div className="sv-cards is-tight">
              {[
                ["pareto_max", "6 steps · 3 packages off · 4 detector cycles removed · clean", "+0.157", "good", 0.7],
                ["pareto_mid", "4 steps · clean", "+0.164", "", 0.76],
                ["pareto_min", "1 step: remove the unused import · clean", "+0.041", "", 0.8],
                ["beam (beam search)", "1 step: delete getMimeType · clean", "+0.142", "", 0.84],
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
    chapter: "5c · Cycle breaker",
    narration: [
      "Then the cycle breaker. Arcan and Designite reported 106 separate cycles inside this group. 13 of them do not appear in the code at this commit, so 93 are real targets.",
      "For every dependency inside those cycles, the breaker builds cuts: 55 of them, 32 clean on their own.",
      "CP-SAT chooses cuts to remove as many detector cycles as possible, then with the least change. 60 simulations and 2 learnt rules later, in about 5 seconds, it has three plans.",
      "Break max, with 9 steps, removes 8 detector cycles completely, and makes 54 smaller, with no new smell. Break mid, with 3 steps, removes 6.",
    ],
    render: (p) => {
      const BM = RUN.plans.break_max;
      const outB = ORDER.filter((x) => !BM.left_on_cycle.includes(x));
      const out = Object.fromEntries(outB.map((id) => [id, seg(p, 0.82, 0.9)]));
      return {
        g: { group: 1, cut: seg(p, 0.15, 0.3), out },
        panel: (
          <Panel kicker="Stage 5c · Cycle breaker" title="The detectors' cycles, one by one">
            <div className="sv-stats sv-stats-3">
              <Stat label="detector cycles"><Count to={106} p={p} a={0.05} b={0.2} /></Stat>
              <Stat label="cuts (32 clean)"><Count to={55} p={p} a={0.3} b={0.42} /></Stat>
              <Stat label="simulations"><Count to={60} p={p} a={0.5} b={0.62} /></Stat>
            </div>
            <div className="sv-cards is-tight">
              {[
                ["break_max", "9 steps · 8 removed · 54 smaller · clean", "+0.106", "good", 0.72],
                ["break_mid", "3 steps · 6 removed · 52 smaller · clean", "+0.129", "", 0.8],
                ["break_min", "1 step · 1 removed", "+0.014", "", 0.86],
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
    chapter: "6 · Choose",
    narration: [
      "Stage six. There are now 14 candidate plans, all simulated on the whole repository and checked against the Java rules.",
      "The winner is the acceptable plan that removes the most detector smells completely, and only then the best score.",
      "Pareto mid has the best score, but removes no detector cycle completely. Most removed and budget 50 also remove 8, but they create new smells. So break max wins, with 8.",
      "Its score: a benefit of 0.20, because 5 of the 22 dependencies to cut are gone, times 0.9. Plus 0.10 for two other smells removed along the way. Minus 0.11 for the size of the change, 0.01 for one member made public, and 0.075 for 12 public API changes. That gives 0.106.",
      "DSARP's confidence is medium, 0.31: the planners partly agree on its steps, with an agreement of 0.67, but no plan like it was verified before.",
    ],
    render: (p) => ({
      g: { group: 1, out: Object.fromEntries(ORDER.filter((x) => !RUN.plans.break_max.left_on_cycle.includes(x)).map((id) => [id, 1])), dim: 0.7 },
      panel: (
        <Panel kicker="Stage 6 · Simulate, check, choose" title="Why break_max wins">
          <Formula
            p={p}
            a={0.55}
            parts={[
              ["benefit: 5/22 cut × 0.9", "0.2045", ""],
              ["2 other smells removed", "0.1000", "+"],
              ["0.30 × cost 0.379", "0.1138", "−"],
              ["made public + 12 API", "0.0850", "−"],
              ["score", "0.1057", "="],
            ]}
          />
          <ul className="sv-list">
            <Item p={p} at={0.18}>Rule: most detector smells removed, then score</Item>
            <Item p={p} at={0.3}>pareto_mid: best score, but 0 detector cycles removed</Item>
            <Item p={p} at={0.4} tone="bad">most_removed, budget_50: 8 removed, but new smells</Item>
            <Item p={p} at={0.85} tone="good">Confidence: medium (0.31) · planner agreement 0.67</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "7 · Explain",
    narration: [
      "Stage seven. The report lists the nine steps, in order.",
      "Move MetadataWriteFilter from writefilter into metadata, and DateUtils from utils into metadata. Move the static method newInstance from ServiceLoaderUtils into ServiceLoader.",
      "Move AbstractMultipleParser and FallbackParser from parser dot multiple into parser. Move Translator, DefaultTranslator and EmptyTranslator into config, because they are the only classes of translate that use config. And remove the unused import of TikaInputStream.",
      "DSARP also warns: Translator has little relation to config, 0.02 against 0.17 for its current package. A developer should look at that step.",
      "Expected result: three packages leave the cycle, translate, metadata and parser dot multiple. 17 becomes 14.",
    ],
    render: (p) => {
      const BM = RUN.plans.break_max;
      const dots = BM.moves.filter((m) => m.from && POS[m.from] && POS[m.to]).map((m, k) => ({ from: m.from, to: m.to, label: m.cls.split(".").pop(), t: seg(p, 0.12 + k * 0.06, 0.3 + k * 0.06) }));
      const outB = ORDER.filter((x) => !BM.left_on_cycle.includes(x));
      const out = Object.fromEntries(outB.map((id) => [id, seg(p, 0.82, 0.92)]));
      return {
        g: { group: 1, dots, out, focus: outB, fade: seg(p, 0.05, 0.15) * (1 - seg(p, 0.92, 1)) },
        panel: (
          <Panel kicker="Stage 7 · Explain · plan break_max" title="Nine steps: what, why, how">
            <ul className="sv-list">
              <Item p={p} at={0.1}>MetadataWriteFilter: writefilter → metadata · DateUtils: utils → metadata</Item>
              <Item p={p} at={0.2}>Static method newInstance: ServiceLoaderUtils → ServiceLoader</Item>
              <Item p={p} at={0.32}>AbstractMultipleParser, FallbackParser: parser.multiple → parser</Item>
              <Item p={p} at={0.42}>Translator, DefaultTranslator, EmptyTranslator: language.translate → config</Item>
              <Item p={p} at={0.52}>Remove unused import TikaInputStream (io → parser)</Item>
              <Item p={p} at={0.64} tone="bad">Warning: Translator fits config weakly (0.02 vs 0.17)</Item>
              <Item p={p} at={0.84} tone="good">Expected: 17 → 14 packages · 22 → 17 to cut · no new smell</Item>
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
      "Here is part of the real patch. The package line of Translator changes to config, and every import of the old names is rewritten, for example in Tika dot java.",
      "The static method newInstance moves into ServiceLoader, and the call becomes a local call.",
      "38 files change in all, including a configuration file and the annotation processor. Seven deprecated stubs keep the old class names working for users.",
    ],
    render: (p) => ({
      g: { group: 1, out: Object.fromEntries(ORDER.filter((x) => !RUN.plans.break_max.left_on_cycle.includes(x)).map((id) => [id, 1])), dim: 0.25 },
      panel: (
        <Panel kicker="Stage 8 · Verify: the real patch" title="38 files, 7 compatibility stubs" wide>
          <Code
            p={p}
            a={0.1}
            step={0.03}
            lines={[
              "# tika-core/…/language/translate/Translator.java → config/Translator.java",
              "-package org.apache.tika.language.translate;",
              "+package org.apache.tika.config;",
              "# tika-core/src/main/java/org/apache/tika/Tika.java",
              "-import org.apache.tika.language.translate.DefaultTranslator;",
              "-import org.apache.tika.language.translate.Translator;",
              "+import org.apache.tika.config.DefaultTranslator;",
              "+import org.apache.tika.config.Translator;",
              "# tika-core/src/main/java/org/apache/tika/config/ServiceLoader.java",
              "-    T instance = ServiceLoaderUtils.newInstance(klass, this);",
              "+    T instance = newInstance(klass, this);",
              "+    public static <T> T newInstance(Class klass, ServiceLoader loader) {",
              "+        Constructor<T> constructor = klass.getDeclaredConstructor(ServiceLoader.class);",
              "# compat.patch: 7 deprecated stubs keep the old names compiling",
            ]}
          />
        </Panel>
      ),
    }),
  },
  {
    chapter: "8 · The checks",
    narration: [
      "Then the compiler decides. All nine steps compile, with zero new errors.",
      "Smells are measured again on the compiled code: 14 packages on the cycle and 17 dependencies to cut, exactly as the simulation predicted, and no new smell.",
      "Every detector smell is checked one by one: of the group's 106 cycles, 8 are removed and 54 are smaller. 13 were not reproduced on the original code.",
      "The patch applies cleanly. But the reflection gate fires: ServiceLoader dot java now contains two reflective lookups, because the moved method creates objects by reflection. A developer must review this.",
      "The full build and tests were switched off here, so the plan is not accepted, and gets level one.",
    ],
    render: (p) => {
      const checks = [
        ["Clean git worktree at commit 697d7c0", ""],
        ["Rewrite: 9 steps, imports and wiring in 38 files", ""],
        ["javac: 9 of 9 steps compile · 0 new errors", "good"],
        ["Measured: 17 → 14 packages, 22 → 17 to cut · as predicted", "good"],
        ["Detector cycles: 8 removed, 54 smaller (of 106)", "good"],
        ["git apply --check: patch and compat patch apply", "good"],
        ["Reflection gate: +2 lookups in ServiceLoader.java", "bad"],
        ["Maven build + tests: switched off → level 1", "bad"],
      ];
      return {
        g: { group: 1, out: Object.fromEntries(ORDER.filter((x) => !RUN.plans.break_max.left_on_cycle.includes(x)).map((id) => [id, 1])), dim: 0.45 },
        panel: (
          <Panel kicker="Stage 8 · Verify on the real code" title="The compiler has the last word">
            <ul className="sv-checks">
              {checks.map(([c, tone], k) => (
                <li key={c} className={tone ? "is-" + tone : ""} style={appear(p, 0.05 + k * 0.1)}>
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
    chapter: "8 · Fallbacks",
    narration: [
      "Because the plan was not accepted, verification tries up to three more plans, in the planner's order.",
      "Break mid compiles and removes 6 detector cycles, but hits the same reflection gate. Pareto max compiles and removes 4, and only misses the build.",
      "Budget 25 compiles, but on the compiled code it creates a new unstable dependency on utils that the simulation did not predict. The new check tried the plan without each step, eight compiler runs, but no single step was the cause, so it stays made worse.",
      "Every try records its own verdict, and everything is stored as a lesson for the next run.",
    ],
    render: (p) => {
      const tries = [
        ["break_max · 9 steps · 8 removed", "reflection gate, build off", "warn"],
        ["break_mid · 3 steps · 6 removed", "reflection gate, build off", "warn"],
        ["pareto_max · 6 steps · 4 removed", "only: build off", "good"],
        ["budget_25 · 9 of 10 steps · 3 removed", "made worse: new unstable dependency (8 runs, no single culprit)", "bad"],
      ];
      return {
        g: { group: 1, dim: 0.4 },
        panel: (
          <Panel kicker="Stage 8 · Fallbacks (up to 3)" title="Every try gets its own verdict">
            <div className="sv-cards is-tight">
              {tries.map(([n, d, tone], k) => (
                <div key={n} className={"sv-card is-" + tone} style={appear(p, 0.1 + k * 0.15)}>
                  <b>{n}</b>
                  <span>{d}</span>
                </div>
              ))}
            </div>
          </Panel>
        ),
      };
    },
  },
  {
    chapter: "9 · Outcome",
    narration: [
      "The outcome. The cycle shrinks from seventeen packages to fourteen, and the dependencies to cut from 22 to 17, with no new smell. The old version could only reach sixteen.",
      "Counted the way the detectors count, 8 of the group's cycles are gone and 54 are smaller. In the whole repository, 11 detector smells are removed.",
      "Fourteen packages still form one knot. Breaking it completely needs a design change in the core of Tika.",
      "Next: review the reflection warning and the Translator move, then run the full Maven build and tests on the cluster.",
    ],
    render: (p) => ({
      g: { group: 1, out: Object.fromEntries(ORDER.filter((x) => !RUN.plans.break_max.left_on_cycle.includes(x)).map((id) => [id, 1])), cut: seg(p, 0.25, 0.45) },
      panel: (
        <Panel kicker="Stage 9 · Report" title="Reduced: 17 → 14, cleanly">
          <div className="sv-stats">
            <Stat label="packages on the cycle" tone="good">17 → 14</Stat>
            <Stat label="dependencies to cut" tone="good">22 → 17</Stat>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.05} tone="good">8 of the group's 106 detector cycles removed</Item>
            <Item p={p} at={0.1}>Status: reduced · level 1 here (compiler only, build off)</Item>
            <Item p={p} at={0.3} tone="good">54 more detector cycles smaller · 11 detector smells removed in the repository</Item>
            <Item p={p} at={0.5} tone="bad">Still a knot of 14 packages: needs a design change</Item>
            <Item p={p} at={0.72}>Next: review the reflection gate and Translator → config, then dsarp verify with the Maven build and tests on Noctua 2</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "End",
    narration: [
      "That is DSARP: detect, normalize, model, triage, learn, plan with many planners, choose, explain, and verify.",
      "You can run every step on your own repository, at any commit.",
    ],
    render: (p) => ({
      g: { group: 1, out: Object.fromEntries(ORDER.filter((x) => !RUN.plans.break_max.left_on_cycle.includes(x)).map((id) => [id, 1])), dim: 0.25 },
      center: (
        <div className="sv-titlecard" style={{ opacity: ease(seg(p, 0, 0.2)) }}>
          <div className="sv-kicker">Summary</div>
          <h2>119 reported cycles → 1 group → 14 plans → 1 recommendation that compiles: 17 → 14 packages</h2>
          <p>dsarp checkout · ingest · model · triage · learn · plan · explain · verify (version 0.18.6)</p>
        </div>
      ),
    }),
  },
];

export default function StoryPlayer() {
  return <VideoPlayer scenes={SCENES} label="Narrated animation of one smell going through DSARP" renderVisual={(out) => <Graph g={out.g || {}} />} />;
}
