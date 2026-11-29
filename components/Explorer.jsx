"use client";

import { useEffect, useState } from "react";
import C4Diagram from "./C4Diagram";
import { LEVELS, KIND_LABEL } from "../data/c4";

function DetailPanel({ level, node, onSelect, onZoom }) {
  if (!node) return null;
  const outgoing = level.edges.filter((e) => e.from === node.id);
  const incoming = level.edges.filter((e) => e.to === node.id);
  const title = (id) => (level.nodes.find((n) => n.id === id) || {}).title || id;
  return (
    <div className="detail" key={level.id + node.id}>
      <div className={"detail-kind kind-chip-" + node.kind}>{KIND_LABEL[node.kind]}</div>
      <h3>{node.title}</h3>
      {node.tech && <p className="detail-tech">{node.tech}</p>}
      {!node.tech && node.subtitle && node.kind === "class" && <p className="detail-tech">{node.subtitle}</p>}
      <p>{node.details}</p>
      {node.bullets && (
        <ul>
          {node.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}
      {node.code && <pre className="code">{node.code}</pre>}
      {(outgoing.length > 0 || incoming.length > 0) && (
        <div className="rels">
          <h4>Relationships</h4>
          {outgoing.map((e) => (
            <button key={"o" + e.to + e.label} className="rel" onClick={() => onSelect(e.to)}>
              <span className="rel-dir">to</span> {title(e.to)}
              <span className="rel-label">{e.label}</span>
            </button>
          ))}
          {incoming.map((e) => (
            <button key={"i" + e.from + e.label} className="rel" onClick={() => onSelect(e.from)}>
              <span className="rel-dir">from</span> {title(e.from)}
              <span className="rel-label">{e.label}</span>
            </button>
          ))}
        </div>
      )}
      {node.zoom && (
        <button className="btn btn-primary zoom-btn" onClick={() => onZoom(node.zoom)}>
          Zoom in to {LEVELS.find((l) => l.id === node.zoom).name.toLowerCase()}
        </button>
      )}
    </div>
  );
}

export default function Explorer({ target }) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [selected, setSelected] = useState(LEVELS[0].defaultSelected);
  const [playing, setPlaying] = useState(false);
  const [flowStep, setFlowStep] = useState(-1);

  const level = LEVELS[levelIdx];
  const node = level.nodes.find((n) => n.id === selected);

  const goLevel = (idx, sel) => {
    setLevelIdx(idx);
    setSelected(sel || LEVELS[idx].defaultSelected);
    setPlaying(false);
    setFlowStep(-1);
  };

  // External navigation from the worked example.
  useEffect(() => {
    if (!target) return;
    const idx = LEVELS.findIndex((l) => l.id === target.level);
    if (idx >= 0) goLevel(idx, target.node);
  }, [target]);

  // Animated data flow.
  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => {
      if (flowStep + 1 >= level.flow.length) {
        setPlaying(false);
        setFlowStep(-1);
        return;
      }
      const next = flowStep + 1;
      setFlowStep(next);
      setSelected(level.edges[level.flow[next]].to);
    }, flowStep < 0 ? 150 : 1300);
    return () => clearTimeout(t);
  }, [playing, flowStep, level]);

  const activeEdge = playing && flowStep >= 0 ? level.flow[flowStep] : null;

  return (
    <section className="explorer" id="explorer">
      <div className="level-tabs" role="tablist" aria-label="C4 levels">
        {LEVELS.map((l, i) => (
          <button
            key={l.id}
            role="tab"
            aria-selected={i === levelIdx}
            className={"level-tab" + (i === levelIdx ? " is-active" : "")}
            onClick={() => goLevel(i)}
          >
            <span className="level-num">{l.number}</span>
            <span>{l.name}</span>
          </button>
        ))}
      </div>

      <nav className="crumbs" aria-label="Zoom path">
        {LEVELS.slice(0, levelIdx + 1).map((l, i) => (
          <span key={l.id}>
            {i > 0 && <span className="crumb-sep">/</span>}
            <button className={"crumb" + (i === levelIdx ? " is-current" : "")} onClick={() => goLevel(i)}>
              {l.name}
            </button>
          </span>
        ))}
      </nav>

      <div className="level-head">
        <div>
          <h2>
            Level {level.number}: {level.name}
          </h2>
          <p className="level-q">{level.question}</p>
        </div>
        <div className="level-actions">
          <button
            className="btn"
            onClick={() => {
              if (playing) {
                setPlaying(false);
                setFlowStep(-1);
              } else {
                setFlowStep(-1);
                setPlaying(true);
              }
            }}
          >
            {playing ? "Stop flow" : "Play data flow"}
          </button>
          {levelIdx > 0 && (
            <button className="btn" onClick={() => goLevel(levelIdx - 1)}>
              Zoom out
            </button>
          )}
        </div>
      </div>
      <p className="level-intro">{level.intro}</p>

      <div className="explorer-grid">
        <div className="diagram-card zoom-enter" key={level.id}>
          <C4Diagram level={level} selected={selected} onSelect={(id) => { setPlaying(false); setFlowStep(-1); setSelected(id); }} activeEdge={activeEdge} />
          {activeEdge !== null ? (
            <p className="diagram-hint flow-caption" key={"cap" + activeEdge}>
              <strong>{level.nodes.find((n) => n.id === level.edges[activeEdge].from).title}</strong>
              {" -> "}
              <strong>{level.nodes.find((n) => n.id === level.edges[activeEdge].to).title}</strong>
              {": " + level.edges[activeEdge].label}
            </p>
          ) : (
            <p className="diagram-hint">Click any box to see what it does. Boxes marked "zoom +" open the next level.</p>
          )}
        </div>
        <aside className="panel">
          <DetailPanel
            level={level}
            node={node}
            onSelect={setSelected}
            onZoom={(id) => goLevel(LEVELS.findIndex((l) => l.id === id))}
          />
        </aside>
      </div>
    </section>
  );
}
