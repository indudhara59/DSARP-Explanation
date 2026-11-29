"use client";

import Link from "next/link";
import NavBar from "./NavBar";
import PipelinePlayer from "./PipelinePlayer";

export default function PipelinePage() {
  return (
    <>
      <NavBar active="pipeline" />
      <main className="story-main">
        <header className="hero hero-small">
          <div className="hero-inner">
            <p className="eyebrow">The pipeline in simple words</p>
            <h1>How DSARP works, explained simply</h1>
            <p className="lead">
              A narrated video, no background needed. A voice walks through all ten stages with everyday comparisons, while a
              map shows where we are in the pipeline. Subtitles and a full transcript are included.
            </p>
          </div>
        </header>

        <section className="story-stage">
          <PipelinePlayer />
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
