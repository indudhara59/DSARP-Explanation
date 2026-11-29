"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RUN } from "../data/tikaRun";

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const fmt = (n, d = 0) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const short = (p) => (p === "org.apache.tika" ? "tika" : p.replace("org.apache.tika.", ""));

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
const LEFT_MOST = new Set(MOST.left_on_cycle);
const OUT_MOST = ORDER.filter((p) => !LEFT_MOST.has(p));
const SUMMARY = Object.fromEntries(RUN.summary.map((s) => [s.name, s]));

function edgePath(a, b, shift = { x: 0, y: 0 }, shiftB = { x: 0, y: 0 }) {
  const A = { x: POS[a].x + shift.x, y: POS[a].y + shift.y };
  const B = { x: POS[b].x + shiftB.x, y: POS[b].y + shiftB.y };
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

// ---------- the graph layer ----------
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

  return (
    <g opacity={g.dim ?? 1}>
      <circle cx={CX} cy={CY} r={R + 46} className="sv-ring" opacity={ease(g.group || 0)} />
      {g.group > 0 && (
        <text x={CX} y={CY - R - 58} textAnchor="middle" className="sv-ring-label" opacity={ease(g.group)}>
          group C-pac-c78d01d3 · rank 1 of 209
        </text>
      )}

      {RUN.edges.map((e, k) => {
        const ia = ORDER.indexOf(e.from);
        const ib = ORDER.indexOf(e.to);
        const vis = Math.min(visible(ia), visible(ib));
        const drawn = clamp((g.edges ?? 1) * RUN.edges.length - k);
        if (vis <= 0 || drawn <= 0) return null;
        const key = e.from + ">" + e.to;
        const isCut = CUT.has(key);
        const isQuick = QUICK.has(key);
        let cls = "sv-edge";
        let op = 0.38;
        if (g.cut && isCut) {
          cls = "sv-edge sv-cut";
          op = 0.35 + 0.65 * g.cut;
        }
        if (g.quick && isQuick) {
          cls = "sv-edge sv-quick";
          op = 1;
        }
        if ((outOf(e.from) > 0 || outOf(e.to) > 0) && !(g.cut && isCut)) op *= 1 - 0.8 * Math.max(outOf(e.from), outOf(e.to));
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
          <line x1={POS["org.apache.tika.parser.external"].x} y1={POS["org.apache.tika.parser.external"].y} x2={CX + 40} y2={CY - 30} className="sv-edge sv-cut" />
          <circle cx={CX + 40} cy={CY - 30} r={16 + 6 * Math.sin(g.extra * 12)} className="sv-node-new" />
          <text x={CX + 40} y={CY - 2} textAnchor="middle" className="sv-label sv-label-bad">
            new package parser.external2
          </text>
        </g>
      )}

      {ORDER.map((id, i) => {
        const v = visible(i);
        if (v <= 0) return null;
        const o = offset(id);
        const p = POS[id];
        const isOut = outOf(id) > 0.5;
        const r = nodeR(id) * (g.merge && id === TRANSLATE ? 1 - 0.7 * inOut(g.merge) : 1) * (0.4 + 0.6 * ease(v));
        const pulse = g.pulse && !isOut ? 1 + 0.08 * Math.sin(g.pulse * 30) : 1;
        const lx = p.x + Math.cos(p.a) * (nodeR(id) + 16) + o.x;
        const ly = p.y + Math.sin(p.a) * (nodeR(id) + 16) + o.y;
        const anchor = Math.cos(p.a) > 0.3 ? "start" : Math.cos(p.a) < -0.3 ? "end" : "middle";
        const highlight = g.focus && g.focus.includes(id);
        return (
          <g key={id} opacity={ease(v) * (g.merge && id === TRANSLATE ? 1 - 0.6 * g.merge : 1)}>
            <circle
              cx={p.x + o.x}
              cy={p.y + o.y}
              r={r * pulse}
              className={"sv-node" + (isOut ? " is-out" : "") + (highlight ? " is-focus" : "") + (g.pulse && !isOut ? " is-hot" : "")}
            />
            <text x={lx} y={ly + 4} textAnchor={anchor} className={"sv-label" + (isOut ? " is-out" : "")}>
              {short(id)}
            </text>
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
        return <circle key={k} cx={x} cy={y} r="5" className="sv-dot" />;
      })}
    </g>
  );
}

// ---------- panel helpers ----------
const Count = ({ to, p, a = 0, b = 0.5, d = 0 }) => <>{fmt(to * ease(seg(p, a, b)), d)}</>;
const Item = ({ p, at, children, bad, good }) => (
  <li className={"sv-item" + (bad ? " is-bad" : "") + (good ? " is-good" : "")} style={{ opacity: ease(seg(p, at, at + 0.08)), transform: `translateX(${(1 - ease(seg(p, at, at + 0.08))) * 18}px)` }}>
    {children}
  </li>
);
function Panel({ kicker, title, children }) {
  return (
    <div className="sv-panel">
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
      <span className={"sv-bar-fill" + (tone ? " is-" + tone : "")} style={{ width: (Math.abs(v) / max) * 100 * ease(seg(p, a, a + 0.25)) + "%" }} />
    </span>
    <span className="sv-bar-val">{text ?? v}</span>
  </div>
);

// ---------- scenes ----------
const SCENES = [
  {
    chapter: "Intro",
    dur: 7000,
    render: (p) => ({
      g: { show: ease(seg(p, 0.2, 0.9)), edges: ease(seg(p, 0.3, 1)), dim: 0.35 },
      center: (
        <div className="sv-titlecard" style={{ opacity: ease(seg(p, 0, 0.2)) * (1 - seg(p, 0.85, 1)) }}>
          <div className="sv-kicker">A real run of DSARP</div>
          <h2>One large smell, from detection to verified plan</h2>
          <p>Apache Tika at commit 697d7c0 · the biggest package cycle in tika-core</p>
        </div>
      ),
      caption: "Every number in this video comes from running DSARP on Apache Tika.",
    }),
  },
  {
    chapter: "0 · Detect",
    dur: 11000,
    render: (p) => ({
      g: { show: ease(seg(p, 0.35, 0.85)), edges: 0 },
      panel: (
        <Panel kicker="Stage 0 · Detect" title="Two detectors, hundreds of smells">
          <div className="sv-stats">
            <Stat label="smells from Arcan"><Count to={278} p={p} /></Stat>
            <Stat label="smells from Designite"><Count to={287} p={p} /></Stat>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.3}>Arcan: 261 cycles (143 between packages, 118 between classes), 13 hubs, 3 unstable, 1 god component</Item>
            <Item p={p} at={0.45}>Its largest cycle: <b>16 packages</b>, 127 dependencies, severity 7.22, shape: circle</Item>
            <Item p={p} at={0.6}>Designite: 81 cycles, 77 feature concentrations, 65 scattered functionalities, 40 unstable, 21 god components</Item>
          </ul>
        </Panel>
      ),
      caption: "Arcan's biggest cycle runs through 16 packages of tika-core. The packages appear one by one.",
    }),
  },
  {
    chapter: "1 · Ingest",
    dur: 9000,
    render: (p) => ({
      g: { edges: 0 },
      panel: (
        <Panel kicker="Stage 1 · Normalize" title="One table for both tools">
          <div className="sv-stats">
            <Stat label="smells merged"><Count to={565} p={p} /></Stat>
            <Stat label="confirmed by both tools" tone="good"><Count to={46} p={p} a={0.2} b={0.6} /></Stat>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.3}>342 packages and 2,600 classes in the component table</Item>
            <Item p={p} at={0.45}>Paths made repository-relative; commit checked</Item>
            <Item p={p} at={0.6} bad>Warning: Designite also analysed build output (37 classes counted twice)</Item>
          </ul>
        </Panel>
      ),
      caption: "Arcan and Designite are merged into one smell table. Nothing is dropped yet.",
    }),
  },
  {
    chapter: "2 · Model",
    dur: 11000,
    render: (p) => ({
      g: { edges: ease(seg(p, 0.15, 0.95)) },
      panel: (
        <Panel kicker="Stage 2 · Program model" title="DSARP reads the code itself">
          <div className="sv-stats sv-stats-3">
            <Stat label="types"><Count to={2244} p={p} /></Stat>
            <Stat label="members"><Count to={22468} p={p} /></Stat>
            <Stat label="dependencies"><Count to={90970} p={p} /></Stat>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.3}>1,782 Java files, 265 packages, 105 Maven modules; javac-accurate in 14.2 s</Item>
            <Item p={p} at={0.42}>608 commits of history, 517 co-change pairs, 67 wiring references</Item>
            <Item p={p} at={0.54} good>Arcan's classes found: 99.9%</Item>
            <Item p={p} at={0.66} bad>Designite's classes found: 80%: it analysed another version of Tika</Item>
          </ul>
        </Panel>
      ),
      caption: "The real dependencies between the cycle's packages are drawn in: 91 of them.",
    }),
  },
  {
    chapter: "3 · Triage",
    dur: 12000,
    render: (p) => ({
      g: { group: seg(p, 0.35, 0.6), pulse: p > 0.6 ? p : 0 },
      panel: (
        <Panel kicker="Stage 3 · Triage" title="119 cycles become one group">
          <div className="sv-merge">
            {Array.from({ length: 24 }).map((_, k) => {
              const t = ease(seg(p, 0.05 + k * 0.008, 0.4 + k * 0.008));
              return <span key={k} className="sv-chip" style={{ transform: `translate(${(1 - t) * ((k % 6) - 2.5) * 34}px, ${(1 - t) * (Math.floor(k / 6) - 1.5) * 22}px) scale(${1 - 0.6 * t})`, opacity: 1 - 0.85 * t }} />;
            })}
            <span className="sv-group-badge" style={{ opacity: ease(seg(p, 0.35, 0.5)) }}>1 group</span>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.2}>101 Arcan cycles + 18 Designite cycles share one strongly connected component</Item>
            <Item p={p} at={0.4}><b>17 packages</b>, 296 classes, 91 package dependencies (497 between classes)</Item>
            <Item p={p} at={0.55}>Priority 2.332 · rank 1 of 209 groups · confirmed by both tools</Item>
            <Item p={p} at={0.7}>Overall: 512 smells kept, 52 dropped with a reason, 1 report only</Item>
          </ul>
        </Panel>
      ),
      caption: "Cycles that share a component must be solved together, so triage turns 119 reported cycles into one group.",
    }),
  },
  {
    chapter: "3 · Quick fixes",
    dur: 9000,
    render: (p) => ({
      g: { group: 1, quick: seg(p, 0.1, 0.3) },
      panel: (
        <Panel kicker="Stage 3 · Triage" title="Three cheap fixes found">
          <ul className="sv-list">
            <Item p={p} at={0.15}>io → parser exists only through an unused import (TikaInputStream)</Item>
            <Item p={p} at={0.32}>mime → tika exists only through deprecated MimeTypes#getMimeType(File)</Item>
            <Item p={p} at={0.49}>parser → parser.multiple exists only through deprecated ParserDecorator#withFallbacks</Item>
            <Item p={p} at={0.66}>Scope: the 17 packages plus 169 neighbouring packages</Item>
          </ul>
        </Panel>
      ),
      caption: "The orange dependencies could disappear without moving any class.",
    }),
  },
  {
    chapter: "4 · Learn",
    dur: 9000,
    render: (p) => ({
      g: { group: 1, dim: 0.55 },
      panel: (
        <Panel kicker="Stage 4 · Learned affinity" title="Where does a class belong?">
          <div className="sv-stats">
            <Stat label="class moves in Tika's history"><Count to={350} p={p} /></Stat>
            <Stat label="training examples"><Count to={970} p={p} /></Stat>
          </div>
          <div className="sv-bars">
            <Bar label="learned, top-1" v={0.745} max={1} p={p} a={0.3} tone="good" />
            <Bar label="fixed weights" v={0.684} max={1} p={p} a={0.38} />
            <Bar label="on moves: learned" v={0.636} max={1} p={p} a={0.46} tone="good" />
            <Bar label="on moves: fixed" v={0.545} max={1} p={p} a={0.54} />
          </div>
        </Panel>
      ),
      caption: "A model learned from Tika's own history predicts a class's package better than fixed weights.",
    }),
  },
  {
    chapter: "Measure",
    dur: 9000,
    render: (p) => ({
      g: { group: 1, cut: seg(p, 0.1, 0.45) },
      panel: (
        <Panel kicker="How big is the problem?" title="22 dependencies must go">
          <div className="sv-stats">
            <Stat label="packages on the cycle" tone="bad">17</Stat>
            <Stat label="dependencies to cut" tone="bad"><Count to={22} p={p} a={0.1} b={0.45} /></Stat>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.5}>Packages ordered as far as possible; the red arrows point backwards</Item>
            <Item p={p} at={0.65}>Every red arrow has to disappear before no cycle is left</Item>
          </ul>
        </Panel>
      ),
      caption: "The red arrows are the 22 dependencies that keep the cycle alive (approximate minimum feedback arc set).",
    }),
  },
  {
    chapter: "5a · Most removed",
    dur: 14000,
    render: (p) => {
      const dots = MOST.moves.filter((m) => m.from && POS[m.from]).slice(0, 18).map((m, k) => ({ from: m.from, to: m.to, t: seg(p, 0.08 + k * 0.012, 0.22 + k * 0.012) }));
      const out = Object.fromEntries(OUT_MOST.map((id) => [id, seg(p, 0.35, 0.5) * (1 - seg(p, 0.92, 1))]));
      return {
        g: { group: 1, cut: 0.5, dots, out, extra: seg(p, 0.55, 0.65) * (1 - seg(p, 0.92, 1)), pulse: p > 0.62 && p < 0.92 ? p : 0 },
        panel: (
          <Panel kicker="Stage 5a · Constraint solver" title="Plan 'most removed': 31 moves">
            <div className="sv-stats">
              <Stat label="packages left on the cycle"><Count to={12} p={p} a={0.35} b={0.5} /></Stat>
              <Stat label="dependencies left to cut"><Count to={9} p={p} a={0.35} b={0.5} /></Stat>
            </div>
            <ul className="sv-list">
              <Item p={p} at={0.1}>HiGHS solves the model over 1,288 classes in seconds; 8 plans in total</Item>
              <Item p={p} at={0.4} good>5 packages leave the cycle; benefit 0.53</Item>
              <Item p={p} at={0.58} bad>But it creates a new package and new smells elsewhere (3.3 in the score)</Item>
              <Item p={p} at={0.74} bad>Score −0.52: not recommended</Item>
            </ul>
          </Panel>
        ),
        caption: "Moving 31 classes halves the cycle, but the simulation on the whole repository shows new smells.",
      };
    },
  },
  {
    chapter: "5a · Budgets",
    dur: 10000,
    render: (p) => ({
      g: { group: 1, dim: 0.5 },
      panel: (
        <Panel kicker="Stage 5a · Trade-off plans" title="Cheaper plans, smaller effect">
          <div className="sv-cards">
            {[
              ["budget_50", "17 moves", "14 packages left", "score −0.90", "bad", 0.08],
              ["budget_25", "10 operations", "14 left, new unstable dependency", "score 0.036", "", 0.3],
              ["merge translate → tika", "3 moves", "16 left, no new smell", "score 0.054", "good", 0.52],
              ["merge multiple → parser", "3 moves", "16 left", "score 0.047", "", 0.62],
              ["merge writefilter → metadata", "4 moves", "blocked by the checks", "score 0.034", "bad", 0.72],
            ].map(([n, a, b, c, tone, at]) => (
              <div key={n} className={"sv-card" + (tone ? " is-" + tone : "")} style={{ opacity: ease(seg(p, at, at + 0.1)), transform: `translateY(${(1 - ease(seg(p, at, at + 0.1))) * 14}px)` }}>
                <b>{n}</b>
                <span>{a} · {b}</span>
                <em>{c}</em>
              </div>
            ))}
          </div>
        </Panel>
      ),
      caption: "Budget plans and small package merges trade effect for safety.",
    }),
  },
  {
    chapter: "5b · Search",
    dur: 6000,
    render: (p) => ({
      g: { group: 1, dim: 0.5 },
      panel: (
        <Panel kicker="Stage 5b · Tree search" title="Not needed this time">
          <ul className="sv-list">
            <Item p={p} at={0.1}>Search starts only if no plan is recommendable, the best plan creates new smells, or the solver gap is above 0.1</Item>
            <Item p={p} at={0.35} good>The best plan has no new smells and gap 0</Item>
            <Item p={p} at={0.55}>So Monte Carlo tree search and the language model stay off</Item>
          </ul>
        </Panel>
      ),
      caption: "The solver's plans were good enough, so the tree search was skipped.",
    }),
  },
  {
    chapter: "6 · Rank",
    dur: 10000,
    render: (p) => {
      const rows = [
        ["merge translate → tika", 0.0537, "good"],
        ["merge multiple → parser", 0.0468, ""],
        ["budget_25", 0.036, ""],
        ["merge writefilter (blocked)", 0.0336, ""],
        ["most_removed", -0.5211, "bad"],
        ["alternative", -0.5218, "bad"],
        ["budget_50", -0.9025, "bad"],
      ];
      return {
        g: { group: 1, dim: 0.45 },
        panel: (
          <Panel kicker="Stage 6 · Simulate, check, rank" title="Scores decide">
            <ol className="sv-rank">
              {rows.map(([n, v, tone], k) => (
                <li
                  key={n}
                  className={(k === 0 ? "is-win " : "") + (v < 0 ? "is-neg" : "")}
                  style={{ opacity: ease(seg(p, 0.06 + k * 0.06, 0.14 + k * 0.06)), transform: `translateX(${(1 - ease(seg(p, 0.06 + k * 0.06, 0.14 + k * 0.06))) * 20}px)` }}
                >
                  <span className="sv-rank-n">{k + 1}</span>
                  <span className="sv-rank-name">{n}</span>
                  <span className="sv-rank-score">{v > 0 ? "+" : ""}{v.toFixed(3)}</span>
                </li>
              ))}
            </ol>
            <ul className="sv-list">
              <Item p={p} at={0.62} good>Recommended: merge translate → tika (benefit 0.053, no new smells)</Item>
              <Item p={p} at={0.74}>Checks: 3 warnings, 0 blocked; 3 compatibility stubs keep the API intact</Item>
              <Item p={p} at={0.84} bad>DSARP's own confidence: low (0.188)</Item>
            </ul>
          </Panel>
        ),
        caption: "Every plan is simulated on the whole repository, checked and scored; the best safe plan wins.",
      };
    },
  },
  {
    chapter: "7 · Explain",
    dur: 13000,
    render: (p) => {
      const dots = [0, 1, 2].map((k) => ({ from: TRANSLATE, to: TIKA, t: seg(p, 0.1 + k * 0.08, 0.3 + k * 0.08) }));
      return {
        g: { group: 1, dots, merge: seg(p, 0.4, 0.6), focus: [TIKA, TRANSLATE] },
        panel: (
          <Panel kicker="Stage 7 · Explain" title="What, why and how">
            <ul className="sv-list">
              <Item p={p} at={0.08}><b>Move</b> Translator, DefaultTranslator, EmptyTranslator from language.translate to org.apache.tika</Item>
              <Item p={p} at={0.25}><b>Why:</b> the two packages depend on each other; merging takes one package off the cycle</Item>
              <Item p={p} at={0.42}><b>How:</b> change 3 package lines, move 3 files, update the imports and wiring (16 files, including 2 tests)</Item>
              <Item p={p} at={0.58} bad><b>Note:</b> the classes fit their new package less well (affinity 0.04 vs 0.23)</Item>
              <Item p={p} at={0.72}><b>Effect:</b> 17 → 16 packages on the cycle</Item>
            </ul>
          </Panel>
        ),
        caption: "The report tells the developer exactly which classes move, from where to where, and what to edit.",
      };
    },
  },
  {
    chapter: "8 · Verify",
    dur: 14000,
    render: (p) => {
      const checks = [
        ["Clean worktree at commit 697d7c0", ""],
        ["Rewrite: 16 files changed, +25 −25 lines", ""],
        ["javac: 3 of 3 operations compile, 0 new errors", "good"],
        ["Smell re-detected on the compiled code: 16 packages, as predicted", "good"],
        ["Patch and compatibility patch apply to a clean checkout", "good"],
        ["Wiring updated: tika-config.xml, annotation processor", "good"],
        ["Reflection gate passed; API breaks 0 (with 3 stubs)", "good"],
        ["Maven build and tests: not run in this demo", "bad"],
      ];
      return {
        g: { group: 1, merge: 1, focus: [TIKA], dim: 0.6 },
        panel: (
          <Panel kicker="Stage 8 · Verify on the real code" title="The plan meets the compiler">
            <ul className="sv-checks">
              {checks.map(([c, tone], k) => (
                <li key={c} className={tone ? "is-" + tone : ""} style={{ opacity: ease(seg(p, 0.05 + k * 0.09, 0.12 + k * 0.09)) }}>
                  {c}
                </li>
              ))}
            </ul>
          </Panel>
        ),
        caption: "Applied to Tika itself, the plan compiles, and the measured result matches the simulation.",
      };
    },
  },
  {
    chapter: "9 · Outcome",
    dur: 11000,
    render: (p) => ({
      g: { group: 1, merge: 1, cut: seg(p, 0.3, 0.5), dim: 0.85 },
      panel: (
        <Panel kicker="Stage 9 · Report" title="Reduced, not removed">
          <div className="sv-stats">
            <Stat label="packages on the cycle" tone="good">17 → 16</Stat>
            <Stat label="dependencies still to cut" tone="bad">22</Stat>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.25}>Status: reduced · level 1 here (compiler only); the project's build and tests decide 4a</Item>
            <Item p={p} at={0.42}>Moves alone cannot break the core of Tika without new smells</Item>
            <Item p={p} at={0.58}>The remaining red arrows need a design change: next, dsarp advise and the full build on Noctua 2</Item>
          </ul>
        </Panel>
      ),
      caption: "DSARP shrinks the cycle safely and says honestly what is left for a design change.",
    }),
  },
  {
    chapter: "End",
    dur: 6000,
    render: (p) => ({
      g: { group: 1, merge: 1, dim: 0.3 },
      center: (
        <div className="sv-titlecard" style={{ opacity: ease(seg(p, 0, 0.25)) }}>
          <div className="sv-kicker">The end</div>
          <h2>Detect · Normalize · Model · Triage · Learn · Plan · Rank · Explain · Verify</h2>
          <p>119 reported cycles → 1 group → 8 plans → 1 verified recommendation</p>
        </div>
      ),
      caption: "Run it on your own repository: dsarp checkout, ingest, model, triage, learn, plan, verify.",
    }),
  },
];

