"use client";

import { useEffect, useState } from "react";
import { EXAMPLE } from "../data/example";

const PARSER_DOTS = [[70, 120], [130, 120], [190, 120], [70, 180], [130, 180], [70, 235], [130, 235]];
const METADATA_DOTS = [[410, 120], [470, 120], [530, 120], [470, 180], [530, 180], [530, 235]];
const HINTS_FROM = [410, 235];
const HINTS_TO = [190, 235];

function Scene({ step }) {
  const i = step;
  const ids = EXAMPLE.steps.map((s) => s.id);
  const at = (id) => i >= ids.indexOf(id);
  const showClasses = at("s2");
  const grouped = at("s3") && !at("s8");
  const planned = at("s5a") && !at("s8");
  const moved = at("s8");
  const simulatedGone = at("s6") && !at("s8");
  const cycle = !moved;

  return (
    <svg className="scene" viewBox="0 0 600 360" role="img" aria-label="Packages parser and metadata with their dependencies">
      <defs>
        <marker id="scene-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>

      <rect className={"sc-group" + (grouped ? " is-on" : "")} x="8" y="18" width="584" height="266" rx="18" />
      {grouped && (
        <text className="sc-group-label" x="300" y="12" textAnchor="middle">
          group C-pac-1a2b3c4d / priority 1.23 / rank 1
        </text>
      )}

      <g className="sc-pkg">
        <rect x="20" y="40" width="230" height="230" rx="12" />
        <text x="135" y="66" textAnchor="middle">org.apache.tika.parser</text>
      </g>
      <g className="sc-pkg">
        <rect x="350" y="40" width="230" height="230" rx="12" />
        <text x="465" y="66" textAnchor="middle">org.apache.tika.metadata</text>
      </g>

      <g className={"sc-pkg sc-neighbour" + (at("s3") ? " is-on" : "")}>
        <rect x="350" y="296" width="230" height="50" rx="10" />
        <text x="465" y="326" textAnchor="middle">tika.mime (neighbour)</text>
      </g>

      <line className="sc-edge sc-heavy" x1="252" y1="120" x2="346" y2="120" markerEnd="url(#scene-arrow)" />
      {showClasses && <text className="sc-weight" x="300" y="108" textAnchor="middle">w = 140</text>}

      <line
        className={"sc-edge sc-back" + (simulatedGone ? " is-simulated" : "") + (moved ? " is-gone" : "")}
        x1="396"
        y1="235"
        x2="254"
        y2="235"
        markerEnd="url(#scene-arrow)"
      />
      {showClasses && !moved && (
        <text className="sc-weight sc-weight-back" x="300" y="223" textAnchor="middle">
          {simulatedGone ? "cut" : "w = 3"}
        </text>
      )}

      {showClasses &&
        PARSER_DOTS.map(([x, y], k) => <circle key={"p" + k} className="sc-dot" cx={x} cy={y} r="11" style={{ animationDelay: k * 40 + "ms" }} />)}
      {showClasses &&
        METADATA_DOTS.map(([x, y], k) => <circle key={"m" + k} className="sc-dot" cx={x} cy={y} r="11" style={{ animationDelay: k * 40 + "ms" }} />)}

      {at("s4") && !moved && (
        <g className="sc-affinity">
          <path d="M410 235 Q300 300 190 120" />
          <path d="M410 235 Q300 290 130 180" />
          <path d="M410 235 Q300 280 70 235" />
        </g>
      )}

      {planned && <circle className="sc-ghost" cx={HINTS_TO[0]} cy={HINTS_TO[1]} r="13" />}

      {showClasses && (
        <g
          className={"sc-hints" + (at("s4") && !moved ? " is-pulse" : "") + (moved ? " is-moved" : "")}
          style={{ transform: moved ? `translate(${HINTS_TO[0] - HINTS_FROM[0]}px, 0px)` : "translate(0px, 0px)" }}
        >
          <circle cx={HINTS_FROM[0]} cy={HINTS_FROM[1]} r="13" />
          <text x={HINTS_FROM[0]} y={HINTS_FROM[1] + 30} textAnchor="middle">ParserHints</text>
        </g>
      )}

      {i <= 1 && (
        <g className="sc-badges">
          {i === 0 ? (
            <>
              <g className="sc-badge bad">
                <rect x="60" y="300" width="150" height="30" rx="15" />
                <text x="135" y="320" textAnchor="middle">Arcan: cycle</text>
              </g>
              <g className="sc-badge bad">
                <rect x="390" y="300" width="150" height="30" rx="15" />
                <text x="465" y="320" textAnchor="middle">Designite: cycle</text>
              </g>
            </>
          ) : (
            <g className="sc-badge bad">
              <rect x="165" y="300" width="270" height="30" rx="15" />
              <text x="300" y="320" textAnchor="middle">1 smell, confirmed by both tools</text>
            </g>
          )}
        </g>
      )}

      {cycle && i >= 2 && !at("s3") && (
        <g className="sc-badge bad">
          <rect x="60" y="300" width="150" height="30" rx="15" />
          <text x="135" y="320" textAnchor="middle">cycle closed by 1 class</text>
        </g>
      )}
      {moved && (
        <g className="sc-badge good">
          <rect x="40" y="300" width="190" height="30" rx="15" />
          <text x="135" y="320" textAnchor="middle">no cycle, grade 4c</text>
        </g>
      )}
    </svg>
  );
}

