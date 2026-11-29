"use client";

import { useEffect, useRef, useState } from "react";
import C4Diagram from "./C4Diagram";
import { VIEWS, ROOT_VIEW, KIND_LABEL, pathTo } from "../data/c4";

const LEVEL_NAMES = ["System context", "Containers", "Components", "Code"];
const LEAVE_MS = 460;

function originOf(view, nodeId) {
  const n = view.nodes.find((x) => x.id === nodeId);
  if (!n) return "50% 50%";
  const [vw, vh] = view.viewBox;
  return ((n.x + n.w / 2) / vw) * 100 + "% " + ((n.y + n.h / 2) / vh) * 100 + "%";
}

function scaleFor(view, nodeId) {
  const n = view.nodes.find((x) => x.id === nodeId);
  if (!n) return 2.5;
  const [vw, vh] = view.viewBox;
  return Math.min(6, Math.max(2, Math.min(vw / n.w, vh / n.h) * 0.8));
}

function NodeDetail({ view, node, onPick, onOpen }) {
  const outgoing = view.edges.filter((e) => e.from === node.id);
  const incoming = view.edges.filter((e) => e.to === node.id);
  const title = (id) => (view.nodes.find((n) => n.id === id) || {}).title || id;
  return (
    <div className="detail" key={view.id + node.id}>
      <div className={"detail-kind kind-chip-" + node.kind}>{KIND_LABEL[node.kind]}</div>
      <h3>{node.title}</h3>
      {node.file && (
        <p className="detail-file">
          <span>{node.kind === "start" ? "Input" : node.kind === "end" ? "Output" : "File"}</span>
          {node.file}
        </p>
      )}
      {node.tech && <p className="detail-tech">{node.tech}</p>}
      {(node.kind === "class" || node.kind === "function") && node.subtitle && <p className="detail-tech">{node.subtitle}</p>}
      <p>{node.details}</p>
      {node.bullets && (
        <ul>
          {node.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}
      {node.members && !node.code && <pre className="code">{node.members.join("\n")}</pre>}
      {node.code && <pre className="code">{node.code}</pre>}
      {node.zoom && (
        <button className="btn btn-primary zoom-btn" onClick={() => onOpen(node)}>
          Go inside {node.title}
        </button>
      )}
      {(outgoing.length > 0 || incoming.length > 0) && (
        <div className="rels">
          <h4>Relationships</h4>
          {outgoing.map((e) => (
            <button key={"o" + e.to + e.label} className="rel" onClick={() => onPick(e.to)}>
              <span className="rel-dir">to</span> {title(e.to)}
              <span className="rel-label">{e.label}</span>
            </button>
          ))}
          {incoming.map((e) => (
            <button key={"i" + e.from + e.label} className="rel" onClick={() => onPick(e.from)}>
              <span className="rel-dir">from</span> {title(e.from)}
              <span className="rel-label">{e.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ViewOverview({ view, parentNode, onPick, onOpen }) {
  return (
    <div className="detail" key={"ov" + view.id}>
      <div className="detail-kind kind-chip-overview">You are inside</div>
      <h3>{parentNode ? parentNode.title : view.crumb}</h3>
      {parentNode && parentNode.details && <p>{parentNode.details}</p>}
      <h4 className="ov-head">Elements in this view ({view.nodes.length})</h4>
      {view.nodes.map((n) => (
        <button key={n.id} className="rel" onClick={() => (n.zoom ? onOpen(n) : onPick(n.id))}>
          {n.title}
          {n.zoom && <span className="rel-open">open +</span>}
          <span className="rel-label">{n.file || n.subtitle}</span>
        </button>
      ))}
    </div>
  );
}

export default function Explorer({ target }) {
  const [path, setPath] = useState(pathTo(ROOT_VIEW));
  const [selected, setSelected] = useState(VIEWS[ROOT_VIEW].defaultSelected);
  const [leave, setLeave] = useState(null);
  const [enter, setEnter] = useState({ cls: "enter-in", origin: "50% 50%" });
  const [playing, setPlaying] = useState(false);
  const [flowStep, setFlowStep] = useState(-1);
  const busy = useRef(false);

  const current = path[path.length - 1];
  const view = VIEWS[current.view];
  const prev = path.length > 1 ? VIEWS[path[path.length - 2].view] : null;
  const parentNode = prev ? prev.nodes.find((n) => n.id === current.from) : null;
  const node = selected ? view.nodes.find((n) => n.id === selected) : null;

  const stopFlow = () => {
    setPlaying(false);
    setFlowStep(-1);
  };

  const animateTo = (newPath, leaveStyle, enterState, newSelected) => {
    if (busy.current) return;
    busy.current = true;
    stopFlow();
    setLeave(leaveStyle);
    setTimeout(() => {
      setPath(newPath);
      setEnter(enterState);
      setSelected(newSelected);
      setLeave(null);
      busy.current = false;
    }, LEAVE_MS);
  };

  const openNode = (n) => {
    if (!n.zoom || !VIEWS[n.zoom]) {
      stopFlow();
      setSelected(n.id);
      return;
    }
    const child = VIEWS[n.zoom];
    animateTo(
      [...path, { view: child.id, from: n.id }],
      { cls: "leave", origin: originOf(view, n.id), scale: scaleFor(view, n.id) },
      { cls: "enter-in", origin: "50% 50%" },
      null
    );
  };

  const zoomOutTo = (idx) => {
    if (idx >= path.length - 1) return;
    const targetView = VIEWS[path[idx].view];
    const cameFrom = path[idx + 1].from;
    animateTo(
      path.slice(0, idx + 1),
      { cls: "leave", origin: "50% 50%", scale: 0.35 },
      { cls: "enter-out", origin: originOf(targetView, cameFrom), scale: scaleFor(targetView, cameFrom) },
      cameFrom
    );
  };

  // Navigation requested by the worked example.
  useEffect(() => {
    if (!target || !VIEWS[target.level]) return;
    setPlaying(false);
    setFlowStep(-1);
    setPath(pathTo(target.level));
    setEnter({ cls: "enter-in", origin: "50% 50%" });
    setSelected(target.node);
  }, [target]);

  // Animated data flow along the view's edges.
  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(
      () => {
        if (flowStep + 1 >= view.flow.length) {
          setPlaying(false);
          setFlowStep(-1);
          return;
        }
        const next = flowStep + 1;
        setFlowStep(next);
        setSelected(view.edges[view.flow[next]].to);
      },
      flowStep < 0 ? 150 : 1300
    );
    return () => clearTimeout(t);
  }, [playing, flowStep, view]);

  const activeEdge = playing && flowStep >= 0 ? view.flow[flowStep] : null;

  const levelIndex = (n) => {
    for (let i = path.length - 1; i >= 0; i--) if (VIEWS[path[i].view].number === n) return i;
    return 0;
  };

  const anim = leave || enter;
  const animStyle = leave
    ? { transformOrigin: leave.origin, "--to-scale": leave.scale }
    : { transformOrigin: enter.origin, "--from-scale": enter.scale || 0.4 };

  return (
    <section className="explorer" id="explorer">
      <div className="level-tabs" aria-label="C4 levels">
        {LEVEL_NAMES.map((name, i) => {
          const n = i + 1;
          const isCur = view.number === n;
          const reachable = n < view.number;
          return (
            <button
              key={name}
              className={"level-tab" + (isCur ? " is-active" : "") + (n > view.number ? " is-deeper" : "")}
              onClick={() => reachable && zoomOutTo(levelIndex(n))}
              disabled={!reachable && !isCur}
              title={n > view.number ? "Click a block marked 'open +' to go deeper" : ""}
            >
              <span className="level-num">{n}</span>
              <span>{name}</span>
            </button>
          );
        })}
      </div>

      <nav className="crumbs" aria-label="Zoom path">
        {path.map((p, i) => (
          <span key={p.view + i}>
            {i > 0 && <span className="crumb-sep">/</span>}
            <button className={"crumb" + (i === path.length - 1 ? " is-current" : "")} onClick={() => zoomOutTo(i)}>
              {VIEWS[p.view].crumb}
            </button>
          </span>
        ))}
      </nav>

      <div className="level-head">
        <div>
          <h2>
            Level {view.number}: {view.name}
            {path.length > 1 && <span className="level-of"> of {view.crumb}</span>}
          </h2>
          <p className="level-q">{view.question}</p>
        </div>
        <div className="level-actions">
          <button
            className="btn"
            onClick={() => {
              if (playing) stopFlow();
              else {
                setFlowStep(-1);
                setPlaying(true);
              }
            }}
          >
            {playing ? "Stop flow" : "Play data flow"}
          </button>
          {path.length > 1 && (
            <button className="btn" onClick={() => zoomOutTo(path.length - 2)}>
              Zoom out
            </button>
          )}
        </div>
      </div>
      <p className="level-intro">{view.intro}</p>

      <div className="explorer-grid">
        <div className="diagram-card">
          <div className="diagram-stage">
            <div key={view.id + "-" + path.length} className={"diagram-anim " + anim.cls} style={animStyle}>
              <C4Diagram level={view} selected={selected} onSelect={openNode} activeEdge={activeEdge} />
            </div>
          </div>
          {activeEdge !== null ? (
            <p className="diagram-hint flow-caption" key={"cap" + activeEdge}>
              <strong>{view.nodes.find((n) => n.id === view.edges[activeEdge].from).title}</strong>
              {" -> "}
              <strong>{view.nodes.find((n) => n.id === view.edges[activeEdge].to).title}</strong>
              {": " + view.edges[activeEdge].label}
            </p>
          ) : (
            <p className="diagram-hint">
              Click a block marked "open +" to go inside it. Click any other block to read what it does.
              {path.length > 1 ? " Use the path above or Zoom out to go back." : ""}
            </p>
          )}
        </div>
        <aside className="panel">
          {node ? (
            <NodeDetail view={view} node={node} onPick={(id) => { stopFlow(); setSelected(id); }} onOpen={openNode} />
          ) : (
            <ViewOverview view={view} parentNode={parentNode} onPick={(id) => { stopFlow(); setSelected(id); }} onOpen={openNode} />
          )}
        </aside>
      </div>
    </section>
  );
}
