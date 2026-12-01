"use client";

import Link from "next/link";
import NavBar from "./NavBar";
import StoryPlayer from "./StoryPlayer";

export default function StoryPage() {
  return (
    <>
      <NavBar active="story" />
      <main className="story-main">
        <header className="hero hero-small">
          <div className="hero-inner">
            <p className="eyebrow">Watch a smell</p>
            <h1>One large smell, start to finish</h1>
            <p className="lead">
              The biggest package cycle in Apache Tika: 119 reported cycles across 17 packages of tika-core. Press play for a
              narrated walkthrough of about thirteen minutes: a voice explains every stage while the animation shows what DSARP
              does to this smell, with subtitles and a full transcript.
            </p>
          </div>
        </header>

        <section className="story-stage">
          <StoryPlayer />
          <p className="story-note">
            Every number comes from running DSARP version 0.18.6 on Apache Tika at commit <code>697d7c0</code>: stages 1 to 7, and the
            compiler check of stage 8 (<code>dsarp verify --build none</code>). The project's Maven build and tests were not
            run here, so the plan is graded level 1. Narration uses your browser's built-in speech; the speaker button turns it off. Keys: space to play or pause, arrow keys to skip 5 seconds.
          </p>
          <div className="story-links">
            <Link className="btn" href="/stages">Every stage in depth</Link>
            <Link className="btn" href="/#view=triage-code">See triage in the C4 diagram</Link>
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
