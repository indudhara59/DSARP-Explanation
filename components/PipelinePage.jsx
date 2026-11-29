"use client";

import Link from "next/link";
import NavBar from "./NavBar";
import { useState } from "react";
import PipelinePlayer from "./PipelinePlayer";
import DetailedPlayer from "./DetailedPlayer";

export default function PipelinePage() {
  const [mode, setMode] = useState("detailed");
  return (
    <>
      <NavBar active="pipeline" />
      <main className="story-main">
        <header className="hero hero-small">
          <div className="hero-inner">
            <p className="eyebrow">The pipeline in simple words</p>
            <h1>How DSARP works, explained simply</h1>
            <p className="lead">
              Narrated videos, no background needed. The detailed version covers every smell type, the algorithms in each
              stage, how the steps for a particular smell are built and how the best plan is chosen. The short version is a
              quick overview of the ten stages. Subtitles and a full transcript are included.
            </p>
          </div>
        </header>

        <section className="story-stage">
          <div className="pv-tabs" role="tablist" aria-label="Video version">
            <button role="tab" aria-selected={mode === "detailed"} className={mode === "detailed" ? "is-active" : ""} onClick={() => setMode("detailed")}>
              Detailed: every smell and algorithm
            </button>
            <button role="tab" aria-selected={mode === "short"} className={mode === "short" ? "is-active" : ""} onClick={() => setMode("short")}>
              Short overview
            </button>
          </div>
          {mode === "detailed" ? <DetailedPlayer key="d" /> : <PipelinePlayer key="s" />}
          <p className="story-note">
            Narration uses your browser's built-in speech; the speaker button turns it off. Keys: space to play or pause,
            arrow keys to skip 5 seconds. Want the details? Every stage is explained point by point on the stages page.
          </p>
          <div className="story-links">
            <Link className="btn" href="/story">Watch a real smell (Apache Tika)</Link>
            <Link className="btn" href="/stages">Every stage in depth</Link>
            <Link className="btn" href="/">Architecture (C4)</Link>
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
