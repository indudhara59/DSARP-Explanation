"use client";

import VideoPlayer from "./VideoPlayer";

// ================= helpers =================
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const appear = (p, at) => ({ opacity: ease(seg(p, at, at + 0.07)), transform: `translateX(${(1 - ease(seg(p, at, at + 0.07))) * 16}px)` });

// ================= the "metro map" of stages =================
const PHASES = [
  { name: "Find", color: "#64d2ff" },
  { name: "Understand", color: "#0a84ff" },
  { name: "Plan", color: "#bf5af2" },
  { name: "Explain and prove", color: "#30d158" },
];
const STATIONS = [
  { id: "0", name: "Detect", phase: 0, x: 130, y: 190 },
  { id: "1", name: "Normalize", phase: 0, x: 290, y: 190 },
  { id: "2", name: "Model", phase: 1, x: 450, y: 190 },
  { id: "3", name: "Triage", phase: 1, x: 610, y: 190 },
  { id: "4", name: "Learn", phase: 1, x: 610, y: 370 },
  { id: "5a", name: "Plan", phase: 2, x: 450, y: 370 },
  { id: "5b", name: "Search", phase: 2, x: 290, y: 370 },
  { id: "6", name: "Simulate & rank", phase: 2, x: 130, y: 370 },
  { id: "7", name: "Explain", phase: 3, x: 130, y: 550 },
  { id: "8", name: "Verify", phase: 3, x: 290, y: 550 },
  { id: "9", name: "Report", phase: 3, x: 450, y: 550 },
];
const START = { x: 130, y: 98, label: "Your repository + commit" };
const END = { x: 610, y: 550, label: "Plan, patch, grade" };
const POINTS = [START, ...STATIONS, END];
const CX = 370;
const CY = 335;

