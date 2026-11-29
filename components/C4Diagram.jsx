"use client";

import { useEffect, useMemo, useRef } from "react";
import { edgePoints, pathD, labelPos } from "./geometry";
import { KIND_LABEL } from "../data/c4";

function FlowDot({ d }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && typeof ref.current.beginElement === "function") {
      try {
        ref.current.beginElement();
      } catch (e) {
        /* older browsers: the dot simply stays hidden */
      }
    }
  }, [d]);
  return (
    <circle r="6" className="flow-dot">
      <animateMotion ref={ref} dur="1s" begin="indefinite" fill="freeze" path={d} />
    </circle>
  );
}

function wrapWords(text, maxChars) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  words.forEach((w) => {
    const next = line ? line + " " + w : w;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = w;
    } else {
      line = next;
    }
  });
  if (line) lines.push(line);
  return lines;
}

// Split a path list into at most `maxLines` lines that fit `maxChars`.
function fitLines(text, maxChars, maxLines) {
  if (!text) return [];
  if (text.length <= maxChars) return [text];
  const parts = text.split(/(?<=,)\s+|\s{2,}/);
  const lines = [];
  let line = "";
  parts.forEach((p) => {
    const next = line ? line + " " + p : p;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = p;
    } else {
      line = next;
    }
  });
  if (line) lines.push(line);
  const out = lines.slice(0, maxLines).map((l) => (l.length > maxChars ? l.slice(0, maxChars - 1) + "\u2026" : l));
  if (lines.length > maxLines) out[maxLines - 1] = out[maxLines - 1].slice(0, maxChars - 1) + "\u2026";
  return out;
}

function NodeBox({ node, index, selected, dimmed, onSelect }) {
  const cx = node.x + node.w / 2;
  const isClass = node.kind === "class" || node.kind === "function";
  const isTerminal = node.kind === "start" || node.kind === "end";
  const handleKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(node);
    }
  };

  let body;
  if (isTerminal) {
    const lines = fitLines(node.file, Math.floor((node.w - 40) / 6.3), 2);
    const top = node.y + node.h / 2 - (lines.length > 1 ? 14 : 8);
    body = (
      <>
        <text className="c4-title" x={cx} y={top} textAnchor="middle">
          {node.title}
        </text>
        {lines.map((l, k) => (
          <text key={l} className="c4-file" x={cx} y={top + 18 + k * 14} textAnchor="middle">
            {l}
          </text>
        ))}
      </>
    );
  } else if (isClass) {
    const lines = node.file ? fitLines(node.file, Math.floor((node.w - 16) / 6.1), 2) : [node.subtitle];
    const divY = node.y + 34 + lines.length * 13;
    body = (
      <>
        <text className="c4-title" x={cx} y={node.y + 20} textAnchor="middle">
          {node.title}
        </text>
        {lines.map((l, k) => (
          <text key={l} className={node.file ? "c4-file" : "c4-sub"} x={cx} y={node.y + 37 + k * 13} textAnchor="middle">
            {l}
          </text>
        ))}
        <line className="c4-divider" x1={node.x} x2={node.x + node.w} y1={divY} y2={divY} />
        {(node.members || []).map((m, k) => (
          <text key={m} className="c4-member" x={node.x + 12} y={divY + 20 + k * 18}>
            {m}
          </text>
        ))}
      </>
    );
  } else if (node.file) {
    const fileLines = fitLines(node.file, Math.floor((node.w - 14) / 6.2), 2);
    body = (
      <>
        <text className="c4-title" x={cx} y={node.y + 24} textAnchor="middle">
          {node.title}
        </text>
        <text className="c4-kind" x={cx} y={node.y + 40} textAnchor="middle">
          [{KIND_LABEL[node.kind]}]
        </text>
        {wrapWords(node.subtitle || "", Math.floor(node.w / 7.2)).slice(0, 1).map((l) => (
          <text key={l} className="c4-sub" x={cx} y={node.y + 57} textAnchor="middle">
            {l}
          </text>
        ))}
        {fileLines.map((l, k) => (
          <text key={l} className="c4-file" x={cx} y={node.y + 79 + k * 13} textAnchor="middle">
            {l}
          </text>
        ))}
      </>
    );
  } else {
    body = (
      <>
        <text className="c4-title" x={cx} y={node.y + node.h / 2 - 14} textAnchor="middle">
          {node.title}
        </text>
        <text className="c4-kind" x={cx} y={node.y + node.h / 2 + 4} textAnchor="middle">
          [{KIND_LABEL[node.kind]}]
        </text>
        {wrapWords(node.subtitle || "", Math.floor(node.w / 7.2)).slice(0, 1).map((l) => (
          <text key={l} className="c4-sub" x={cx} y={node.y + node.h / 2 + 22} textAnchor="middle">
            {l}
          </text>
        ))}
      </>
    );
  }

  return (
    <g
      className={
        "c4-node kind-" + node.kind + (node.zoom ? " has-zoom" : "") + (selected ? " is-selected" : "") + (dimmed ? " is-dimmed" : "")
      }
      style={{ animationDelay: index * 45 + "ms" }}
      onClick={() => onSelect(node)}
      onKeyDown={handleKey}
      role="button"
      tabIndex={0}
      aria-label={node.title + ", " + KIND_LABEL[node.kind] + (node.zoom ? ", click to go inside" : "")}
    >
      <rect
        className="c4-box"
        x={node.x}
        y={node.y}
        width={node.w}
        height={node.h}
        rx={isTerminal ? node.h / 2 : node.kind === "person" ? 18 : 8}
      />
      {node.kind === "store" && (
        <path className="c4-store-line" d={`M${node.x} ${node.y + 10} Q${cx} ${node.y + 22} ${node.x + node.w} ${node.y + 10}`} />
      )}
      {node.zoom && (
        <text
          className="c4-zoom-hint"
          x={node.x + node.w - 8}
          y={isClass ? node.y + 14 : node.y + node.h - 7}
          textAnchor="end"
        >
          open +
        </text>
      )}
      {body}
    </g>
  );
}