function Bars({ bars }) {
  const max = Math.max(...bars.map((b) => Math.abs(b[1])));
  return (
    <div className="bars">
      {bars.map(([label, v], k) => (
        <div className="bar-row" key={label}>
          <span className="bar-label">{label}</span>
          <span className="bar-track">
            <span
              className={"bar-fill" + (v < 0 ? " neg" : "")}
              style={{ width: (Math.abs(v) / max) * 100 + "%", animationDelay: k * 120 + "ms" }}
            />
          </span>
          <span className="bar-value">{v.toFixed(Math.abs(v) < 0.1 && v !== 0 ? 3 : 2)}</span>
        </div>
      ))}
    </div>
  );
}

function StepBody({ s }) {
  return (
    <div className="step-body" key={s.id}>
      <div className="step-stage">
        {s.stage} / {s.name}
      </div>
      <h3>{s.headline}</h3>
      {s.text && <p>{s.text}</p>}
      {s.facts && (
        <dl className="facts">
          {s.facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {s.bars && <Bars bars={s.bars} />}
      {s.score && <pre className="code">{s.score}</pre>}
      {s.plans && (
        <table className="plans">
          <thead>
            <tr>
              <th>Plan</th>
              <th>Smell left</th>
              <th>Steps</th>
            </tr>
          </thead>
          <tbody>
            {s.plans.map((p) => (
              <tr key={p[0]} className={p[0] === "most_removed" ? "is-best" : ""}>
                <td>{p[0]}</td>
                <td>{p[1]}</td>
                <td>{p[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {s.report && (
        <div className="report-card">
          {s.report.map(([k, v]) => (
            <div key={k} className="report-row">
              <span className="report-key">{k}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
      )}
      {s.checks && (
        <ul className="checks">
          {s.checks.map((c, k) => (
            <li key={c} style={{ animationDelay: k * 260 + "ms" }}>
              {c}
            </li>
          ))}
        </ul>
      )}
      {s.grade && (
        <div className="grade" style={{ animationDelay: s.checks.length * 260 + "ms" }}>
          Grade {s.grade}: accepted fix, smell removed, detectors agree
        </div>
      )}
    </div>
  );
}

export default function Walkthrough({ onLocate }) {
  const steps = EXAMPLE.steps;
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    if (!auto) return undefined;
    const t = setTimeout(() => {
      if (i + 1 >= steps.length) setAuto(false);
      else setI(i + 1);
    }, steps[i].checks ? 4600 : 4200);
    return () => clearTimeout(t);
  }, [auto, i, steps]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      const box = document.getElementById("example");
      if (!box) return;
      const r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      if (e.key === "ArrowRight") setI((v) => Math.min(steps.length - 1, v + 1));
      if (e.key === "ArrowLeft") setI((v) => Math.max(0, v - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steps.length]);

  const s = steps[i];

  return (
    <section className="walk" id="example">
      <h2>{EXAMPLE.title}</h2>
      <p className="muted">{EXAMPLE.note}</p>

      <div className="stepper" role="tablist" aria-label="Pipeline stages">
        {steps.map((st, k) => (
          <button
            key={st.id}
            role="tab"
            aria-selected={k === i}
            className={"step-pill" + (k === i ? " is-active" : "") + (k < i ? " is-done" : "")}
            onClick={() => {
              setAuto(false);
              setI(k);
            }}
          >
            <span className="step-pill-stage">{st.stage.replace("Stage ", "")}</span>
            <span className="step-pill-name">{st.name}</span>
          </button>
        ))}
      </div>
      <div className="progress">
        <span style={{ width: ((i + 1) / steps.length) * 100 + "%" }} />
      </div>

      <div className="walk-grid">
        <div className="scene-card">
          <Scene step={i} />
        </div>
        <div className="walk-panel">
          <StepBody s={s} />
          <div className="walk-controls">
            <button className="btn" disabled={i === 0} onClick={() => { setAuto(false); setI(i - 1); }}>
              Previous
            </button>
            <button className="btn btn-primary" onClick={() => { if (i === steps.length - 1 && !auto) setI(0); setAuto(!auto); }}>
              {auto ? "Pause" : i === steps.length - 1 ? "Replay" : "Auto play"}
            </button>
            <button className="btn" disabled={i === steps.length - 1} onClick={() => { setAuto(false); setI(i + 1); }}>
              Next
            </button>
            <button className="btn btn-ghost" onClick={() => onLocate({ level: s.level, node: s.node, t: Date.now() })}>
              Show in the C4 diagram
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
