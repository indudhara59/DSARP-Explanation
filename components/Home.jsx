"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import NavBar from "./NavBar";
import Explorer from "./Explorer";
import Walkthrough from "./Walkthrough";

const DECISIONS = [
  {
    title: "Solver first, search second",
    text: "A mixed-integer model (CP-SAT or HiGHS) gives optimal, explainable plans for most groups. Monte Carlo tree search only starts when the solver cannot produce a safe plan, and it starts from the solver's best plan.",
  },
  {
    title: "Learned, not hand-set, placement",
    text: "Where a class belongs is learned per repository from its own structure, co-changes and past developer moves. The model has six inspectable weights and beats fixed weights on Tika, Struts and Karaf.",
  },
  {
    title: "Language model at the edges",
    text: "The open-weight model may only pick actions from a numbered candidate list, reject plans in review, or write summaries that are checked for invented names. It never decides on its own.",
  },
  {
    title: "Real code is the judge",
    text: "Every recommended plan is applied, compiled, tested and re-analysed. Plans are frozen with a hash before verification, so results cannot be cherry-picked.",
  },
];

const GRADES = [
  ["0", "No plan"],
  ["1", "Does not build"],
  ["2", "Builds, but tests fail, time out, or no test runs the change"],
  ["3", "Builds and tests pass, but no improvement or unsafe"],
  ["4a", "Accepted fix, smell reduced"],
  ["4b", "Accepted fix, smell removed (DSARP's own detection)"],
  ["4c", "Accepted fix, smell removed, Arcan and Designite agree"],
];

const C4_LEVELS = [
  ["1", "System context", "DSARP as one box, its users and the outside systems."],
  ["2", "Containers", "The runnable parts: web interface, CLI, pipeline core, Java extractor, file store, Slurm jobs."],
  ["3", "Components", "The modules inside the pipeline core, one per stage."],
  ["4", "Code", "The classes that plan refactorings and the formulas they implement."],
];

export default function Home() {
  const [target, setTarget] = useState(null);

  // Deep link from the stages page: /#view=<view id>
  useEffect(() => {
    const m = window.location.hash.match(/^#view=([\w-]+)/);
    if (!m) return;
    setTarget({ level: m[1], node: null, t: Date.now() });
    setTimeout(() => {
      const el = document.getElementById("explorer");
      if (el) el.scrollIntoView({ block: "start" });
    }, 50);
  }, []);

  const locate = (t) => {
    setTarget(t);
    const el = document.getElementById("explorer");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
    <NavBar active="architecture" />
    <main>
      <header className="hero">
        <div className="hero-inner">
          <p className="eyebrow">Architecture explained with the C4 model</p>
          <h1>DSARP: architectural smell refactoring planner</h1>
          <p className="lead">
            DSARP takes the smells that Arcan and Designite report for a Java repository at any commit and turns them
            into verified, step-by-step refactoring plans: which class moves, from which package to which package, and
            exactly how. This page explains the system from the outside in, then follows one real-looking smell through
            all ten pipeline stages.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#explorer">Explore the architecture</a>
            <a className="btn" href="#example">Follow the example</a>
            <Link className="btn" href="/stages">Every stage in depth</Link>
          </div>
          <div className="chips">
            <span className="chip">Stages 0 to 9</span>
            <span className="chip">CP-SAT / HiGHS + MCTS</span>
            <span className="chip">Learned affinity</span>
            <span className="chip">Verified on real builds</span>
            <span className="chip">Runs on Noctua 2</span>
          </div>
        </div>
      </header>

      <section className="c4-legend">
        <h2>How to read this page</h2>
        <p className="muted">
          The C4 model describes software at four zoom levels. Start at level 1 and click a block marked "open +" to go
          inside it: DSARP opens its containers, a container opens its components, and a component opens its classes
          and functions. Use the path above the diagram to zoom back out.
        </p>
        <div className="legend-grid">
          {C4_LEVELS.map(([n, name, text]) => (
            <div className="legend-card" key={n}>
              <span className="level-num">{n}</span>
              <div>
                <strong>{name}</strong>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="key">
          <span><i className="sw sw-person" /> Person</span>
          <span><i className="sw sw-system" /> DSARP</span>
          <span><i className="sw sw-container" /> Container</span>
          <span><i className="sw sw-component" /> Component</span>
          <span><i className="sw sw-class" /> Class</span>
          <span><i className="sw sw-external" /> External system</span>
        </div>
      </section>

      <Explorer target={target} />

      <Walkthrough onLocate={locate} />

      <section className="decisions">
        <h2>Key design decisions</h2>
        <div className="decision-grid">
          {DECISIONS.map((d) => (
            <div className="decision" key={d.title}>
              <h3>{d.title}</h3>
              <p>{d.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grades">
        <h2>How a plan is graded after verification</h2>
        <div className="grade-list">
          {GRADES.map(([g, t]) => (
            <div className={"grade-row g-" + g} key={g}>
              <span className="grade-badge">{g}</span>
              <span>{t}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <p>
          Source code: <a href="https://github.com/indudhara59/DSARP">github.com/indudhara59/DSARP</a>. Master's
          project, Paderborn University.
        </p>
      </footer>
    </main>
    </>
  );
}