export default function C4Diagram({ level, selected, onSelect, activeEdge }) {
  const byId = useMemo(() => Object.fromEntries(level.nodes.map((n) => [n.id, n])), [level]);
  const [vw, vh] = level.viewBox;

  const edges = level.edges.map((e, i) => {
    const pts = edgePoints(e, byId);
    const lw = e.label.length * 6.3 + 16;
    const lp = labelPos(e, pts);
    const fits =
      e.lx !== undefined ||
      !level.nodes.some(
        (n) => lp[0] + lw / 2 > n.x && lp[0] - lw / 2 < n.x + n.w && lp[1] + 11 > n.y && lp[1] - 11 < n.y + n.h
      );
    return { ...e, i, pts, d: pathD(pts), lp, lw, fits };
  });

  const related = new Set();
  edges.forEach((e) => {
    if (e.from === selected || e.to === selected) {
      related.add(e.from);
      related.add(e.to);
    }
  });
  const active = activeEdge !== null && activeEdge !== undefined ? edges[activeEdge] : null;

  return (
    <svg
      className="c4-svg"
      viewBox={`0 0 ${vw} ${vh}`}
      role="img"
      aria-label={"C4 " + level.name + " diagram of DSARP"}
    >
      <defs>
        <marker id={"arrow-" + level.id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>

      {level.boundary && (
        <g className="c4-boundary">
          <rect x={level.boundary.x} y={level.boundary.y} width={level.boundary.w} height={level.boundary.h} rx="14" />
          <text x={level.boundary.x + 14} y={level.boundary.y + level.boundary.h - 12}>
            {level.boundary.label}
          </text>
        </g>
      )}

      {edges.map((e) => {
        const isRel = e.from === selected || e.to === selected;
        const isActive = active && active.i === e.i;
        return (
          <path
            key={"e" + e.i}
            d={e.d}
            className={"c4-edge" + (isRel ? " is-related" : "") + (isActive ? " is-active" : "")}
            markerEnd={`url(#arrow-${level.id})`}
          />
        );
      })}

      {level.nodes.map((n, i) => (
        <NodeBox
          key={n.id}
          node={n}
          index={i}
          selected={n.id === selected}
          dimmed={selected && related.size > 0 && !related.has(n.id) && n.id !== selected}
          onSelect={onSelect}
        />
      ))}

      {active && <FlowDot key={"dot" + active.i} d={active.d} />}

      {edges
        .filter((e) => e.fits && (active ? active.i === e.i : e.from === selected || e.to === selected))
        .map((e) => {
          const w = e.lw;
          return (
            <g key={"l" + e.i} className="c4-edge-label">
              <rect x={e.lp[0] - w / 2} y={e.lp[1] - 11} width={w} height={22} rx="11" />
              <text x={e.lp[0]} y={e.lp[1] + 4} textAnchor="middle">
                {e.label}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