function pointOn(i, t) {
  const a = POINTS[i];
  const b = POINTS[Math.min(POINTS.length - 1, i + 1)];
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

function Metro({ g }) {
  const cur = g.cur ?? -1; // index into STATIONS
  const reveal = g.reveal ?? 1;
  const vis = (k) => clamp(reveal * (POINTS.length + 1) - k);
  let cam = { fx: CX, fy: CY, s: 1 };
  if (g.cam) cam = g.cam;
  const tx = CX - cam.s * cam.fx;
  const ty = CY - cam.s * cam.fy;

  // packet travelling from the previous station to the current one
  let packet = null;
  if (g.packet != null && cur >= 0 && g.packet < 1) {
    const t = inOut(g.packet);
    packet = pointOn(cur, t); // segment cur (POINTS index) -> cur + 1 (station cur)
  }

  return (
    <g opacity={g.dim ?? 1} transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${cam.s.toFixed(3)})`}>
      {/* track */}
      {POINTS.slice(0, -1).map((a, k) => {
        const b = POINTS[k + 1];
        const done = k <= cur;
        const v = Math.min(vis(k), vis(k + 1));
        if (v <= 0) return null;
        const col = k === 0 ? PHASES[0].color : PHASES[(STATIONS[Math.min(k, STATIONS.length - 1)] || STATIONS[0]).phase].color;
        return (
          <line
            key={k}
            x1={a.x}
            y1={a.y}
            x2={lerp(a.x, b.x, ease(v))}
            y2={lerp(a.y, b.y, ease(v))}
            className={"pv-track" + (done ? " is-done" : "")}
            style={done ? { stroke: col } : undefined}
          />
        );
      })}

      {/* start and end */}
      <g opacity={ease(vis(0))}>
        <rect x={START.x - 110} y={START.y - 20} width="220" height="40" rx="20" className="pv-pill" />
        <text x={START.x} y={START.y + 5} textAnchor="middle" className="pv-pill-text">
          {START.label}
        </text>
      </g>
      <g opacity={ease(vis(POINTS.length - 1))}>
        <rect x={END.x - 90} y={END.y - 20} width="180" height="40" rx="20" className={"pv-pill" + (cur >= STATIONS.length ? " is-end" : "")} />
        <text x={END.x} y={END.y + 5} textAnchor="middle" className="pv-pill-text">
          {END.label}
        </text>
      </g>

      {/* stations */}
      {STATIONS.map((s, i) => {
        const v = vis(i + 1);
        if (v <= 0) return null;
        const state = i < cur ? "done" : i === cur ? "now" : "next";
        const col = PHASES[s.phase].color;
        const pulse = state === "now" ? 1 + 0.06 * Math.sin((g.t || 0) * 0.006) : 1;
        const hl = g.phase != null && g.phase === s.phase;
        return (
          <g key={s.id} opacity={ease(v) * (g.phase != null && !hl ? 0.35 : 1)} transform={`translate(${s.x} ${s.y}) scale(${(0.5 + 0.5 * ease(v)) * pulse})`}>
            {state === "now" && <circle r="44" className="pv-halo" style={{ stroke: col }} />}
            <circle r="30" className={"pv-st is-" + state} style={state !== "next" || hl ? { stroke: col, fill: state === "next" ? "#1c1c1e" : col } : undefined} />
            <text y="6" textAnchor="middle" className={"pv-st-num is-" + state + (hl && state === "next" ? " is-hl" : "")}>
              {s.id}
            </text>
            <text y="56" textAnchor="middle" className={"pv-st-name is-" + state}>
              {s.name}
            </text>
          </g>
        );
      })}

      {/* phase labels */}
      {g.phases > 0 &&
        [
          [290, 132, 0],
          [530, 132, 1],
          [370, 308, 2],
          [290, 488, 3],
        ].map(([x, y, ph]) => (
          <text key={ph} x={x} y={y} textAnchor="middle" className="pv-phase" style={{ fill: PHASES[ph].color, opacity: ease(seg(g.phases, ph * 0.2, ph * 0.2 + 0.25)) }}>
            {ph + 1}. {PHASES[ph].name}
          </text>
        ))}

      {packet && (
        <g transform={`translate(${packet.x - 11} ${packet.y - 14})`}>
          <rect width="22" height="28" rx="4" className="pv-packet" />
          <line x1="5" y1="9" x2="17" y2="9" className="pv-packet-line" />
          <line x1="5" y1="14" x2="17" y2="14" className="pv-packet-line" />
          <line x1="5" y1="19" x2="13" y2="19" className="pv-packet-line" />
        </g>
      )}
    </g>
  );
}

// a small "city" picture for the analogy scene: four neighbourhoods tied in a loop
function City({ p }) {
  const nodes = [
    { x: 370, y: 190, n: "parser" },
    { x: 560, y: 360, n: "utils" },
    { x: 370, y: 530, n: "config" },
    { x: 180, y: 360, n: "metadata" },
  ];
  const loop = ease(seg(p, 0.35, 0.6));
  return (
    <g>
      {nodes.map((a, k) => {
        const b = nodes[(k + 1) % nodes.length];
        const t = ease(seg(p, 0.35 + k * 0.06, 0.5 + k * 0.06));
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const ux = dx / d;
        const uy = dy / d;
        const sx = a.x + ux * 62;
        const sy = a.y + uy * 62;
        const ex = b.x - ux * 70;
        const ey = b.y - uy * 70;
        return <line key={k} x1={sx} y1={sy} x2={lerp(sx, ex, t)} y2={lerp(sy, ey, t)} className="pv-city-road" markerEnd={t > 0.95 ? "url(#sv-arrow)" : undefined} />;
      })}
      {nodes.map((a, k) => {
        const v = ease(seg(p, 0.05 + k * 0.06, 0.2 + k * 0.06));
        return (
          <g key={a.n} opacity={v} transform={`translate(${a.x} ${a.y}) scale(${0.6 + 0.4 * v})`}>
            <circle r="56" className={"pv-city" + (loop > 0.9 ? " is-bad" : "")} />
            {[-18, 0, 18].map((hx) => (
              <rect key={hx} x={hx - 7} y={-12} width="14" height="16" rx="2" className="pv-house" />
            ))}
            <text y="30" textAnchor="middle" className="pv-city-name">
              {a.n}
            </text>
          </g>
        );
      })}
      <text x="370" y="368" textAnchor="middle" className="pv-loop" opacity={ease(seg(p, 0.6, 0.7))}>
        a loop
      </text>
    </g>
  );
}

// "what exists vs what is missing" picture
function Gap({ p }) {
  const box = (x, y, w, label, sub, at, tone) => (
    <g opacity={ease(seg(p, at, at + 0.08))} transform={`translate(0 ${(1 - ease(seg(p, at, at + 0.08))) * 12})`}>
      <rect x={x - w / 2} y={y - 38} width={w} height="76" rx="16" className={"pv-box" + (tone ? " is-" + tone : "")} />
      <text x={x} y={y - 4} textAnchor="middle" className="pv-box-title">
        {label}
      </text>
      <text x={x} y={y + 20} textAnchor="middle" className="pv-box-sub">
        {sub}
      </text>
    </g>
  );
  const arrow = (x1, x2, y, at) => <line x1={x1} y1={y} x2={lerp(x1, x2, ease(seg(p, at, at + 0.06)))} y2={y} className="pv-arrow" markerEnd="url(#sv-arrow)" />;
  return (
    <g>
      {box(140, 230, 210, "Arcan, Designite", "detector tools", 0.05)}
      {arrow(248, 298, 230, 0.12)}
      {box(400, 230, 190, "List of smells", "what is wrong", 0.15)}
      {arrow(498, 548, 230, 0.22)}
      {box(640, 230, 170, "?", "how to fix it?", 0.25, "bad")}
      {box(140, 470, 210, "List of smells", "from both tools", 0.5)}
      {arrow(248, 298, 470, 0.56)}
      {box(400, 470, 190, "DSARP", "plans and checks", 0.58, "accent")}
      {arrow(498, 548, 470, 0.66)}
      {box(640, 470, 170, "Fix", "steps + proof", 0.68, "good")}
    </g>
  );
}

// ================= panel pieces =================
const Item = ({ p, at, children, tone }) => (
  <li className={"sv-item" + (tone ? " is-" + tone : "")} style={appear(p, at)}>
    {children}
  </li>
);
function Panel({ kicker, title, children, phase }) {
  return (
    <div className="sv-panel">
      {kicker && (
        <div className="sv-kicker" style={phase != null ? { color: PHASES[phase].color } : undefined}>
          {kicker}
        </div>
      )}
      {title && <h3 className="sv-title">{title}</h3>}
      {children}
    </div>
  );
}
const Like = ({ p, at = 0.1, children }) => (
  <div className="pv-like" style={appear(p, at)}>
    <span>Like</span>
    {children}
  </div>
);
const IO = ({ p, at = 0.3, input, output }) => (
  <div className="pv-io" style={appear(p, at)}>
    <div>
      <b>Goes in</b>
      <span>{input}</span>
    </div>
    <div>
      <b>Comes out</b>
      <span>{output}</span>
    </div>
  </div>
);

// camera that glides from the previous station to the current one
const camFor = (i, p, s = 1.03) => {
  const a = POINTS[i]; // previous point (POINTS is shifted by START)
  const b = STATIONS[i];
  const t = inOut(seg(p, 0, 0.22));
  const k = 0.1; // gentle pan: the whole map stays in view
  return { fx: CX + (lerp(a.x, b.x, t) - CX) * k, fy: CY + (lerp(a.y, b.y, t) - CY) * k, s };
};
const stationScene = (i, extra) => (p, ms) => ({
  g: { cur: i, packet: seg(p, 0.02, 0.2), cam: camFor(i, p), t: ms },
  ...extra(p),
});

// ================= scenes (plain words) =================
const SCENES = [
  {
    chapter: "Intro",
    narration: [
      "Big software projects slowly get messy on the inside.",
      "DSARP is a tool that finds this mess, and tells developers exactly how to clean it up, step by step.",
      "In this video we walk through how it works, in simple words.",
    ],
    render: (p, ms) => ({
      g: { reveal: ease(seg(p, 0.2, 0.9)), dim: 0.3, t: ms },
      center: (
        <div className="sv-titlecard" style={{ opacity: ease(seg(p, 0, 0.12)) * (1 - seg(p, 0.93, 1)) }}>
          <div className="sv-kicker">DSARP in simple words</div>
          <h2>From "your code has a problem" to "here is the fix, and it works"</h2>
          <p>Detect, understand, plan, explain and prove: architecture refactoring for Java projects</p>
        </div>
      ),
    }),
  },
  {
    chapter: "The problem",
    narration: [
      "Think of a software project as a city.",
      "Packages are neighbourhoods, and classes are the houses in them.",
      "When the roads between neighbourhoods turn into a tangle, the city becomes hard to change.",
      "These tangles are called architecture smells.",
      "The most common one is a cycle: neighbourhoods that all depend on each other, in a loop.",
    ],
    render: (p) => ({
      visual: <City p={p} />,
      panel: (
        <Panel kicker="The problem" title="Architecture smells">
          <ul className="sv-list">
            <Item p={p} at={0.05}><b>Package</b> = a neighbourhood · <b>class</b> = a house · <b>dependency</b> = a road</Item>
            <Item p={p} at={0.5} tone="bad"><b>Cycle:</b> packages depend on each other in a loop</Item>
            <Item p={p} at={0.62}><b>Hub:</b> one part that far too many others depend on</Item>
            <Item p={p} at={0.7}><b>Unstable dependency:</b> a stable part relies on one that changes a lot</Item>
            <Item p={p} at={0.78}><b>God component:</b> one part that does far too much</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "What is missing",
    narration: [
      "Tools like Arcan and Designite are good at finding these smells.",
      "But they stop there. They do not say which class to move, where to move it, or whether the change is safe.",
      "DSARP fills that gap. It takes their reports, makes a concrete plan, and then tests the plan on the real code.",
    ],
    render: (p) => ({
      visual: <Gap p={p} />,
      panel: (
        <Panel kicker="The gap" title="Finding is not fixing">
          <ul className="sv-list">
            <Item p={p} at={0.05}>Detectors list what is wrong</Item>
            <Item p={p} at={0.25} tone="bad">But not what to change, where to, or whether it is safe</Item>
            <Item p={p} at={0.55} tone="good">DSARP turns the list into steps: move class A from package X to package Y</Item>
            <Item p={p} at={0.7} tone="good">And it checks the steps on the real code before you do them</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "The journey",
    narration: [
      "The pipeline has ten stages, numbered zero to nine. Stage five has two parts, A and B.",
      "They form four phases.",
      "First, find the smells. Second, understand the code. Third, plan the fix. And fourth, explain the fix and prove that it works.",
      "Let's follow one smell report through every stage.",
    ],
    render: (p, ms) => ({
      g: { reveal: ease(seg(p, 0.02, 0.35)), phases: seg(p, 0.35, 0.8), t: ms },
      panel: (
        <Panel kicker="The pipeline" title="Ten stages, four phases">
          <ul className="sv-list">
            {PHASES.map((ph, k) => (
              <Item key={ph.name} p={p} at={0.4 + k * 0.1}>
                <b style={{ color: ph.color }}>{k + 1}. {ph.name}</b>{" "}
                {["stages 0 and 1", "stages 2, 3 and 4", "stages 5a, 5b and 6", "stages 7, 8 and 9"][k]}
              </Item>
            ))}
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "0 · Detect",
    narration: [
      "Stage zero: checkout and detect.",
      "You give DSARP a repository and a commit. A commit is one exact version of the code.",
      "DSARP downloads exactly that version, and collects the smell reports of Arcan and Designite for it.",
      "It is like two inspectors walking through the same building, on the same day.",
    ],
    render: stationScene(0, (p) => ({
      panel: (
        <Panel kicker="Stage 0 · Phase 1: Find" title="Checkout and detect" phase={0}>
          <Like p={p} at={0.62}>two inspectors checking the same building on the same day</Like>
          <IO p={p} at={0.3} input="repository address and commit" output="the code at that commit + the two tools' reports" />
          <ul className="sv-list">
            <Item p={p} at={0.45}>Commands: dsarp checkout, dsarp detect (or bring your own reports)</Item>
          </ul>
        </Panel>
      ),
    })),
  },
  {
    chapter: "1 · Normalize",
    narration: [
      "Stage one: normalize.",
      "The two tools write their reports in different formats, like two doctors writing in different languages.",
      "Stage one translates both into one common table.",
      "It marks the smells that both tools found, and labels test code and generated code.",
      "Nothing is thrown away yet.",
    ],
    render: stationScene(1, (p) => ({
      panel: (
        <Panel kicker="Stage 1 · Phase 1: Find" title="One common language" phase={0}>
          <Like p={p} at={0.15}>translating two doctors' notes into one patient chart</Like>
          <IO p={p} at={0.4} input="Arcan and Designite files (CSV)" output="smells.csv: one table of all smells" />
          <ul className="sv-list">
            <Item p={p} at={0.6}>Same smell found by both tools? Marked as confirmed</Item>
            <Item p={p} at={0.7}>Test and generated code are labelled</Item>
            <Item p={p} at={0.85} tone="good">Nothing dropped here</Item>
          </ul>
        </Panel>
      ),
    })),
  },
  {
    chapter: "2 · Model",
    narration: [
      "Stage two: the program model. This is DSARP's own map of the code.",
      "Instead of trusting the tools blindly, it reads every Java file with the Java compiler.",
      "It writes down every class, method and field, and who uses whom.",
      "It also reads the build modules, the configuration files that mention classes by name, and the git history, to see which files usually change together.",
    ],
    render: stationScene(2, (p) => ({
      panel: (
        <Panel kicker="Stage 2 · Phase 2: Understand" title="DSARP draws its own map" phase={1}>
          <Like p={p} at={0.1}>a detailed city map, with every house and every road</Like>
          <IO p={p} at={0.25} input="the source code and its git history" output="model/: classes, methods, dependencies, modules, history" />
          <ul className="sv-list">
            <Item p={p} at={0.45}>Every dependency, as the Java compiler sees it</Item>
            <Item p={p} at={0.6}>Build modules and configuration files that name classes</Item>
            <Item p={p} at={0.72}>Which files change together (co-change)</Item>
          </ul>
        </Panel>
      ),
    })),
  },
  {
    chapter: "3 · Triage",
    narration: [
      "Stage three: triage, like in a hospital emergency room.",
      "Each smell is checked against the map. If it does not really exist in this version, or only exists in test code, it is dropped, and the reason is written down.",
      "Smells that overlap, for example many small loops through the same packages, are grouped, because they must be fixed together.",
      "Then the groups are ranked: severe, central and often-changed problems come first.",
      "Triage also spots quick fixes, such as an unused import that alone creates a dependency.",
    ],
    render: stationScene(3, (p) => ({
      panel: (
        <Panel kicker="Stage 3 · Phase 2: Understand" title="Triage: what to fix first" phase={1}>
          <Like p={p} at={0.05}>an emergency room deciding who is seen first</Like>
          <ul className="sv-list">
            <Item p={p} at={0.18}><b>Check:</b> keep real smells, drop false ones, always with a reason</Item>
            <Item p={p} at={0.45}><b>Group:</b> overlapping smells are solved together</Item>
            <Item p={p} at={0.62}><b>Rank:</b> severity × importance × how often it changes</Item>
            <Item p={p} at={0.78} tone="good"><b>Quick fixes:</b> unused imports, deprecated code</Item>
          </ul>
          <IO p={p} at={0.86} input="smells + the map" output="ranked groups of smells" />
        </Panel>
      ),
    })),
  },
  {
    chapter: "4 · Learn",
    narration: [
      "Stage four answers a simple question: where does a class belong?",
      "DSARP learns this from the project's own history.",
      "When developers moved classes in the past, where did they move them?",
      "From those examples, it learns how much each clue matters: which classes a class talks to, which files change with it, and how similar the names are.",
    ],
    render: stationScene(4, (p) => ({
      panel: (
        <Panel kicker="Stage 4 · Phase 2: Understand" title="Where does a class belong?" phase={1}>
          <Like p={p} at={0.1}>a new colleague learning where things go by watching the team</Like>
          <ul className="sv-list">
            <Item p={p} at={0.3}>Finds past class moves in the git history</Item>
            <Item p={p} at={0.5}>Clues: who it talks to, what changes with it, name similarity, package size</Item>
            <Item p={p} at={0.7} tone="good">Learns a weight for each clue: the "affinity" of a class to a package</Item>
          </ul>
          <IO p={p} at={0.82} input="git history + the map" output="affinity model (learn/affinity.json)" />
        </Panel>
      ),
    })),
  },
  {
    chapter: "5a · Plan",
    narration: [
      "Stage five A is the planner. It is like solving a puzzle.",
      "Put every class into a package so that the loop disappears, while changing as little as possible.",
      "A mathematical solver checks the combinations for us.",
      "Besides moving classes, it can merge a tiny package into another, extract an interface, or delete dead code.",
      "It makes several plans: one that removes the most, cheaper ones with a budget, and simple merges.",
    ],
    render: stationScene(5, (p) => ({
      panel: (
        <Panel kicker="Stage 5a · Phase 3: Plan" title="Solving the puzzle" phase={2}>
          <Like p={p} at={0.05}>a puzzle: remove the loop, move as little as possible</Like>
          <div className="pv-ops" style={appear(p, 0.5)}>
            {["move class", "merge package", "extract interface", "delete dead code", "remove unused import"].map((o) => (
              <span key={o}>{o}</span>
            ))}
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.3}>Rule 1: the smell must go away</Item>
            <Item p={p} at={0.38}>Rule 2: the change must stay small</Item>
            <Item p={p} at={0.75}>Several plans: most removed, budgets, merges</Item>
          </ul>
        </Panel>
      ),
    })),
  },
  {
    chapter: "5b, 5c · More planners",
    narration: [
      "Sometimes the solver's plan is not good enough, for example when it creates a new smell somewhere else.",
      "Then stage five B starts a tree search, the same idea that game-playing programs use. It tries sequences of steps, keeps the promising ones, and can repair a plan.",
      "Stage five C adds more planners. The Pareto planner puts every proposed step in one pool, lets a solver choose sets of them, and turns every set that creates a new smell into a new rule, until the plans are clean.",
      "The cycle breaker plans against each cycle the detectors reported, one by one. Community detection, beam search and neighbourhood search add more ideas.",
      "They all only propose steps. The same simulation decides.",
    ],
    render: stationScene(6, (p) => ({
      panel: (
        <Panel kicker="Stages 5b and 5c · Phase 3: Plan" title="More planners, one judge" phase={2}>
          <Like p={p} at={0.1}>several architects sketching, one engineer testing every sketch</Like>
          <ul className="sv-list">
            <Item p={p} at={0.2}>Tree search: tries steps ahead, can repair a plan</Item>
            <Item p={p} at={0.38}>Pareto planner: solver picks steps, failing sets become rules</Item>
            <Item p={p} at={0.6}>Cycle breaker: the detectors' cycles, one by one</Item>
            <Item p={p} at={0.75}>Community detection, beam search, LNS</Item>
            <Item p={p} at={0.88} tone="good">Only the simulation decides</Item>
          </ul>
        </Panel>
      ),
    })),
  },
  {
    chapter: "6 · Simulate & rank",
    narration: [
      "Stage six is the dress rehearsal.",
      "Each plan is applied to a copy of the whole program in memory, without touching any files.",
      "DSARP checks the Java rules: will private things still be visible, and will other code still find the moved classes?",
      "Then it looks for smells again, to see what really improved, and whether new problems appeared.",
      "Each plan gets a score: the benefit, minus the cost of the change, minus a penalty for new smells.",
      "The recommended plan is the acceptable one that removes the most of the detectors' smells completely, and then has the best score. It comes with a confidence level.",
    ],
    render: stationScene(7, (p) => ({
      panel: (
        <Panel kicker="Stage 6 · Phase 3: Plan" title="The dress rehearsal" phase={2}>
          <Like p={p} at={0.05}>a rehearsal before the real show</Like>
          <ul className="sv-list">
            <Item p={p} at={0.15}>Apply each plan in memory, to the whole program</Item>
            <Item p={p} at={0.3}>Check Java rules: visibility, references, public API</Item>
            <Item p={p} at={0.5}>Detect smells again: what improved, what is new?</Item>
          </ul>
          <div className="pv-score" style={appear(p, 0.68)}>
            <span className="good">benefit</span>
            <em>−</em>
            <span>cost of change</span>
            <em>−</em>
            <span className="bad">new smells</span>
            <em>=</em>
            <span className="accent">score</span>
          </div>
        </Panel>
      ),
    })),
  },
  {
    chapter: "7 · Explain",
    narration: [
      "Stage seven turns the plan into instructions that a developer can follow.",
      "For every step it says what to do, for example: move class A from package X to package Y.",
      "Why: with evidence, such as how many of its dependencies point to package Y.",
      "And how: which imports and files must change. It also warns about risks.",
    ],
    render: stationScene(8, (p) => ({
      panel: (
        <Panel kicker="Stage 7 · Phase 4: Explain and prove" title="What, why and how" phase={3}>
          <div className="pv-step" style={appear(p, 0.2)}>
            <b>Step 1 · Move class</b>
            <span>
              <code>DefaultTranslator</code>: from <code>tika.language.translate</code> to <code>org.apache.tika</code>
            </span>
          </div>
          <ul className="sv-list">
            <Item p={p} at={0.42}><b>Why:</b> evidence from dependencies, history and names</Item>
            <Item p={p} at={0.6}><b>How:</b> the files, imports and configuration to change</Item>
            <Item p={p} at={0.78} tone="bad"><b>Warnings:</b> for example, a low fit to the new package</Item>
          </ul>
          <IO p={p} at={0.86} input="the recommended plan" output="plans/report.md, operations.csv" />
        </Panel>
      ),
    })),
  },
  {
    chapter: "8 · Verify",
    narration: [
      "Stage eight proves it on the real code.",
      "DSARP applies the plan to a clean copy, compiles it, runs the project's own build and tests, and detects the smells again.",
      "Steps that break the build are dropped automatically, and so is a step that creates a new smell.",
      "Every smell the detectors reported is checked again, one by one: removed, smaller, or still there. And tests that also fail on the unchanged code are not blamed on the change.",
      "The result gets a grade, from zero up to four c. Four c means it built, the tests passed, and even the original tools no longer report the smell.",
      "You also get a patch file that you can apply to your code.",
    ],
    render: stationScene(9, (p) => {
      const grades = [
        ["0", "no plan"],
        ["1", "does not build, or not built"],
        ["2", "built, but tests fail or did not run"],
        ["3", "tested, but not accepted"],
        ["4a", "accepted: smell reduced"],
        ["4b", "accepted: smell removed"],
        ["4c", "removed, confirmed by the original tools"],
      ];
      return {
        panel: (
          <Panel kicker="Stage 8 · Phase 4: Explain and prove" title="Proof on the real code" phase={3}>
            <ul className="sv-list">
              <Item p={p} at={0.08}>Clean copy → apply → compile → build and test → detect again</Item>
              <Item p={p} at={0.3}>Broken steps, and a step that makes a new smell, are dropped</Item>
            </ul>
            <ol className="pv-grades">
              {grades.map(([g, d], k) => (
                <li key={g} className={k >= 4 ? "is-good" : ""} style={appear(p, 0.42 + k * 0.05)}>
                  <b>{g}</b>
                  <span>{d}</span>
                </li>
              ))}
            </ol>
          </Panel>
        ),
      };
    }),
  },
  {
    chapter: "9 · Report",
    narration: [
      "Stage nine collects everything.",
      "Developers get one readable report.",
      "For the thesis, DSARP compares its plans with simpler methods, and with what developers really did later.",
      "It measures statistics across many repositories, and stores lessons, so that the next run avoids steps that failed before.",
    ],
    render: (p, ms) => ({
      g: { cur: p > 0.5 ? 11 : 10, packet: p > 0.5 ? seg(p, 0.52, 0.7) : seg(p, 0.02, 0.2), cam: camLerpTo(camFor(10, p), { fx: CX, fy: CY, s: 1 }, inOut(seg(p, 0.5, 0.75))), t: ms },
      panel: (
        <Panel kicker="Stage 9 · Phase 4: Explain and prove" title="Report, evaluate, learn" phase={3}>
          <ul className="sv-list">
            <Item p={p} at={0.1}>One report for developers (report.html)</Item>
            <Item p={p} at={0.25}>Compared with simpler methods and with real developer changes</Item>
            <Item p={p} at={0.5}>Statistics across many repositories</Item>
            <Item p={p} at={0.7} tone="good">Lessons stored: failed steps are avoided next time</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "A real example",
    narration: [
      "Here is a real example.",
      "In Apache Tika, the biggest smell is a loop between seventeen core packages.",
      "DSARP's recommended plan merges a small package of three classes into the main package.",
      "The code still compiles, and the loop shrinks from seventeen packages to sixteen.",
      "DSARP also says honestly that breaking the loop completely needs a design change, not just moving classes.",
    ],
    render: (p, ms) => ({
      g: { cur: 11, dim: 0.35, t: ms },
      panel: (
        <Panel kicker="Example · Apache Tika" title="17 packages in a loop → 16">
          <ul className="sv-list">
            <Item p={p} at={0.1}>Biggest smell: a cycle between 17 core packages</Item>
            <Item p={p} at={0.3} tone="good">Plan: move Translator, DefaultTranslator and EmptyTranslator into org.apache.tika</Item>
            <Item p={p} at={0.55} tone="good">Compiles · 16 files changed · loop now 16 packages</Item>
            <Item p={p} at={0.75} tone="bad">Removing it completely needs a design change</Item>
            <Item p={p} at={0.88}>Watch the full run on the "Watch a smell" page</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "Use it yourself",
    narration: [
      "You can run DSARP on your own Java project.",
      "Pick any repository and any commit, and run the stages one after another: checkout, ingest, model, triage, learn, plan, explain and verify.",
      "Every stage writes its results to files, so you can stop, look, and continue.",
    ],
    render: (p, ms) => ({
      g: { reveal: 1, dim: 0.35, t: ms },
      panel: (
        <Panel kicker="Try it" title="Your repository, your commit">
          <pre className="sv-code" style={appear(p, 0.15)}>
            {[
              "dsarp checkout   # get the code at the commit",
              "dsarp ingest     # stage 1",
              "dsarp model      # stage 2",
              "dsarp triage     # stage 3",
              "dsarp learn      # stage 4",
              "dsarp plan       # stages 5 and 6",
              "dsarp explain    # stage 7",
              "dsarp verify     # stage 8",
              "dsarp report     # stage 9",
            ].join("\n")}
          </pre>
          <ul className="sv-list">
            <Item p={p} at={0.6}>Results go to results/&lt;repo&gt;/ after every stage</Item>
          </ul>
        </Panel>
      ),
    }),
  },
  {
    chapter: "End",
    narration: ["That is DSARP. It finds the mess, understands the code, plans the cleanup, explains it, and proves that it works."],
    render: (p, ms) => ({
      g: { cur: 11, dim: 0.25, phases: 1, t: ms },
      center: (
        <div className="sv-titlecard" style={{ opacity: ease(seg(p, 0, 0.2)) }}>
          <div className="sv-kicker">In one sentence</div>
          <h2>Find the mess, understand the code, plan the cleanup, explain it, prove it works</h2>
          <p>Detect · Normalize · Model · Triage · Learn · Plan · Search · Rank · Explain · Verify · Report</p>
        </div>
      ),
    }),
  },
];

function camLerpTo(a, b, t) {
  return { fx: lerp(a.fx, b.fx, t), fy: lerp(a.fy, b.fy, t), s: lerp(a.s, b.s, t) };
}

export default function PipelinePlayer() {
  return (
    <VideoPlayer
      scenes={SCENES}
      label="Narrated animation explaining the DSARP pipeline in simple words"
      renderVisual={(out) => out.visual || <Metro g={out.g || {}} />}
    />
  );
}