const STARTS = SCENES.reduce((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + SCENES[i - 1].dur], []);
const TOTAL = STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].dur;
const mmss = (ms) => {
  const s = Math.floor(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

export default function StoryPlayer() {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [started, setStarted] = useState(false);
  const last = useRef(0);
  const frame = useRef(0);
  const box = useRef(null);

  useEffect(() => {
    if (!playing) return undefined;
    last.current = performance.now();
    const tick = (now) => {
      const dt = (now - last.current) * speed;
      last.current = now;
      setT((v) => {
        const n = v + dt;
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

  const play = useCallback(() => {
    setStarted(true);
    setT((v) => (v >= TOTAL ? 0 : v));
    setPlaying(true);
  }, []);

  const seek = useCallback((ms) => {
    setStarted(true);
    setT(clamp(ms, 0, TOTAL));
  }, []);

  let idx = 0;
  for (let i = 0; i < SCENES.length; i++) if (t >= STARTS[i]) idx = i;
  const scene = SCENES[idx];
  const local = clamp((t - STARTS[idx]) / scene.dur);
  const out = useMemo(() => scene.render(local), [scene, local]);
  const fade = Math.min(ease(seg(local, 0, 0.06)), 1 - seg(local, 0.96, 1) * 0.6);

  useEffect(() => {
    const onKey = (e) => {
      if (!box.current) return;
      const r = box.current.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      if (e.key === " ") {
        e.preventDefault();
        playing ? setPlaying(false) : play();
      } else if (e.key === "ArrowRight") seek(t + 5000);
      else if (e.key === "ArrowLeft") seek(t - 5000);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing, play, seek, t]);

  const fullscreen = () => {
    const el = box.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen && document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
  };

  return (
    <div className="sv-wrap">
      <div className="sv-player" ref={box}>
        <div className="sv-screen" onClick={() => (playing ? setPlaying(false) : play())}>
          <svg viewBox={`0 0 ${W} ${H}`} className="sv-svg" role="img" aria-label="Animated walkthrough of one smell">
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
          <div className="sv-caption" key={idx}>
            <span>{out.caption}</span>
          </div>
          <div className="sv-chapter-tag">{scene.chapter}</div>
          {!started && (
            <button className="sv-bigplay" onClick={(e) => { e.stopPropagation(); play(); }} aria-label="Play">
              <span />
              Play the story · {mmss(TOTAL)}
            </button>
          )}
        </div>

        <div className="sv-controls">
          <button className="sv-ctl" onClick={() => (playing ? setPlaying(false) : play())} aria-label={playing ? "Pause" : "Play"}>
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
          <button className="sv-ctl sv-speed" onClick={() => setSpeed(speed === 1 ? 1.5 : speed === 1.5 ? 2 : speed === 2 ? 0.75 : 1)} aria-label="Playback speed">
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
    </div>
  );
}
