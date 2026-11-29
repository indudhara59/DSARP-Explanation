"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import NavBar from "./NavBar";
import { STAGES } from "../data/stages";

const TOTAL_STEPS = STAGES.reduce((a, s) => a + s.steps.length, 0);
const TOTAL_POINTS = STAGES.reduce((a, s) => a + s.steps.reduce((b, x) => b + 1 + (x.sub ? x.sub.length : 0), 0), 0);

function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setVisible(true)),
      { rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
}

function Step({ step, index }) {
  const [ref, visible] = useReveal();
  return (
    <li ref={ref} className={"st-step reveal" + (visible ? " is-visible" : "")}>
      <span className="st-step-num">{index + 1}</span>
      <div className="st-step-body">
        <h4>{step.t}</h4>
        {step.d && <p>{step.d}</p>}
        {step.sub && (
          <ul>
            {step.sub.map((x) => (
              <li key={x} className={x.startsWith("  ") ? "is-nested" : ""}>
                {x.trim()}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

function StageSection({ stage, next, open, onToggle }) {
  const [ref, visible] = useReveal();
  return (
    <section id={stage.id} ref={ref} className={"st-section reveal" + (visible ? " is-visible" : "")} data-stage={stage.id}>
      <header className="st-head">
        <span className="st-num">{stage.num}</span>
        <div className="st-head-text">
          <p className="st-kicker">Stage {stage.num}</p>
          <h2>{stage.name}</h2>
          <p className="st-tagline">{stage.tagline}</p>
        </div>
        <button className="btn btn-ghost st-toggle" onClick={onToggle} aria-expanded={open}>
          {open ? "Collapse" : "Expand"}
        </button>
      </header>

      <div className="st-meta">
        <div className="st-meta-block">
          <h5>Commands</h5>
          <div className="chips">
            {stage.commands.map((c) => (
              <code key={c} className="chip chip-code">
                {c}
              </code>
            ))}
          </div>
        </div>
        <div className="st-meta-block">
          <h5>Source files</h5>
          <div className="chips">
            {stage.files.map((f) => (
              <code key={f} className="chip chip-file">
                {f}
              </code>
            ))}
          </div>
        </div>
      </div>

      <div className="st-io">
        <div className="st-io-card st-in">
          <h5>Reads</h5>
          <ul>
            {stage.inputs.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="st-io-arrow" aria-hidden="true">
          <span />
        </div>
        <div className="st-io-card st-out">
          <h5>Writes</h5>
          <ul>
            {stage.outputs.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>

      {open && (
        <div className="st-detail">
          <h3 className="st-sub-title">Step by step ({stage.steps.length} steps)</h3>
          <ol className="st-steps">
            {stage.steps.map((s, i) => (
              <Step key={s.t} step={s} index={i} />
            ))}
          </ol>

          <div className="st-facts">
            {stage.rules && stage.rules.length > 0 && (
              <div className="st-fact-card">
                <h5>Rules, constants and defaults</h5>
                <table>
                  <tbody>
                    {stage.rules.map(([k, v, w]) => (
                      <tr key={k}>
                        <th>{k}</th>
                        <td>
                          <code>{v}</code>
                          <span className="st-where">{w}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {stage.formulas && (
              <div className="st-fact-card">
                <h5>Formulas</h5>
                {stage.formulas.map((f) => (
                  <pre key={f} className="code">
                    {f}
                  </pre>
                ))}
              </div>
            )}
            {stage.options && stage.options.length > 0 && (
              <div className="st-fact-card st-wide">
                <h5>Run it</h5>
                {stage.options.map((o) => (
                  <pre key={o} className="code">
                    {o}
                  </pre>
                ))}
              </div>
            )}
          </div>

          {stage.watch && stage.watch.length > 0 && (
            <div className="st-watch">
              <h5>Watch out</h5>
              <ul>
                {stage.watch.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <footer className="st-foot">
        <Link href={"/#view=" + stage.view} className="btn">
          See it in the C4 diagram
        </Link>
        {next && (
          <a href={"#" + next.id} className="btn btn-ghost">
            Next: stage {next.num}, {next.name}
          </a>
        )}
      </footer>
    </section>
  );
}

export default function StagesPage() {
  const [active, setActive] = useState(STAGES[0].id);
  const [closed, setClosed] = useState({});
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
      let cur = STAGES[0].id;
      for (const s of STAGES) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < 180) cur = s.id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const strip = document.querySelector(".st-strip");
    const chip = document.querySelector('.st-strip a[data-id="' + active + '"]');
    if (strip && chip) {
      const left = chip.offsetLeft - strip.clientWidth / 2 + chip.clientWidth / 2;
      strip.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    }
  }, [active]);

  const allOpen = Object.values(closed).every((v) => !v);

  return (
    <>
      <NavBar active="stages" />
      <main className="stages-main">
        <header className="hero hero-small">
          <div className="hero-inner">
            <p className="eyebrow">Stages in depth</p>
            <h1>Every stage of DSARP, step by step</h1>
            <p className="lead">
              From checking out one commit to the evidence for the thesis: what each stage reads, every step it takes in
              order, the rules and constants it uses, the files it writes and how to run it. Written from the source code
              of the DSARP repository.
            </p>
            <div className="chips">
              <span className="chip">{STAGES.length} stages</span>
              <span className="chip">{TOTAL_STEPS} steps</span>
              <span className="chip">{TOTAL_POINTS} detailed points</span>
            </div>
          </div>
        </header>

        <div className="st-strip-wrap">
          <nav className="st-strip" aria-label="Stages">
            {STAGES.map((s) => (
              <a key={s.id} href={"#" + s.id} data-id={s.id} className={"st-chip" + (active === s.id ? " is-active" : "")}>
                <span className="st-chip-num">{s.num}</span>
                <span className="st-chip-name">{s.name}</span>
              </a>
            ))}
            <button
              className="st-chip st-chip-toggle"
              onClick={() => setClosed(allOpen ? Object.fromEntries(STAGES.map((s) => [s.id, true])) : {})}
            >
              {allOpen ? "Collapse all" : "Expand all"}
            </button>
          </nav>
          <div className="st-progress">
            <span style={{ transform: "scaleX(" + progress + ")" }} />
          </div>
        </div>

        <div className="st-list">
          {STAGES.map((s, i) => (
            <StageSection
              key={s.id}
              stage={s}
              next={STAGES[i + 1]}
              open={!closed[s.id]}
              onToggle={() => setClosed({ ...closed, [s.id]: !closed[s.id] })}
            />
          ))}
        </div>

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
