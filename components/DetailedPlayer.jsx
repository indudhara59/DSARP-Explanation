"use client";

import VideoPlayer from "./VideoPlayer";
import { Affinity, Bars, Catalog, Chain, DDmin, Layers, Ladder, Loop, Matrix, Morph, Scatter, Tree, ease, seg } from "./diagrams";

const appear = (p, at) => ({ opacity: ease(seg(p, at, at + 0.07)), transform: `translateX(${(1 - ease(seg(p, at, at + 0.07))) * 16}px)` });
const Item = ({ p, at, children, tone }) => (
  <li className={"sv-item" + (tone ? " is-" + tone : "")} style={appear(p, at)}>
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
const List = ({ p, items, a = 0.1, step }) => {
  const st = step ?? Math.min(0.15, 0.7 / items.length);
  return (
    <ul className="sv-list">
      {items.map((it, k) => {
        const [text, tone] = Array.isArray(it) ? it : [it];
        return (
          <Item key={k} p={p} at={a + k * st} tone={tone}>
            {text}
          </Item>
        );
      })}
    </ul>
  );
};
const Like = ({ p, at = 0.1, children }) => (
  <div className="pv-like" style={appear(p, at)}>
    <span>Like</span>
    {children}
  </div>
);
const Formula = ({ p, at = 0.5, children }) => (
  <div className="pv-formula" style={appear(p, at)}>
    {children}
  </div>
);

// one scene = chapter, part, narration, visual(p), panel(p)
const S = (part, chapter, narration, visual, panel) => ({
  chapter: `${part.split(" ")[0]} · ${chapter}`,
  narration,
  render: (p) => ({ visual: visual ? visual(p) : null, panel: panel ? panel(p) : null }),
});
const morphAt = (p, a = 0.45, b = 0.7) => seg(p, a, b);

// ---------- before/after pictures of every smell ----------
const CYCLE = {
  boxes: [
    { id: "A", label: "package A", x: 190, y: 170, w: 230, h: 150 },
    { id: "B", label: "package B", x: 560, y: 170, w: 230, h: 150 },
    { id: "C", label: "package C", x: 375, y: 470, w: 260, h: 150 },
  ],
  dots: [
    { id: "a1", x: 150, y: 190 },
    { id: "a2", x: 230, y: 200 },
    { id: "b1", x: 520, y: 190 },
    { id: "b2", x: 600, y: 200 },
    { id: "c1", x: 440, y: 490, label: "" },
    { id: "x", x: 320, y: 490, label: "class X", tone: "warn", to: { x: 175, y: 225, tone: "good" } },
  ],
  links: [
    { a: "a1", b: "b1", tone: "base" },
    { a: "b2", b: "c1", tone: "base", bend: -0.1 },
    { a: "x", b: "a2", tone: "bad", bend: 0.1 },
    { a: "c1", b: "x", life: "before", bend: 0.15 },
    { a: "c1", b: "b2", life: "after", bend: 0.1 },
  ],
};
// After the move, X sits in A. C now uses B only (illustration of "move the class that closes the loop").
CYCLE.links = [
  { a: "a1", b: "b1", tone: "base" },
  { a: "b2", b: "c1", tone: "base", bend: -0.1 },
  { a: "x", b: "a2", tone: "bad", bend: 0.08 },
];

const UNSTABLE = {
  boxes: [
    { id: "S", label: "S: stable, many users", x: 220, y: 330, w: 270, h: 170, note: "instability 0.2" },
    { id: "U", label: "U: changes a lot", x: 580, y: 330, w: 220, h: 170, note: "instability 0.9" },
  ],
  dots: [
    { id: "u1", x: 130, y: 90 },
    { id: "u2", x: 220, y: 80 },
    { id: "u3", x: 310, y: 90 },
    { id: "s1", x: 150, y: 310, label: "Report" },
    { id: "i", x: 270, y: 370, label: "interface Printer", tone: "good", showAfter: true },
    { id: "v1", x: 580, y: 360, label: "PdfPrinter" },
  ],
  links: [
    { a: "u1", b: "S", tone: "base" },
    { a: "u2", b: "S", tone: "base" },
    { a: "u3", b: "S", tone: "base" },
    { a: "s1", b: "v1", life: "before" },
    { a: "s1", b: "i", life: "after" },
    { a: "v1", b: "i", life: "after", bend: 0.25 },
  ],
};

const HUB = {
  boxes: [
    { id: "H", label: "hub package H", x: 330, y: 330, w: 230, h: 130, to: { w: 150, label: "H" } },
    { id: "H2", label: "new home", x: 600, y: 330, w: 150, h: 130, showAfter: true },
  ],
  dots: [
    ...[0, 1, 2, 3].map((k) => ({ id: "in" + k, x: 120 + k * 140, y: 90 })),
    ...[0, 1, 2, 3].map((k) => ({ id: "out" + k, x: 120 + k * 140, y: 580 })),
    { id: "h1", x: 290, y: 350 },
    { id: "h2", x: 370, y: 350, tone: "warn", to: { x: 600, y: 350, tone: "good" } },
  ],
  links: [
    { a: "in0", b: "h1" },
    { a: "in1", b: "h1" },
    { a: "in2", b: "h2" },
    { a: "in3", b: "h2" },
    { a: "h1", b: "out0" },
    { a: "h1", b: "out1" },
    { a: "h2", b: "out2" },
    { a: "h2", b: "out3" },
  ],
};

const godDots = [];
for (let k = 0; k < 12; k++) {
  const left = k % 2 === 0;
  godDots.push({
    id: "g" + k,
    x: 150 + (k % 6) * 90,
    y: 260 + Math.floor(k / 6) * 110,
    tone: left ? "base" : "purple",
    to: { x: left ? 110 + (Math.floor(k / 2) % 3) * 70 : 450 + (Math.floor(k / 2) % 3) * 70, y: 300 + Math.floor(k / 6) * 90 },
  });
}
const GOD = {
  boxes: [
    { id: "G", label: "one package, 60 classes", x: 375, y: 320, w: 640, h: 330, hideAfter: true },
    { id: "G1", label: "parts.reader (≤ 30)", x: 180, y: 345, w: 280, h: 250, showAfter: true, tone: "base" },
    { id: "G2", label: "parts.writer (≤ 30)", x: 520, y: 345, w: 280, h: 250, showAfter: true, tone: "purple" },
  ],
  dots: godDots,
  links: [
    { a: "g0", b: "g2" },
    { a: "g2", b: "g4" },
    { a: "g6", b: "g8" },
    { a: "g1", b: "g3" },
    { a: "g3", b: "g5" },
    { a: "g7", b: "g9" },
    { a: "g9", b: "g0", tone: "base" },
  ],
};

const FEAT = {
  boxes: [
    { id: "P", label: "P: two unrelated jobs", x: 240, y: 330, w: 380, h: 300, to: { w: 250, x: 180, label: "P" } },
    { id: "Q", label: "Q: related package", x: 590, y: 330, w: 220, h: 300 },
  ],
  dots: [
    { id: "a1", x: 110, y: 290 },
    { id: "a2", x: 180, y: 380 },
    { id: "a3", x: 120, y: 440 },
    { id: "b1", x: 300, y: 290, tone: "purple", to: { x: 540, y: 400 } },
    { id: "b2", x: 360, y: 380, tone: "purple", to: { x: 620, y: 440 } },
    { id: "q1", x: 560, y: 280, tone: "purple" },
    { id: "q2", x: 630, y: 320, tone: "purple" },
  ],
  links: [
    { a: "a1", b: "a2" },
    { a: "a2", b: "a3" },
    { a: "b1", b: "q1", tone: "purple" },
    { a: "b2", b: "q2", tone: "purple" },
    { a: "b1", b: "b2", tone: "purple" },
  ],
};

const SCAT = {
  boxes: [
    { id: "P1", label: "P1", x: 180, y: 180, w: 230, h: 170, tone: "good" },
    { id: "P2", label: "P2", x: 560, y: 180, w: 230, h: 170 },
    { id: "P3", label: "P3", x: 180, y: 470, w: 230, h: 170 },
    { id: "P4", label: "P4", x: 560, y: 470, w: 230, h: 170 },
  ],
  dots: [
    { id: "o1", x: 140, y: 210 },
    { id: "o2", x: 520, y: 210 },
    { id: "o3", x: 140, y: 500 },
    { id: "o4", x: 520, y: 500 },
    { id: "c1", x: 220, y: 210, tone: "new", label: "logging" },
    { id: "c2", nolabel: 1, x: 600, y: 210, tone: "new", to: { x: 160, y: 250 } },
    { id: "c3", nolabel: 1, x: 220, y: 500, tone: "new", to: { x: 282, y: 250 } },
    { id: "c4", nolabel: 1, x: 600, y: 500, tone: "new", to: { x: 220, y: 160 } },
  ],
  links: [],
};

const CLASSLEVEL = {
  boxes: [
    { id: "A", label: "class Order", x: 210, y: 330, w: 280, h: 260 },
    { id: "B", label: "class Customer", x: 560, y: 330, w: 260, h: 260 },
  ],
  dots: [
    { id: "o1", x: 160, y: 330, label: "id" },
    { id: "m", x: 270, y: 400, label: "discount()", tone: "warn", to: { x: 520, y: 420, tone: "good" } },
    { id: "f1", x: 530, y: 320, label: "level" },
    { id: "f2", x: 610, y: 320, label: "since" },
  ],
  links: [
    { a: "m", b: "f1" },
    { a: "m", b: "f2" },
  ],
};

const HOLDER = {
  boxes: [
    { id: "C", label: "class Client", x: 190, y: 250, w: 240, h: 170 },
    { id: "O", label: "class Owner", x: 560, y: 250, w: 240, h: 170 },
    { id: "H", label: "new OwnerConstants", x: 560, y: 520, w: 260, h: 130, showAfter: true, tone: "good" },
  ],
  dots: [
    { id: "c1", x: 190, y: 270, label: "parse()" },
    { id: "o1", x: 520, y: 270, label: "run()" },
    { id: "k", x: 620, y: 290, label: "MAX_SIZE", tone: "warn", to: { x: 560, y: 535, tone: "good" } },
  ],
  links: [
    { a: "c1", b: "k", life: "before", bend: -0.15 },
    { a: "o1", b: "c1", tone: "base", bend: -0.15 },
    { a: "c1", b: "k", life: "after" },
    { a: "o1", b: "k", life: "after" },
  ],
};

const MERGE2 = {
  boxes: [
    { id: "A", label: "package A", x: 200, y: 330, w: 260, h: 220 },
    { id: "B", label: "package B", x: 560, y: 330, w: 230, h: 220 },
  ],
  dots: [
    { id: "a1", x: 160, y: 340 },
    { id: "a2", x: 240, y: 390 },
    { id: "b1", x: 530, y: 330, label: "old import", tone: "warn", hideAfter: true },
    { id: "b2", x: 600, y: 400, label: "deprecated method", tone: "warn", hideAfter: true },
    { id: "b3", x: 560, y: 290 },
  ],
  links: [
    { a: "a1", b: "b1", life: "before" },
    { a: "b2", b: "a2", life: "before" },
    { a: "a2", b: "b3", tone: "base", bend: 0.1 },
  ],
};

const MATCH = {
  boxes: [
    { id: "AR", label: "Arcan report", x: 190, y: 200, w: 260, h: 200, hideAfter: true },
    { id: "DE", label: "Designite report", x: 560, y: 200, w: 260, h: 200, hideAfter: true },
    { id: "ONE", label: "smells.csv: one table", x: 375, y: 470, w: 520, h: 170, showAfter: true, tone: "good" },
  ],
  dots: [
    { id: "a1", x: 130, y: 200, to: { x: 210, y: 480 }, tone: "cyan" },
    { id: "a2", x: 190, y: 250, to: { x: 290, y: 480 }, tone: "cyan" },
    { id: "a3", x: 250, y: 200, to: { x: 370, y: 480 }, tone: "good", label: "" },
    { id: "d1", x: 510, y: 200, to: { x: 372, y: 486 }, tone: "good" },
    { id: "d2", x: 610, y: 250, to: { x: 450, y: 480 }, tone: "purple" },
    { id: "d3", x: 560, y: 160, to: { x: 530, y: 480 }, tone: "purple" },
  ],
  links: [],
};

const GROUP = {
  boxes: [{ id: "G", label: "one group: solved together", x: 375, y: 340, w: 600, h: 440, showAfter: true, tone: "good" }],
  dots: [
    { id: "p1", x: 200, y: 260, label: "p1" },
    { id: "p2", x: 340, y: 200, label: "p2" },
    { id: "p3", x: 330, y: 360, label: "p3" },
    { id: "p4", x: 500, y: 250, label: "p4" },
    { id: "p5", x: 560, y: 420, label: "p5" },
    { id: "p6", x: 240, y: 470, label: "p6" },
  ],
  links: [
    { a: "p1", b: "p2", tone: "bad" },
    { a: "p2", b: "p3", tone: "bad" },
    { a: "p3", b: "p1", tone: "bad" },
    { a: "p2", b: "p4", tone: "warn" },
    { a: "p4", b: "p5", tone: "warn" },
    { a: "p5", b: "p3", tone: "warn" },
    { a: "p3", b: "p6", tone: "purple" },
    { a: "p6", b: "p1", tone: "purple" },
  ],
};

// ---------- the scenes ----------
const SCENES = [
  // ===== Part 1: the big picture =====
  {
    chapter: "Intro",
    narration: [
      "This is the detailed version of how DSARP works.",
      "We will look at every kind of smell it handles, the algorithms inside each stage, how it builds the steps to fix a particular smell, and how it chooses the best plan.",
      "Everything is explained in simple words, with small pictures.",
    ],
    render: (p) => ({
      center: (
        <div className="sv-titlecard" style={{ opacity: ease(seg(p, 0, 0.1)) * (1 - seg(p, 0.94, 1)) }}>
          <div className="sv-kicker">DSARP, the detailed version</div>
          <h2>Every smell, every algorithm, and how the best fix is chosen</h2>
          <p>11 parts · simple words · about 30 minutes · updated for DSARP 0.18.6</p>
        </div>
      ),
    }),
  },
  S(
    "1 Big picture",
    "Smells DSARP knows",
    [
      "An architecture smell is a structure that makes a project hard to change.",
      "DSARP handles eight kinds.",
      "A cycle: packages or classes that depend on each other in a loop.",
      "A hub: one part that very many others use, and that itself uses very many others.",
      "An unstable dependency: a stable part that relies on a part that changes a lot.",
      "A god component: one package that is simply too big.",
      "Feature concentration: one package doing several unrelated jobs.",
      "Scattered functionality: one job spread over many packages.",
      "And dense structure, a measure of the whole system, which DSARP only reports.",
    ],
    (p) => (
      <Catalog
        p={p}
        start={0.08}
        step={0.09}
        items={[
          { title: "Cyclic dependency", sub: "parts depend on each other in a loop", tone: "bad" },
          { title: "Hub-like dependency", sub: "used by many, uses many", tone: "warn" },
          { title: "Unstable dependency", sub: "stable part relies on a changing one", tone: "purple" },
          { title: "God component", sub: "one package that is too big", tone: "base" },
          { title: "Feature concentration", sub: "one package, several unrelated jobs", tone: "cyan" },
          { title: "Scattered functionality", sub: "one job spread over many packages", tone: "new" },
          { title: "Class-level cycles and hubs", sub: "the same problems between classes", tone: "bad" },
          { title: "Dense structure", sub: "whole-system measure: report only", tone: "muted" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 1 · The big picture" title="Eight kinds of smell">
        <List
          p={p}
          a={0.1}
          items={[
            "Found by Arcan and Designite, at package level and class level",
            "Each kind needs a different fix",
            ["Seven kinds get a plan", "good"],
            "Dense structure is only reported: there is no single place to fix",
          ]}
        />
      </Panel>
    )
  ),
  S(
    "1 Big picture",
    "The ten stages",
    [
      "To fix them, DSARP runs ten stages.",
      "Stages zero to two collect the smells and build a precise map of the code.",
      "Stage three decides which smells to work on. Stage four learns where classes belong.",
      "Stages five and six build plans and pick the best one. Stage seven writes the steps for the developer.",
      "Stage eight proves the plan on the real code, and stage nine evaluates everything.",
    ],
    (p) => (
      <Chain
        p={p}
        a={0.05}
        b={0.95}
        items={[
          { badge: "0", t: "Detect", s: "get the code at one commit and the detectors' reports" },
          { badge: "1", t: "Normalize", s: "both reports in one table" },
          { badge: "2", t: "Program model", s: "DSARP's own map of the code" },
          { badge: "3", t: "Triage", s: "keep, group, rank, quick fixes" },
          { badge: "4", t: "Learned affinity", s: "where does a class belong?" },
          { badge: "5", t: "Plans (solver, search, more planners)", s: "which steps remove the smell?" },
          { badge: "6", t: "Simulate and rank", s: "test plans in memory, pick the best" },
          { badge: "7-9", t: "Explain · Verify · Evaluate", s: "steps, proof on real code, evidence" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 1 · The big picture" title="Ten stages, one goal">
        <List p={p} a={0.15} items={["Every stage writes files, so you can stop, look and continue", "Each stage only trusts what it can check", ["The output: steps that are proven to compile, build and pass tests", "good"]]} />
      </Panel>
    )
  ),

  // ===== Part 2: understanding =====
  S(
    "2 Understand",
    "Detect and normalize",
    [
      "Stage zero downloads the exact commit and collects the reports of Arcan and Designite.",
      "Stage one translates both reports into one table, called smells dot c s v.",
      "Two reports describe the same smell when they have the same type and level, and the same central element for hubs, unstable dependencies and god components, or the same set of members for the other kinds.",
      "Such a smell is marked as confirmed by both tools. Nothing is thrown away at this point.",
    ],
    (p) => <Morph spec={MATCH} show={seg(p, 0.05, 0.4)} m={morphAt(p, 0.4, 0.7)} />,
    (p) => (
      <Panel kicker="Part 2 · Stages 0 and 1" title="Two reports become one table">
        <List
          p={p}
          a={0.1}
          items={[
            "Checkout: work/<repo> at the exact commit",
            "Paths made relative, test and generated code labelled",
            "Same smell = same type + level + same central element (hub, unstable, god) or same members (others)",
            ["Green dot: found by both tools, gets a small priority boost later", "good"],
          ]}
        />
      </Panel>
    )
  ),
  S(
    "2 Understand",
    "The program model",
    [
      "Stage two builds DSARP's own map of the code, because the detectors may have looked at another version, and their graphs are not exact enough to plan with.",
      "The Java compiler reads every file. DSARP writes down every class, method and field, and every use of one by another: calls, field types, parameters, inheritance, imports.",
      "It also reads the build modules, configuration files that name classes as text, which classes are public API, and the git history, to see which files change together.",
    ],
    (p) => (
      <Catalog
        p={p}
        start={0.1}
        step={0.07}
        items={[
          { title: "Files and types", sub: "every class, interface, enum", tone: "base" },
          { title: "Members", sub: "methods and fields, with visibility", tone: "base" },
          { title: "Dependencies", sub: "call, field, parameter, extends, import ...", tone: "base" },
          { title: "Build modules", sub: "Maven or Gradle, who may use whom", tone: "purple" },
          { title: "Wiring", sub: "XML, service files naming classes", tone: "purple" },
          { title: "Public API", sub: "classes other projects may use", tone: "warn" },
          { title: "Co-change", sub: "files that change in the same commits", tone: "cyan" },
          { title: "Coverage check", sub: "how many detector classes are found", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 2 · Stage 2" title="A precise map of the code">
        <Like p={p} at={0.05}>a city map with every house and every road</Like>
        <List p={p} a={0.3} items={["Read with the JDK compiler, as javac sees it", "Kept for every plan later: what moves, what breaks", ["Warns if a detector analysed a different version", "bad"]]} />
      </Panel>
    )
  ),

  // ===== Part 3: triage =====
  S(
    "3 Triage",
    "Keep or drop",
    [
      "Stage three is triage. Every smell goes down a ladder of questions, in a fixed order.",
      "Is it a system-wide measure? Then it is only reported.",
      "Does it point to anything in the analysed code? Is any of it production code, not just tests or generated code?",
      "For a cycle, do at least two members really form a loop in production code? Or only through test code?",
      "Scattered functionality needs at least two production components. For hubs, unstable dependencies, god components and feature concentration, the central element must be production code.",
      "A smell that passes is kept. Every dropped smell keeps its reason, so nothing disappears silently.",
    ],
    (p) => (
      <Ladder
        p={p}
        rules={[
          { q: "System-wide measure?", a: "yes: report only (dense structure)" },
          { q: "Found in the analysed code?", a: "no: dropped, other version or external" },
          { q: "Any production code?", a: "no: dropped, test or generated only" },
          { q: "Cycle: a real loop in production?", a: "no: dropped, loop only through tests" },
          { q: "Scattered: at least 2 components?", a: "otherwise dropped" },
          { q: "Central element in production?", a: "for hub, unstable, god, concentration" },
        ]}
        tokens={[
          { at: 0.3, tone: "good", label: "✓", reason: "kept" },
          { at: 0.5, tone: "bad", label: "✗", stop: 2, reason: "test code only" },
          { at: 0.66, tone: "bad", label: "✗", stop: 3, reason: "loop only via tests" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 3 · Stage 3 · Triage" title="Keep, drop or report">
        <Like p={p} at={0.05}>an emergency room checking every patient in the same order</Like>
        <List p={p} a={0.4} items={["Checked against DSARP's own map, not the detector's", ["Kept smells go on to planning", "good"], ["Dropped smells keep their reason", "bad"]]} />
      </Panel>
    )
  ),
  S(
    "3 Triage",
    "Grouping",
    [
      "Some smells cannot be fixed one at a time.",
      "If several cycles run through the same strongly connected component, a set of packages that can all reach each other, breaking one loop alone does not help: the others still hold them together.",
      "So all those cycles become one group, containing every package of that component.",
      "Other smells, like a hub or a god component, are grouped by their central element. Each group gets a stable name, such as C for cycle, H for hub or G for god component.",
    ],
    (p) => <Morph spec={GROUP} show={seg(p, 0.05, 0.4)} m={morphAt(p, 0.5, 0.7)} />,
    (p) => (
      <Panel kicker="Part 3 · Stage 3 · Triage" title="Smells solved together">
        <List
          p={p}
          a={0.15}
          items={[
            "Three loops share packages p1 and p3",
            ["They become one group: every package of the component", "good"],
            "Other smells: grouped by their central element",
            "Group ids: C cycle, H hub, U unstable, G god, F concentration, S scattered",
          ]}
        />
      </Panel>
    )
  ),
  S(
    "3 Triage",
    "Ranking",
    [
      "Then the groups are ranked, so the most important problems come first.",
      "Priority multiplies four things: how severe the detector says it is, how central the group is in the code, measured with PageRank, how often its code changed in the history, and a bonus of 1.2 if both tools found it.",
      "A class-level problem inside a single package counts half, because it hurts less.",
      "Triage also sets a scope for each group: its own packages and their direct neighbours. Plans may only move code inside this scope, which keeps suggestions local and the search small.",
    ],
    (p) => (
      <Bars
        p={p}
        scale={340}
        items={[
          { label: "group C-pac-1", v: 1.0, text: "2.33" },
          { label: "group H-pac-2", v: 0.62, text: "1.45" },
          { label: "group U-pac-3", v: 0.44, text: "1.03" },
          { label: "group G-pac-4", v: 0.3, text: "0.70" },
          { label: "group C-cls-5", v: 0.12, text: "0.28" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 3 · Stage 3 · Triage" title="Most important first">
        <Formula p={p} at={0.15}>
          priority = severity × (0.1 + centrality) × (1 + change activity) × 1.2 if both tools × 0.5 if inside one package
        </Formula>
        <List p={p} a={0.6} items={["Scope = the group's packages + direct neighbours", "Plans never reach outside the scope"]} />
        <div className="sv-fname" style={appear(p, 0.05)}>example values, for illustration</div>
      </Panel>
    )
  ),
  S(
    "3 Triage",
    "DSARP's own measuring rules",
    [
      "To know later whether a plan really fixed a smell, DSARP measures every smell itself, with simple rules.",
      "A cycle is any strongly connected component with two or more packages.",
      "A hub has many incoming and many outgoing dependencies, roughly balanced.",
      "An unstable dependency goes from a package to a less stable one. Instability is outgoing dependencies divided by all dependencies.",
      "A god component has more than 30 classes.",
      "DSARP checked these rules against Arcan: for package cycles they agree more than nine times out of ten.",
    ],
    (p) => (
      <Catalog
        p={p}
        cols={1}
        w={660}
        h={74}
        start={0.12}
        step={0.13}
        items={[
          { title: "Cycle", sub: "a strongly connected component with 2 or more packages", tone: "bad" },
          { title: "Hub", sub: "fan-in and fan-out both high (top 10%) and balanced", tone: "warn" },
          { title: "Unstable dependency", sub: "instability I = outgoing / (incoming + outgoing); depends on less stable", tone: "purple" },
          { title: "God component", sub: "more than 30 classes", tone: "base" },
          { title: "Calibrated against Arcan", sub: "package cycles: recall 0.91 - 0.96, precision 0.94 - 1.0", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 3 · Stage 3 · Baseline" title="A ruler for every smell">
        <List p={p} a={0.1} items={["Measured once on the original code: the baseline", "Measured again after every plan, in memory and on real code", ["Same ruler before and after: fair comparison", "good"]]} />
      </Panel>
    )
  ),
  S(
    "3 Triage",
    "Quick fixes",
    [
      "Before moving any class, triage looks for cheap fixes for package cycles.",
      "Sometimes one package depends on another only through an import that is not used. Removing that line breaks the dependency.",
      "Sometimes the dependency exists only through deprecated code that nobody calls any more. Deleting that code breaks it too.",
      "These quick fixes are offered to the planner as very cheap steps.",
    ],
    (p) => <Morph spec={MERGE2} show={seg(p, 0.05, 0.35)} m={morphAt(p, 0.5, 0.75)} />,
    (p) => (
      <Panel kicker="Part 3 · Stage 3 · Quick fixes" title="Cheap steps first">
        <List
          p={p}
          a={0.2}
          items={[
            ["Remove unused import: two packages linked only by imports", "good"],
            ["Delete dead code: link only through deprecated members nobody calls", "good"],
            "Both are offered to the solver as cheap operations",
          ]}
        />
      </Panel>
    )
  ),

  // ===== Part 4: where does a class belong =====
  S(
    "4 Learn",
    "Six clues",
    [
      "Many fixes move a class. But where to? Stage four answers this with six clues.",
      "How much of the class's outgoing dependencies go into the package, and how much of its incoming ones come from it.",
      "How often it changed together with files of that package.",
      "How similar its name is to the package and the classes in it, and whether its name words appear in the package name.",
      "And the size of the package, so the model can take package size into account.",
    ],
    (p) => (
      <Affinity
        p={p}
        clues={[
          { n: "uses the package", s: "outgoing dependencies", p: 0.2, q: 0.7 },
          { n: "used by the package", s: "incoming dependencies", p: 0.3, q: 0.5 },
          { n: "changes together", s: "co-change in git", p: 0.1, q: 0.6 },
          { n: "similar names", s: "class names in the package", p: 0.4, q: 0.6 },
          { n: "name in package name", s: "e.g. PdfReader → pdf", p: 0.0, q: 1.0 },
          { n: "package size", s: "taken into account", p: 0.6, q: 0.3 },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 4 · Stage 4 · Learned affinity" title="Where does class X belong?">
        <List p={p} a={0.15} items={["Six clues for every (class, package) pair", "Computed with the class taken out, so it cannot just recognise its own package", ["Here: package Q fits X better than P", "good"]]} />
      </Panel>
    )
  ),
  S(
    "4 Learn",
    "Learning the weights",
    [
      "Which clue matters most? It differs per project, so DSARP learns it from the project's history.",
      "It finds every class that developers moved to another package in the past. The new package is a right answer, the old one a wrong answer.",
      "It also uses today's placement: each class's current package is right, and nearby packages are wrong.",
      "A logistic regression learns one weight per clue. The result is a score between zero and one: the affinity of a class to a package.",
      "Tested on packages it never saw, it picks the right package first about 75 percent of the time on Tika, better than fixed weights.",
    ],
    (p) => (
      <g>
        <text x="40" y="470" className="dg-axis" opacity={ease(seg(p, 0.3, 0.4))}>
          Learned weights on Apache Tika (real run)
        </text>
        <Bars
          p={seg(p, 0.3, 1)}
          scale={300}
          x0={300}
          items={[
            { label: "similar names", v: 0.888, text: "0.89" },
            { label: "used by the package", v: 0.799, text: "0.80" },
            { label: "uses the package", v: 0.757, text: "0.76" },
            { label: "name in package name", v: 0.716, text: "0.72" },
            { label: "package size", v: 0.365, text: "0.37" },
            { label: "changes together", v: 0.196, text: "0.20" },
          ]}
        />
      </g>
    ),
    (p) => (
      <Panel kicker="Part 4 · Stage 4 · Learned affinity" title="Learned from the project itself">
        <Like p={p} at={0.05}>a new colleague learning where things go by watching the team</Like>
        <List
          p={p}
          a={0.25}
          step={0.12}
          items={[
            "Past moves: new package = right, old package = wrong (counted 3×)",
            "Today's placement: current package = right, 6 nearby = wrong",
            "Logistic regression: one readable weight per clue",
            ["Top-1: 0.75 learned vs 0.68 fixed on Tika; 0.63 vs 0.51 on Struts", "good"],
            "Fit gate later: a target needs at least 30% of the current package's evidence",
          ]}
        />
      </Panel>
    )
  ),

  // ===== Part 5: how plans are built =====
  S(
    "5 Plan",
    "The toolbox",
    [
      "Now the planning. DSARP has a toolbox of refactoring steps.",
      "Move a class to another package. Merge a small package into another.",
      "Remove an unused import. Delete dead, deprecated code.",
      "Extract an interface, so a dependency can point the other way.",
      "Split a package into new sub-packages.",
      "And, between classes, move a method or move static members.",
      "Every plan is a set of these steps.",
    ],
    (p) => (
      <Catalog
        p={p}
        start={0.1}
        step={0.08}
        items={[
          { title: "Move class", sub: "from package X to package Y", tone: "base" },
          { title: "Merge package", sub: "a small package (≤ 8 types) into another", tone: "base" },
          { title: "Remove unused import", sub: "one line, breaks a dependency", tone: "good" },
          { title: "Delete dead code", sub: "deprecated members nobody calls", tone: "good" },
          { title: "Extract interface", sub: "turn a dependency around", tone: "purple" },
          { title: "Split package", sub: "into new sub-packages", tone: "cyan" },
          { title: "Move method", sub: "to the class whose data it uses", tone: "warn" },
          { title: "Move static members", sub: "pull or push between classes", tone: "warn" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 5 · Stage 5a · Planning" title="The building blocks of a plan">
        <List p={p} a={0.2} items={["A plan = a set of steps from this toolbox", "Each step has a cost and an effect on the dependencies", ["Nested classes always move with their outer class", "good"]]} />
      </Panel>
    )
  ),
  S(
    "5 Plan",
    "What a step costs",
    [
      "Every step has a cost, so the planner can prefer small, safe changes.",
      "Moving a class costs one, plus up to four more if it fits badly in its new package, using the learned affinity.",
      "Each class that uses it adds a little, because those files must change. Public API adds five. Configuration files that name it add two each.",
      "Deleting dead code is cheap. Extracting an interface costs about three. A brand new dependency between two packages costs extra, because it adds new coupling.",
      "Heavily used public API, like Tika's Parser interface, is frozen and never moves.",
    ],
    (p) => (
      <Bars
        p={p}
        scale={34}
        items={[
          { label: "base move", v: 1, text: "1.0" },
          { label: "poor fit (affinity 0.25)", v: 3, text: "+ 4 × 0.75 = 3.0" },
          { label: "10 classes use it", v: 2, text: "+ 10 × 0.2 = 2.0" },
          { label: "public API", v: 5, text: "+ 5.0" },
          { label: "1 config file names it", v: 2, text: "+ 2.0" },
        ]}
        total={{ label: "cost of this move", text: "13.0" }}
      />
    ),
    (p) => (
      <Panel kicker="Part 5 · Stage 5a · Costs" title="Small and safe is cheap">
        <List
          p={p}
          a={0.1}
          step={0.1}
          items={[
            "Move: 1 + 4 × (1 − affinity) + 0.2 per user + 5 if API + 2 per config file",
            "Delete dead code: 0.5 (+ 0.5 per test that calls it)",
            "Extract interface: 3 + 0.5 per method",
            "New package dependency: + 1.5",
            ["Frozen: protected API and classes used by 20+ others (top 5%)", "bad"],
          ]}
        />
      </Panel>
    )
  ),
  S(
    "5 Plan",
    "The solver's switches",
    [
      "The planner turns the problem into switches that are either on or off.",
      "One switch for every pair of a class and a possible package: on means the class lives there.",
      "One switch for every dead method that could be deleted, every import that could be removed, and every dependency that could be turned around with an interface.",
      "Moving a class simply means its switch moves to another column.",
      "A mathematical solver, CP-SAT or HiGHS, sets all switches at once.",
    ],
    (p) => <Matrix p={p} rows={["class A", "class B", "class X", "class D", "class E"]} cols={["pkg P", "pkg Q", "pkg R", "pkg S"]} picks={[0, 0, 2, 1, 3]} moveRow={2} moveTo={0} m={seg(p, 0.55, 0.7)} />,
    (p) => (
      <Panel kicker="Part 5 · Stage 5a · The model" title="Every choice is a switch">
        <List
          p={p}
          a={0.1}
          items={[
            "x[class, package]: where each class lives",
            "d[member]: delete this dead method or field",
            "r[import]: remove this unused import",
            "i[dependency]: invert it through an interface",
            ["Class X switches from R to P: that is a move", "good"],
          ]}
        />
      </Panel>
    )
  ),
  S(
    "5 Plan",
    "The rules",
    [
      "The switches must obey rules.",
      "Each class lives in exactly one package.",
      "If class C uses class T, and nothing removes that use, then C's package depends on T's package.",
      "For every known loop, at least one of its package dependencies must disappear.",
      "No package may grow past 30 classes. A class used by other modules may only move to a package its module exports.",
      "And the goal: first remove as much of the smell as possible, and only then keep the change small.",
    ],
    (p) => (
      <Catalog
        p={p}
        cols={1}
        w={660}
        h={70}
        start={0.08}
        step={0.13}
        items={[
          { title: "One home per class", sub: "each movable class in exactly one package", tone: "base" },
          { title: "Uses create dependencies", sub: "C uses T and nothing removes it → pkg(C) depends on pkg(T)", tone: "base" },
          { title: "Every loop loses an edge", sub: "for each known cycle: at least one dependency must go", tone: "bad" },
          { title: "Limits", sub: "≤ 30 classes per package · module exports · frozen API", tone: "warn" },
          { title: "Goal", sub: "minimise  big weight × smell left  +  cost of the change", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 5 · Stage 5a · Constraints" title="Rules the solver must keep">
        <List p={p} a={0.2} items={["Rules keep the plan valid Java and valid architecture", ["Smell first: the weight on the smell is larger than all costs", "good"], "Cost second: among equal results, the smallest change wins"]} />
      </Panel>
    )
  ),
  S(
    "5 Plan",
    "Finding all the loops",
    [
      "There is a catch: a large package graph has far too many loops to list them all in advance.",
      "So the solver starts only with short loops, of two or three packages.",
      "It solves, then checks the result for loops that are still there. Those loops are added as new rules, and it solves again.",
      "This repeats for up to forty rounds, or until time runs out. If it stops early, the plan says how many loops were not handled.",
    ],
    (p) => (
      <Loop
        p={p}
        round={4}
        steps={[
          { t: "Solve", s: "with the loops known so far" },
          { t: "Check the result", s: "which loops are still there?" },
          { t: "Add them as rules", s: "each must lose an edge" },
          { t: "Solve again", s: "until no loop is left" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 5 · Stage 5a · Lazy cycles" title="Add loops only when they appear">
        <Like p={p} at={0.05}>fixing leaks one by one: patch, turn on the water, look for the next drip</Like>
        <List p={p} a={0.35} items={["Starts with loops of length 2 and 3 (up to 3000)", "Up to 40 rounds or the time limit", ["Unhandled loops are reported, never hidden", "good"]]} />
      </Panel>
    )
  ),
  S(
    "5 Plan",
    "Several plans, not one",
    [
      "A developer may prefer a smaller change that fixes most of the problem. So the solver returns several plans.",
      "No change, as a reference. Most removed: the least smell left, then the least change. Least change: removes the smell completely at the lowest cost, when that is possible.",
      "An alternative plan with the same result but different steps.",
      "And two budget plans: the best result for half, or a quarter, of the cost of the most-removed plan.",
      "Merges of small packages are added as extra candidates.",
    ],
    (p) => (
      <Scatter
        p={p}
        xLabel="cost of the change →"
        yLabel="smell left →"
        points={[
          { x: 0.0, y: 0.95, label: "no change", tone: "muted", at: 0.1, lx: 18 },
          { x: 0.9, y: 0.12, label: "most removed", tone: "base", at: 0.25, big: true, anchor: "middle", lx: 0, ly: -26 },
          { x: 0.72, y: 0.16, label: "alternative", tone: "cyan", at: 0.5, anchor: "middle", lx: 0, ly: 32 },
          { x: 0.45, y: 0.42, label: "budget 50%", tone: "purple", at: 0.62 },
          { x: 0.22, y: 0.66, label: "budget 25%", tone: "purple", at: 0.68 },
          { x: 0.1, y: 0.85, label: "merge small package", tone: "good", at: 0.78 },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 5 · Stage 5a · Trade-offs" title="From small to complete">
        <List
          p={p}
          a={0.15}
          step={0.1}
          items={[
            "no_change: the reference",
            "most_removed: least smell left, then least change",
            "least_change: complete removal at least cost (if possible)",
            "alternative: same result, other steps",
            "budget_50 / budget_25: best result for ½ or ¼ of the cost",
            ["merge: a small package (≤ 8 types) into its closest partner", "good"],
          ]}
        />
        <div className="sv-fname" style={appear(p, 0.05)}>shape of the trade-off, not real numbers</div>
      </Panel>
    )
  ),

  // ===== Part 6: per smell =====
  S(
    "6 Per smell",
    "Fixing a cycle",
    [
      "Let's see how each kind of smell is fixed. First, a cycle.",
      "Package A uses B, B uses C, and C uses A again, through one class, X.",
      "Moving X into package A, where its dependencies point, removes the dependency from C back to A. The loop is broken.",
      "Other tools for cycles: remove an unused import, delete dead code, turn one dependency around with an interface, or merge a tiny package into its partner.",
    ],
    (p) => <Morph spec={CYCLE} show={seg(p, 0.05, 0.4)} m={morphAt(p, 0.45, 0.65)} />,
    (p) => (
      <Panel kicker="Part 6 · Cyclic dependency" title="Break the loop">
        <List
          p={p}
          a={0.15}
          items={[
            "Loop: A → B → C → A, closed by class X",
            ["Move X from C to A: the back edge disappears", "good"],
            "Or: remove an unused import · delete dead code",
            "Or: extract an interface · merge a small package",
            "Measured: packages left on the loop, dependencies still to cut",
          ]}
        />
      </Panel>
    )
  ),
  S(
    "6 Per smell",
    "Fixing an unstable dependency",
    [
      "Next, an unstable dependency.",
      "Package S is stable: many others depend on it. But it uses U, a package that changes all the time, so every change in U can break S and everyone who uses S.",
      "The fix is dependency inversion. DSARP extracts an interface and places it in S. The class in U implements it.",
      "Now S depends only on its own interface, and U depends on S. The arrow points the other way.",
      "If moving a class is cheaper, the solver can choose that instead: every dependency on a less stable package must disappear.",
    ],
    (p) => <Morph spec={UNSTABLE} show={seg(p, 0.05, 0.35)} m={morphAt(p, 0.45, 0.65)} />,
    (p) => (
      <Panel kicker="Part 6 · Unstable dependency" title="Turn the arrow around">
        <List
          p={p}
          a={0.1}
          items={[
            "Instability I = outgoing / (incoming + outgoing)",
            ["Problem: S (I 0.2) depends on U (I 0.9)", "bad"],
            ["Extract interface Printer into S; PdfPrinter implements it", "good"],
            "Only possible when S uses instance methods of U",
            "Or: move the class so the dependency goes away",
          ]}
        />
      </Panel>
    )
  ),
  S(
    "6 Per smell",
    "Fixing a hub",
    [
      "A hub is a package that very many others use, and that also uses very many others. Everything flows through it.",
      "The fix is to move some classes out, to packages where they fit better, so that its incoming or its outgoing dependencies drop below the threshold.",
      "The solver decides which side is cheaper to reduce. Whatever is still above the threshold is penalised in the score.",
    ],
    (p) => <Morph spec={HUB} show={seg(p, 0.05, 0.35)} m={morphAt(p, 0.4, 0.62)} />,
    (p) => (
      <Panel kicker="Part 6 · Hub-like dependency" title="Take traffic off the hub">
        <List
          p={p}
          a={0.1}
          items={[
            "Hub: fan-in and fan-out both high and balanced",
            ["Move classes out of the hub to where they fit", "good"],
            "The solver picks the cheaper side: fan-in or fan-out",
            "Benefit = share of fan-in + fan-out removed",
          ]}
        />
      </Panel>
    )
  ),
  S(
    "6 Per smell",
    "Fixing a god component",
    [
      "A god component is a package that is simply too big.",
      "DSARP splits it into several new sub-packages, each with at most 30 classes.",
      "Classes that work closely together stay together, so few dependencies cross between the new parts, and the parts may not form a loop between themselves.",
      "Each new sub-package is named after the most common word in its class names.",
    ],
    (p) => <Morph spec={GOD} show={seg(p, 0.05, 0.35)} m={morphAt(p, 0.45, 0.7)} />,
    (p) => (
      <Panel kicker="Part 6 · God component" title="Split it into parts">
        <List
          p={p}
          a={0.1}
          items={[
            "Too big: more than 30 classes",
            ["Split into K new sub-packages, each ≤ 30 classes", "good"],
            "Minimise: moves + 0.3 × dependencies cut between parts",
            "No loops between the new parts",
            "Names from the most frequent class-name word",
          ]}
        />
      </Panel>
    )
  ),
  S(
    "6 Per smell",
    "Fixing feature concentration",
    [
      "Feature concentration means one package does several unrelated jobs. Its classes form separate islands that never talk to each other.",
      "DSARP measures this as low cohesion, called LCC.",
      "The fix moves each island, a class with its nested classes and tests, to a related package, or to a new sub-package.",
      "It stops when the package is cohesive enough, with LCC below 0.2, or has fewer than six types.",
    ],
    (p) => <Morph spec={FEAT} show={seg(p, 0.05, 0.35)} m={morphAt(p, 0.45, 0.68)} />,
    (p) => (
      <Panel kicker="Part 6 · Feature concentration" title="One package, one job">
        <List
          p={p}
          a={0.1}
          items={[
            "Islands of classes that never use each other",
            ["Move an island to a related package or a new sub-package", "good"],
            "A unit moves together: class, nested classes, tests",
            "Goal: LCC < 0.2 or fewer than 6 types",
          ]}
        />
      </Panel>
    )
  ),
  S(
    "6 Per smell",
    "Fixing scattered functionality",
    [
      "Scattered functionality is the opposite: one job, for example logging, is spread over many packages.",
      "DSARP gathers the classes of that job into one of the packages already involved.",
      "It tries every one of them as the target, and keeps the one that gives the best score.",
    ],
    (p) => <Morph spec={SCAT} show={seg(p, 0.05, 0.35)} m={morphAt(p, 0.4, 0.65)} />,
    (p) => (
      <Panel kicker="Part 6 · Scattered functionality" title="One job, one place">
        <List p={p} a={0.1} items={["Yellow = the classes of one job (logging), spread over P1 to P4", ["Gather it into one of the concern packages", "good"], "Every target is tried; the best score wins", "Benefit = share of the scattered methods fixed"]} />
      </Panel>
    )
  ),
  S(
    "6 Per smell",
    "Fixing class-level smells",
    [
      "The same problems also exist between single classes.",
      "Here the steps are finer. If a method uses the data of another class more than its own, it is moved there. This is called feature envy.",
      "Static members can be pulled or pushed between classes. An interface can be extracted. Unused imports and dead code can be removed.",
      "Because the program model knows every method and field, DSARP computes the effect of each step exactly.",
    ],
    (p) => <Morph spec={CLASSLEVEL} show={seg(p, 0.05, 0.35)} m={morphAt(p, 0.45, 0.65)} />,
    (p) => (
      <Panel kicker="Part 6 · Class-level cycles and hubs" title="Finer steps between classes">
        <List
          p={p}
          a={0.1}
          items={[
            ["Move method: discount() uses Customer's data → move it there", "good"],
            "Move static members: pull or push",
            "Extract interface · remove unused import · delete dead code",
            "Effects computed exactly from member-level dependencies",
          ]}
        />
      </Panel>
    )
  ),

  S(
    "6 Per smell",
    "Constants holder and injection",
    [
      "Two more class-level tools.",
      "Sometimes two classes depend on each other only because both use the same constants, like a maximum size.",
      "Moving the constants to one side would only turn the dependency around. So DSARP moves them into a new class next to their owner, for example Owner Constants, which depends on nothing. Both classes use the new class, and the dependency between them disappears. Public constants keep a deprecated alias in the old place, so nothing breaks for users.",
      "The second tool is a safety check for interfaces. When a class is created by a dependency injection container, an extracted interface only works if the container finds classes by type. If the container is configured by hand, the step is blocked, with that reason.",
    ],
    (p) => <Morph spec={HOLDER} show={seg(p, 0.05, 0.3)} m={morphAt(p, 0.35, 0.55)} />,
    (p) => (
      <Panel kicker="Part 6 · Class-level tools (0.16)" title="Constants holder, injection check">
        <List
          p={p}
          a={0.1}
          step={0.12}
          items={[
            ["Constants holder: shared constants move into <Owner>Constants", "good"],
            "The holder depends on nothing: the dependency disappears instead of turning around",
            "Public constants keep a @Deprecated alias: no API break",
            "Injection-aware inversion: @Inject / @Autowired only if the container finds beans by type",
            "Import removal keeps {@link Name} working with the qualified name",
          ]}
        />
      </Panel>
    )
  ),

  // ===== Part 7: search =====
  S(
    "7 Search",
    "When the solver is not enough",
    [
      "Sometimes the solver's best plan is not good enough. Maybe it creates a new smell somewhere else, maybe no plan can be recommended, or the solver ran out of time before it was sure.",
      "Then stage five B starts a Monte Carlo tree search, the method used by AlphaZero to play games.",
      "Each point in the tree is a partial plan. From it, DSARP looks at the dependencies that still cause the problem, and each one suggests possible steps.",
      "It explores the promising steps more, and tries others sometimes. Every point is evaluated with the full simulation and score.",
      "The search starts from the solver's plans and can also drop steps, so it can repair a plan. It returns the best plan it saw, never worse than the solver's.",
    ],
    (p) => <Tree p={p} labels={{ 0: "solver plan", 10: "better plan", 1: "+ move", 3: "+ invert", 7: "− drop step" }} />,
    (p) => (
      <Panel kicker="Part 7 · Stage 5b · Tree search" title="Explore, keep the best">
        <List
          p={p}
          a={0.05}
          step={0.12}
          items={[
            "Runs only if: no recommendable plan, new smells, or solver gap > 0.1",
            "State = a set of steps; actions come from the problem dependencies",
            "Choose: value + 1.5 × prior × exploration bonus (PUCT)",
            "Up to 2000 iterations or 120 s, depth ≤ 15",
            ["Never worse than the best solver plan", "good"],
          ]}
        />
      </Panel>
    )
  ),
  S(
    "7 Search",
    "Language model and repair",
    [
      "A language model can optionally join the search.",
      "At the start, it may pick a plan from a numbered list of valid steps, and those steps get a higher prior. After the search, it sees what is left and may suggest changes, for up to two rounds.",
      "But it can never invent a step: a suggestion is used only if it is a valid candidate and scores better.",
      "For smell types without tree search, a simpler greedy repair drops one step at a time, as long as the score improves.",
    ],
    (p) => (
      <Chain
        p={p}
        a={0.05}
        b={0.85}
        items={[
          { t: "Solver plans as seeds", s: "the search starts from them" },
          { t: "Language model picks (optional)", s: "from a numbered list of valid steps; 3× prior" },
          { t: "Tree search", s: "explores, evaluates every state with the simulation" },
          { t: "Language model reviews the best (optional)", s: "sees what is left; suggests changes, ≤ 2 rounds" },
          { t: "Accept only if valid and better", s: "otherwise ignored", tone: "good" },
          { t: "Other smell types: greedy repair", s: "drop one step at a time while the score improves", tone: "warn" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 7 · Stage 5b · Helpers" title="Optional help, always checked">
        <List
          p={p}
          a={0.08}
          step={0.13}
          items={[
            "Language model: any OpenAI-compatible endpoint, optional",
            "Its picks get a 3× prior bonus; up to 2 rounds after the search",
            ["Only valid candidates, only if the score improves", "good"],
            "Greedy repair for other smell types: drop a step while the score improves",
            "Removes steps that cause new smells or blocked checks",
          ]}
        />
      </Panel>
    )
  ),

  S(
    "7 Planners",
    "The Pareto planner",
    [
      "Version 0.16 added more planners. They all work the same way: they only propose steps, and the simulation decides.",
      "The first is the Pareto planner. It collects every step any planner proposed for the group into one pool, and simulates each step alone. A step that is blocked, or creates a new smell on its own, is left out.",
      "Then CP-SAT chooses a set of steps: the most benefit for a change budget.",
      "The set is simulated on the whole repository. If it creates a new smell, delta debugging on the simulator finds the smallest group of steps responsible, and that group becomes a new rule: not all of these together. Then the solver chooses again.",
      "This is called logic-based Benders decomposition. Every plan it returns was simulated without new smells.",
    ],
    (p) => (
      <Loop
        p={p}
        round={5}
        steps={[
          { t: "Step pool", s: "steps of all planners, ≤ 40" },
          { t: "CP-SAT chooses a set", s: "most benefit for the budget" },
          { t: "Simulate the set", s: "whole repository" },
          { t: "New smell? Cut it", s: "smallest culprit: not all together" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 7 · Stage 5c · Pareto planner" title="Choose, simulate, cut, repeat">
        <List
          p={p}
          a={0.08}
          step={0.12}
          items={[
            "Pool: every proposed step, one per element",
            "Single steps that are blocked or make a new smell: left out",
            "Master: CP-SAT (or HiGHS) picks a set",
            "Failing set → smallest culprit becomes a no-good cut",
            ["Every returned plan is clean in the simulation", "good"],
          ]}
        />
      </Panel>
    )
  ),
  S(
    "7 Planners",
    "Three clean plans",
    [
      "The Pareto planner returns three plans, a small trade-off front.",
      "Pareto max removes the most smell without new smells. Pareto mid uses at most half of that change. Pareto min is the smallest clean change.",
      "Here are the real plans for the largest cycle in Apache Tika. The red plans remove more, but create new smells. The green Pareto plans are smaller, and clean.",
    ],
    (p) => (
      <g>
        <Scatter
          p={seg(p, 0.35, 1)}
          xLabel="normalised cost of the change →"
          yLabel="smell left →"
          points={[
            { x: 0.697, y: 0.468, label: "most_removed: 3.3 new smells", tone: "bad", at: 0.1, anchor: "end", lx: -18 },
            { x: 0.53, y: 0.632, label: "budget_50: 4.5 new", tone: "bad", at: 0.18, anchor: "end", lx: -18 },
            { x: 0.263, y: 0.755, label: "pareto_max", tone: "good", at: 0.35, big: true },
            { x: 0.134, y: 0.836, label: "pareto_mid", tone: "good", at: 0.45, anchor: "end", lx: -18 },
            { x: 0.0005, y: 0.959, label: "pareto_min", tone: "good", at: 0.55, ly: -16 },
          ]}
        />
      </g>
    ),
    (p) => (
      <Panel kicker="Part 7 · Stage 5c · Pareto front" title="max, mid, min">
        <div className="sv-fname" style={appear(p, 0.3)}>chart: Apache Tika, largest cycle group, real run with version 0.18.6</div>
        <List
          p={p}
          a={0.1}
          step={0.12}
          items={[
            "pareto_max: most smell removed, no new smell",
            "pareto_mid: at most half of that change",
            "pareto_min: the smallest clean change",
            ["Tika: pareto_max = 6 steps, benefit 0.25, score 0.157", "good"],
            "Up to 60 simulations per group (--pareto-evals)",
          ]}
        />
      </Panel>
    )
  ),
  S(
    "7 Planners",
    "Community, beam and LNS",
    [
      "Three more planners work on the same pool of steps.",
      "Community detection groups the classes of a smell by their dependencies and co-changes, with the Louvain method. Classes that must stay act as anchors. Classes that sit in the wrong community's package become move candidates.",
      "Beam search builds plans step by step, and keeps only the best few partial plans at every depth.",
      "Large neighbourhood search starts from the best plan, frees the steps of one package at a time, and lets the exact solver choose them again.",
      "When independent planners agree on a step, DSARP's confidence in it goes up.",
    ],
    (p) => (
      <Catalog
        p={p}
        cols={1}
        w={660}
        h={92}
        start={0.15}
        step={0.18}
        items={[
          { title: "Community detection (Louvain)", sub: "dependency + co-change graph; anchors stay; up to 30 move candidates (Tika: 30)", tone: "cyan" },
          { title: "Beam search", sub: "build step by step, keep the best partial plans by simulated score", tone: "purple" },
          { title: "Large neighbourhood search (LNS)", sub: "free one package's steps, re-choose them exactly", tone: "warn" },
          { title: "No evolutionary algorithm", sub: "deterministic; NSGA-II stays a comparison baseline", tone: "muted" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 7 · Stage 5c · More planners" title="Independent ideas, one judge">
        <List p={p} a={0.15} items={["All three only propose steps", "The same simulation and checks decide", ["Agreement between planners raises confidence", "good"]]} />
      </Panel>
    )
  ),
  S(
    "7 Planners",
    "The cycle breaker",
    [
      "Version 0.18 added the cycle breaker.",
      "The detectors report cycles one by one, and most of them are small. But triage plans all cycles of one strongly connected component as one big group. A plan can shrink the group a little, while hardly removing any cycle the detectors would report.",
      "So the cycle breaker plans against the detector's cycles themselves. For every dependency inside a target cycle it builds cuts: move up to three classes behind it, or remove up to four class dependencies behind it with class-level steps.",
      "A solver then chooses cuts to remove as many target cycles as possible, then with the least change. The simulation checks every choice, and what fails becomes a new rule, like in the Pareto planner.",
    ],
    (p) => (
      <Chain
        p={p}
        a={0.1}
        b={0.92}
        items={[
          { t: "Targets", s: "every detector cycle of the group (Tika: 106; 13 not reproduced)" },
          { t: "Cuts per dependency", s: "move ≤ 3 classes, or remove ≤ 4 class dependencies (Tika: 55 cuts)" },
          { t: "Master (CP-SAT)", s: "z per target ≤ sum of cut dependencies on its cycles" },
          { t: "Max cycles removed, then min change", s: "public API limit, one change per element" },
          { t: "Benders on the simulation", s: "cycle left → add it; new smell → no-good + repair" },
          { t: "break_max, break_mid, break_min", s: "most removed · half the change · smallest", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 7 · Stage 5c · Cycle breaker (0.18)" title="The detectors' cycles, one by one">
        <List
          p={p}
          a={0.1}
          step={0.12}
          items={[
            "Targets checked on what the detector saw (with tests if only via tests)",
            "Never: changing tests, moving widely used API, crossing build modules",
            "A cut that brings back a removed dependency is learnt as a conflict",
            ["Struts, 41-package group: 2 → about 20 cycles removed, 90 made smaller", "good"],
          ]}
        />
      </Panel>
    )
  ),
  S(
    "7 Planners",
    "Counting detector smells",
    [
      "Every plan of a cycle group now records how many of the group's detector smells it removes completely, and how many it makes smaller.",
      "Here are the real numbers for Tika's largest cycle group, with 106 detector cycles.",
      "Break max removes eight of them completely, and makes fifty four smaller, without any new smell. Most removed also removes eight, but it creates new smells, so it cannot be recommended.",
    ],
    (p) => (
      <g>
        <Bars
          p={seg(p, 0.3, 1)}
          scale={26}
          x0={300}
          items={[
            { label: "break_max (9 steps)", v: 8, text: "8 · 54 smaller · clean" },
            { label: "most_removed (31)", v: 8, text: "8 · new smells" },
            { label: "break_mid (3)", v: 6, text: "6 · clean" },
            { label: "pareto_max (6)", v: 4, text: "4 · clean" },
            { label: "merge translate (3)", v: 1, text: "1 · clean" },
            { label: "pareto_mid (4)", v: 0.05, text: "0" },
          ]}
        />
      </g>
    ),
    (p) => (
      <Panel kicker="Part 7 · Stage 5c · Detector smells" title="Removed, smaller or present">
        <div className="sv-fname" style={appear(p, 0.3)}>chart: detector cycles removed completely, of 106, Apache Tika (real run)</div>
        <List
          p={p}
          a={0.15}
          items={[
            "Each plan: detector smells removed completely and made smaller",
            "Shown in plans.json, report.md and the HTML report",
            ["This count decides first when choosing the winner (part 8)", "good"],
          ]}
        />
      </Panel>
    )
  ),
  S(
    "7 Planners",
    "Joint planning and relaxation",
    [
      "Two more helpers for groups that are still without a plan.",
      "Joint planning: groups of the same smell type that share elements are planned together, and a joint plan is offered to every group it helps.",
      "And the relaxation analysis. DSARP finds the smallest sets of its own rules that would have to be relaxed for a plan to be acceptable, and shows that plan as conditional. It is never recommended, but it tells the developer exactly what stands in the way. Lessons from failed verifications are never relaxed.",
    ],
    (p) => (
      <Catalog
        p={p}
        cols={1}
        w={660}
        h={70}
        start={0.32}
        step={0.1}
        items={[
          { title: "min_benefit", sub: "accept a smaller improvement than the minimum", tone: "warn" },
          { title: "side_effects", sub: "accept new or worse smells elsewhere", tone: "bad" },
          { title: "api_limit", sub: "accept more public API changes than the limit", tone: "purple" },
          { title: "safety_rules", sub: "accept steps a safety rule blocks (constructors, injection, ...)", tone: "bad" },
          { title: "frozen_api", sub: "move widely used public API (with deprecated stubs)", tone: "muted" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 7 · Stage 5c · Joint + relaxation" title="When there is still no plan">
        <List
          p={p}
          a={0.1}
          step={0.12}
          items={[
            "Joint: same smell type, shared elements, up to 8 groups together",
            "Relaxation: smallest sets of rules, up to three at a time",
            ["Shown as conditional if_relaxed_* plans, never recommended", "bad"],
            "Lessons from failed verifications are never relaxed",
          ]}
        />
      </Panel>
    )
  ),

  // ===== Part 8: choosing the best =====
  S(
    "8 Choose",
    "Four levels of checking",
    [
      "Now stage six: choosing the best plan. Every candidate plan goes through four levels.",
      "Level one: apply the plan in memory to the whole program, and measure the target smell again. Does it disappear?",
      "Level two: check the Java rules for every step.",
      "Level three: detect smells on the whole repository. Did the plan create new smells, or remove others by accident?",
      "Level four: give the plan a score.",
    ],
    (p) => (
      <Layers
        p={p}
        items={[
          { tag: "L1", t: "Does the target smell disappear?", s: "plan applied in memory to the whole program, smell measured again", tone: "base" },
          { tag: "L2", t: "Is every step valid Java?", s: "visibility, imports, config files, public API", tone: "purple" },
          { tag: "L3", t: "What changes elsewhere?", s: "new smells? other smells removed by the way?", tone: "warn" },
          { tag: "L4", t: "Score", s: "benefit minus costs and risks", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 8 · Stage 6 · Simulate and check" title="A dress rehearsal">
        <Like p={p} at={0.05}>rehearsing the play before the real performance</Like>
        <List p={p} a={0.3} items={["Nothing is written to disk yet", "Whole repository, not just the group", ["Later compared with the real compiled result", "good"]]} />
      </Panel>
    )
  ),
  S(
    "8 Choose",
    "The Java checks",
    [
      "Level two looks at every step in detail.",
      "When a class moves, private-to-the-package members that are used across the new border must become public. Classes left behind now need an import. Configuration files that name the class must be updated.",
      "Deleting a member lists the tests that call it. An extracted interface lists its methods and the classes that change.",
      "Each step gets a status: ok, warning, or blocked. And public API that the plan would break is counted. Over the limit, the plan is blocked.",
    ],
    (p) => (
      <Catalog
        p={p}
        cols={1}
        w={660}
        h={70}
        start={0.1}
        step={0.12}
        items={[
          { title: "Move class", sub: "members to make public · new imports · config files · deprecation path", tone: "base" },
          { title: "Delete member", sub: "tests that call it · warning if public API", tone: "good" },
          { title: "Remove import", sub: "checked to be really unused", tone: "good" },
          { title: "Extract interface", sub: "interface, its methods, provider and client changes", tone: "purple" },
          { title: "API breaks", sub: "limit: strict 10 · balanced 30 · stubs keep old names working", tone: "bad" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 8 · Stage 6 · L2 checks" title="ok, warning or blocked">
        <List p={p} a={0.2} items={["Every step is checked against the member-level map", ["The follow-up edits become the 'how' in the report", "good"], ["Too many API breaks: the plan is blocked", "bad"]]} />
      </Panel>
    )
  ),
  S(
    "8 Choose",
    "The score",
    [
      "Level four gives each plan one number.",
      "It starts with the benefit: one if the target smell is gone. If the smell only shrank, the benefit is the share that was fixed, times 0.9, so a partial fix never looks like a full one.",
      "Then it subtracts: 0.25 for every new smell, and a new cycle weighs more the bigger it is. A smell that already existed and only gets a little worse is not counted as new: it costs in proportion to how much worse it gets.",
      "It also subtracts a part for the size of the change, and small penalties for members made public, for broken API, for classes that failed in earlier runs, and for code that no test covers.",
      "Smells removed by the way add a small bonus.",
    ],
    (p) => (
      <Bars
        p={p}
        scale={330}
        items={[
          { label: "benefit (smell 2/3 fixed)", v: 0.6, text: "+0.60" },
          { label: "other smell removed", v: 0.05, text: "+0.05" },
          { label: "1 new smell", v: -0.25, text: "−0.25" },
          { label: "size of the change", v: -0.12, text: "−0.12" },
          { label: "API breaks", v: -0.04, text: "−0.04" },
          { label: "code not covered by tests", v: -0.03, text: "−0.03" },
        ]}
        total={{ label: "score", text: "0.21" }}
      />
    ),
    (p) => (
      <Panel kicker="Part 8 · Stage 6 · L4 score" title="One number per plan">
        <Formula p={p} at={0.1}>
          score = benefit − 0.25 × new smells + 0.05 × side fixes − 0.30 × cost share − 0.01 × made public − 0.20 × API share − 0.15 × risky − 0.10 × uncovered
        </Formula>
        <List p={p} a={0.55} items={["Benefit: 1.0 if gone, else share fixed × 0.9", "New cycle: 1 + size/10 (≤ 3); worse existing smell: its relative increase (≤ 1)", "Every part is stored, so weights can be tested later"]} />
        <div className="sv-fname" style={appear(p, 0.05)}>example numbers, for illustration</div>
      </Panel>
    )
  ),
  S(
    "8 Choose",
    "Benefit for each smell",
    [
      "The benefit is measured differently for each smell.",
      "For a cycle: the share of packages taken off the loop, or the share of the dependencies to cut that are gone, whichever is larger.",
      "For an unstable dependency: the share of dependencies on less stable packages removed. For a hub: the share of its incoming and outgoing dependencies removed.",
      "For a god component: how far it shrank toward 30 classes. For feature concentration: how far cohesion improved toward 0.2. For scattered functionality: the share of methods fixed.",
    ],
    (p) => (
      <Catalog
        p={p}
        cols={1}
        w={660}
        h={66}
        start={0.1}
        step={0.11}
        items={[
          { title: "Cycle", sub: "max(packages off the loop, dependencies cut) × 0.9", tone: "bad" },
          { title: "Unstable dependency", sub: "share of less-stable dependencies removed", tone: "purple" },
          { title: "Hub", sub: "share of fan-in + fan-out removed × 0.9", tone: "warn" },
          { title: "God component", sub: "(classes before − after) / (before − 30) × 0.9", tone: "base" },
          { title: "Feature concentration", sub: "(LCC before − after) / (LCC before − 0.2) × 0.9", tone: "cyan" },
          { title: "Scattered functionality", sub: "share of scattered methods fixed × 0.9", tone: "new" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 8 · Stage 6 · Benefit" title="Fair for every smell type">
        <List p={p} a={0.15} items={["Smell gone completely: benefit 1.0", "Still there: never more than 0.9", ["Same ruler before and after (stage 3 rules)", "good"]]} />
      </Panel>
    )
  ),
  S(
    "8 Choose",
    "Picking the winner",
    [
      "Now the recommendation.",
      "First, which plans are acceptable? A plan must not be blocked. Then it is acceptable if it removes at least one detector smell completely, without new smells and within the API limit. Or if it removes at least a minimum share of its smell, five percent, or for a large smell at least one whole element of it, and its score is above zero.",
      "Among the acceptable plans, the winner is the one that removes the most detector smells completely. Ties are broken by the score.",
      "If no plan qualifies, the report explains why, with numbers, and shows which rules would have to be relaxed.",
      "Each recommendation has a confidence level, from past verifications and from how many planners agreed on its steps. Optionally, a language model can review the plan, but it can only reject steps.",
    ],
    (p) => (
      <Chain
        p={p}
        a={0.05}
        b={0.85}
        items={[
          { t: "Not blocked?", s: "Java checks, API limit, lessons from earlier runs" },
          { t: "Removes a detector smell cleanly?", s: "at least one completely, no new smell → acceptable" },
          { t: "Or: minimum benefit and score > 0", s: "≥ 5% of the smell, or one whole element of a large smell" },
          { t: "Most detector smells removed", s: "then the highest score" },
          { t: "Optional design review", s: "can only reject" },
          { t: "Recommend, with a confidence level", s: "past verifications + planner agreement", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 8 · Stage 6 · Recommend" title="How the best plan is chosen">
        <Formula p={p} at={0.12}>
          winner = argmax over acceptable plans of (detector smells removed, score)
        </Formula>
        <List
          p={p}
          a={0.45}
          step={0.12}
          items={[
            "Minimum benefit: min(5%, 0.75 / size of the smell)",
            "Conditional (relaxed) plans are never recommended",
            ["No winner? The report says why and what would have to change", "bad"],
            ["Tika: break_max wins with 8 detector cycles removed", "good"],
          ]}
        />
      </Panel>
    )
  ),

  // ===== Part 9: the steps =====
  S(
    "9 Steps",
    "Writing the steps",
    [
      "Stage seven turns the winning plan into steps a developer can follow, in the order they should be applied.",
      "For every step: what to do, for example move class X from package A to package B.",
      "Why: which dependencies of the smell it removes or adds, and the evidence for the new package, like the share of its dependencies and co-changes there.",
      "How: the edits found by the checks, like the package line, the imports, members to make public, tests and configuration files to update.",
      "And what to expect: the smell before and after, side effects, and the alternatives.",
    ],
    (p) => (
      <Chain
        p={p}
        a={0.1}
        b={0.9}
        items={[
          { t: "What", s: "move class X from package A to package B" },
          { t: "Why", s: "removes A → C; 40% of X's dependencies are in B" },
          { t: "How", s: "package line, imports in 6 classes, make 2 members public" },
          { t: "Also update", s: "tests and config files that name X" },
          { t: "Expect", s: "loop: 17 packages → 16; no new smell", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 9 · Stage 7 · Explain" title="What, why, how, expect">
        <List
          p={p}
          a={0.1}
          step={0.13}
          items={[
            "Output: plans/report.md and operations.csv",
            "Evidence comes from the map: dependencies, co-change, names",
            "Warnings: weak fit, API changes, risky classes",
            ["Optional summary by a language model: every class name in it must exist in the plan", "good"],
            "Design advice for groups without a safe plan: marked 'not verified'",
          ]}
        />
      </Panel>
    )
  ),

  // ===== Part 10: proof =====
  S(
    "10 Prove",
    "Baseline and freeze",
    [
      "Stage eight proves the plan on the real code. Two things happen first.",
      "The baseline: the original project is built once with its own build, and its full test suite is run. Tests that fail only sometimes are marked as flaky, and never counted against a plan.",
      "Then the freeze: before any test of a plan, DSARP records every recommended plan and a fingerprint of every input. This way nobody can adjust a plan after seeing the test results.",
    ],
    (p) => (
      <Chain
        p={p}
        a={0.1}
        b={0.85}
        items={[
          { t: "Prepare the build offline", s: "download dependencies once" },
          { t: "Baseline build + all tests", s: "failing tests re-run up to 3 times: flaky or really failing" },
          { t: "Coverage recorded", s: "which classes the tests actually run" },
          { t: "Freeze the plans", s: "steps + SHA-256 of every input, before any test", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 10 · Stage 8 · Verify" title="A fair test">
        <Like p={p} at={0.05}>sealing your prediction in an envelope before the match</Like>
        <List p={p} a={0.4} items={["Flaky tests never count against a plan", ["Frozen plans: no changing the answer after the test", "good"]]} />
      </Panel>
    )
  ),
  S(
    "10 Prove",
    "Apply and compile",
    [
      "Now each plan is applied to a clean copy of the code.",
      "The rewriter edits the source directly: it moves files, changes package lines, rewrites imports and class names everywhere, also in configuration files, and makes members public where needed.",
      "Then everything is compiled before and after. An error that was not there before was caused by the plan.",
    ],
    (p) => (
      <Chain
        p={p}
        a={0.1}
        b={0.9}
        items={[
          { t: "Clean git worktree", s: "the exact commit, a fresh copy per attempt" },
          { t: "Rewrite", s: "move files, package lines, imports, names in config files" },
          { t: "Extras", s: "make public, delete members, extract interfaces, compatibility stubs" },
          { t: "Compile before and after", s: "JDK compiler, errors compared by file and message" },
          { t: "New errors?", s: "caused by the plan → delta debugging", tone: "warn" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 10 · Stage 8 · Verify" title="Real edits, real compiler">
        <List p={p} a={0.15} items={["Also writes an OpenRewrite recipe and a patch", "Old public names can keep working through deprecated stubs", ["Only new errors count", "good"]]} />
      </Panel>
    )
  ),
  S(
    "10 Prove",
    "Delta debugging",
    [
      "If some steps break the compile, DSARP does not throw the whole plan away.",
      "Delta debugging splits the steps into halves and compiles each part, again and again, to find exactly which steps cause the errors.",
      "Then it keeps the largest set of steps that still compiles, adding them in plan order. The dropped steps are reported with their errors.",
    ],
    (p) => <DDmin p={p} ops={["move", "move", "import", "move", "delete", "move", "merge", "move"]} bad={[5]} />,
    (p) => (
      <Panel kicker="Part 10 · Stage 8 · Delta debugging" title="Find the step that breaks it">
        <Like p={p} at={0.05}>finding a blown fuse by switching off half the house at a time</Like>
        <List p={p} a={0.4} items={["ddmin (Zeller and Hildebrandt, 2002)", "At most 30 compiles", ["Keeps the largest part that compiles", "good"]]} />
      </Panel>
    )
  ),
  S(
    "10 Prove",
    "The step that creates a new smell",
    [
      "Sometimes the compiled code shows a new smell that the simulation did not predict. On Tika, every plan of the largest cycle group created one unexpected unstable dependency.",
      "So DSARP tries the plan without each step, starting with the last one, for up to eight compiler runs.",
      "The first step whose removal leaves no new smell, while the smell is still improved, is dropped. The rest of the plan goes on.",
    ],
    (p) => (
      <Chain
        p={p}
        a={0.25}
        b={0.9}
        items={[
          { t: "Compiled result: 1 new smell", s: "the simulation did not predict it", tone: "bad" },
          { t: "Without step 9", s: "still a new smell", tone: "bad" },
          { t: "Without step 8", s: "still a new smell", tone: "bad" },
          { t: "Without step 7", s: "no new smell, smell still improved", tone: "good" },
          { t: "Drop step 7, keep the rest", s: "recorded as dropped_for_new_smell", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 10 · Stage 8 · Smell culprit (0.18.6)" title="Drop only what hurts">
        <List
          p={p}
          a={0.15}
          items={[
            "Last step first: later steps build on earlier ones",
            "At most 8 compiler runs",
            ["The plan keeps its other steps", "good"],
            "The build's error lines are kept too: build.errors and build.log",
          ]}
        />
      </Panel>
    )
  ),
  S(
    "10 Prove",
    "Measure, build and test",
    [
      "Next, the smells are measured again on the compiled code. Did the target smell disappear, shrink, or stay? Are there new smells? And does this match what the simulation predicted?",
      "Then the project's own build runs, with the tests that can reach the changed classes, within two steps.",
      "Finally, safety gates: no new reflection lookups, and no old class names left in strings; the tests must really run the changed code; the patch must apply cleanly; and the public API changes are measured.",
      "Optionally, Arcan and Designite are run again on the new code to confirm.",
    ],
    (p) => (
      <Catalog
        p={p}
        cols={1}
        w={660}
        h={66}
        start={0.08}
        step={0.11}
        items={[
          { title: "Measure again", sub: "removed, reduced or unchanged? new smells? matches the prediction?", tone: "base" },
          { title: "Build and test", sub: "project's own build; tests within 2 hops of changed classes", tone: "base" },
          { title: "Reflection gate", sub: "no new lookups, no old class names in strings", tone: "warn" },
          { title: "Coverage gate", sub: "the tests must execute the changed classes", tone: "warn" },
          { title: "Patch and API gates", sub: "git apply --check · japicmp API changes within the limit", tone: "warn" },
          { title: "Original detectors", sub: "Arcan and Designite run again (optional)", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 10 · Stage 8 · Verify" title="Did it really work?">
        <List p={p} a={0.15} items={["Prediction vs measured result, every time", "Tests run before and after; real failures separated from flaky ones", ["Hidden breakage is caught by the gates", "good"]]} />
      </Panel>
    )
  ),
  S(
    "10 Prove",
    "Detector smells, one by one",
    [
      "Since version 0.17, verification also checks every detector smell that triage kept, one by one, on the compiled code.",
      "It uses the detector's own definition. A cycle is still present while its elements still form one cycle. Unstable and hub-like dependencies use the tool's rule, with the thresholds found on the original code. God components and feature concentration use Designite's rules.",
      "Each smell ends up removed, smaller, still present, or not reproduced, which means it was not found on the original compiled code either, so it is left out of the counts.",
      "A plan that removes or shrinks a detector smell of its group counts as reduced. One that removes all of them counts as removed.",
    ],
    (p) => (
      <Catalog
        p={p}
        cols={1}
        w={660}
        h={76}
        start={0.4}
        step={0.1}
        items={[
          { title: "Removed", sub: "no cycle left among its elements", tone: "good" },
          { title: "Smaller", sub: "the reported cycle is gone, a smaller one among some elements remains", tone: "cyan" },
          { title: "Present", sub: "still meets the detector's rule", tone: "bad" },
          { title: "Not reproduced", sub: "not found on the original compiled code: left out of the counts", tone: "muted" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 10 · Stage 8 · Detector smells (0.17)" title="Counted as the detectors count">
        <List
          p={p}
          a={0.1}
          step={0.12}
          items={[
            "Every kept Arcan and Designite smell, on the compiled code",
            "Cycles through test code are checked with the test code",
            "Recorded for the group and the whole repository",
            ["Report: detector smells removed by accepted fixes (of N checked)", "good"],
          ]}
        />
      </Panel>
    )
  ),
  S(
    "10 Prove",
    "Control runs",
    [
      "The baseline runs the whole test suite. But a test that passes there can fail when only a few tests run, because of shared state, or a resource another module builds.",
      "So when tests still fail after a change, even after the re-runs for flaky tests, DSARP runs the same build and the same tests on the unchanged code.",
      "Tests that fail there too were not broken by the change, and do not count against it.",
    ],
    (p) => (
      <Chain
        p={p}
        a={0.1}
        b={0.85}
        items={[
          { t: "Tests fail after the change", s: "also after up to 3 re-runs", tone: "bad" },
          { t: "Control run", s: "same build, same test selection, unchanged code", tone: "warn" },
          { t: "Also fails on unchanged code?", s: "then not caused by the change", tone: "good" },
          { t: "Only the rest counts", s: "recorded in build.control", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 10 · Stage 8 · Control runs (0.17)" title="Blame only the change">
        <List p={p} a={0.15} items={["Subset runs can fail for reasons unrelated to the plan", ["Control run on the unchanged code separates them", "good"], "--no-control-runs switches it off"]} />
      </Panel>
    )
  ),
  S(
    "10 Prove",
    "Grades",
    [
      "Every plan ends with a grade.",
      "Zero means there was no plan. One: it does not build. Two: it builds, but tests fail or did not run. Three: built and tested, but not accepted.",
      "Four a: accepted, the smell is reduced. Four b: accepted, the smell is removed by DSARP's measurement. Four c: removed, and the original tools agree.",
      "Accepted means: built with the project's build, tests that passed still pass, no new smell, the patch applies, and API breaks stay within the limit.",
      "If the recommended plan fails, up to three other acceptable plans are tried, in the planner's order. And every result is stored as a lesson for the next run.",
    ],
    (p) => (
      <Chain
        p={p}
        a={0.1}
        b={0.85}
        items={[
          { badge: "0", t: "Grade 0", s: "no plan", tone: "muted" },
          { badge: "1", t: "Grade 1", s: "does not build, or not built", tone: "bad" },
          { badge: "2", t: "Grade 2", s: "builds, but tests fail or did not run", tone: "bad" },
          { badge: "3", t: "Grade 3", s: "built and tested, not accepted", tone: "warn" },
          { badge: "4a", t: "Grade 4a", s: "accepted: smell reduced", tone: "good" },
          { badge: "4b", t: "Grade 4b", s: "accepted: smell removed", tone: "good" },
          { badge: "4c", t: "Grade 4c", s: "removed, confirmed by the original tools", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 10 · Stage 8 · Grades" title="From 0 to 4c">
        <List
          p={p}
          a={0.5}
          items={[
            "Accepted = builds, passing tests still pass, no new smell, patch applies, API within limit",
            "Fallback: up to 3 other plans, in the planner's order",
            ["Lessons stored: failed steps are avoided next time", "good"],
            "Combine: verified plans of many groups into one patch",
          ]}
        />
      </Panel>
    )
  ),

  // ===== Part 11: evaluation =====
  S(
    "11 Evaluate",
    "Is DSARP better?",
    [
      "Stage nine asks: is this approach actually better?",
      "DSARP's planner, the solver plus the search, is compared with alternatives that use the same map, the same steps and the same score.",
      "The solver alone. The search alone. A genetic algorithm, NSGA two. Random plans. A language model alone. And DSARP with fixed instead of learned weights.",
    ],
    (p) => (
      <Catalog
        p={p}
        start={0.15}
        step={0.08}
        items={[
          { title: "hybrid (DSARP)", sub: "solver + search seeded with solver plans", tone: "good", hl: true },
          { title: "solver only", sub: "constraint plans, best by score", tone: "base" },
          { title: "search only", sub: "tree search from an empty plan", tone: "purple" },
          { title: "NSGA-II", sub: "genetic algorithm, population 40", tone: "warn" },
          { title: "random", sub: "random step sets, same budget", tone: "muted" },
          { title: "language model only", sub: "one validated answer", tone: "cyan" },
          { title: "fixed affinity", sub: "ablation: no learned weights", tone: "new" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 11 · Stage 9 · Evaluate" title="A fair competition">
        <List p={p} a={0.2} items={["Same map, same candidate steps, same simulation", "Compared on score, verified grades and history", ["Shows what each part of DSARP adds", "good"]]} />
      </Panel>
    )
  ),
  S(
    "11 Evaluate",
    "How sure are we?",
    [
      "Then statistics. Every rate gets a 95 percent confidence interval.",
      "A placebo test: random plans of the same size go through exactly the same verification, to show DSARP is better than chance.",
      "A sensitivity test changes the score weights and thresholds, to see whether the recommendations are stable.",
      "A history check looks at later commits: did developers make the same moves themselves?",
      "And experts rate a sample of steps as sensible, questionable, or wrong.",
    ],
    (p) => (
      <Catalog
        p={p}
        cols={1}
        w={660}
        h={70}
        start={0.1}
        step={0.13}
        items={[
          { title: "Confidence intervals", sub: "Wilson 95% for every rate", tone: "base" },
          { title: "Placebo + McNemar test", sub: "random plans of the same size, same verification", tone: "purple" },
          { title: "Sensitivity", sub: "weights halved, doubled, zeroed; thresholds changed", tone: "warn" },
          { title: "History check", sub: "did developers later make the same move?", tone: "cyan" },
          { title: "Expert rating", sub: "sensible, questionable, wrong; agreement with kappa", tone: "good" },
        ]}
      />
    ),
    (p) => (
      <Panel kicker="Part 11 · Stage 9 · Evidence" title="Evidence for the thesis">
        <List p={p} a={0.15} items={["Better than random?", "Stable under other weights?", "Do developers agree?", ["One report.html for developers, too", "good"]]} />
      </Panel>
    )
  ),
  {
    chapter: "End",
    narration: [
      "That is DSARP in detail.",
      "It checks every smell against its own map of the code, groups and ranks them, learns where classes belong, builds plans with a solver and a search, rehearses every plan, picks the best with one clear score, writes the steps, and proves them on the real code.",
    ],
    render: (p) => ({
      center: (
        <div className="sv-titlecard" style={{ opacity: ease(seg(p, 0, 0.15)) }}>
          <div className="sv-kicker">In one sentence</div>
          <h2>Check · group · rank · learn · plan · rehearse · choose · explain · prove</h2>
          <p>Eight smell types · solver + tree search · one score · graded on real builds and tests</p>
        </div>
      ),
    }),
  },
];

export default function DetailedPlayer() {
  return <VideoPlayer scenes={SCENES} label="Narrated detailed explanation of DSARP: every smell, algorithm and how the best plan is chosen" renderVisual={(out) => out.visual || null} />;
}
