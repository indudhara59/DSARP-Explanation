# DSARP explained: an interactive C4 model

An interactive website that explains **DSARP** (Architectural Smell Refactoring Planner) with the
[C4 model](https://c4model.com): system context, containers, components and code. Every box is
clickable, each level can be zoomed into, the data flow can be animated, and a worked example follows
one package cycle in Apache Tika through all ten pipeline stages (detect, normalize, program model,
triage, learned affinity, constraint plans, tree search, filter and rank, explain, verify, evaluate).

Source of the explained project: https://github.com/indudhara59/DSARP

## Pages

- `/pipeline` The pipeline in simple words, two narrated videos:
  - Detailed (about 30 minutes, 51 chapters in 11 parts, updated for DSARP 0.18.6): every smell type (cycles, hubs, unstable dependencies, god
    components, feature concentration, scattered functionality, class-level smells, dense structure), how triage
    decides, groups and ranks, learned affinity, the planning toolbox and costs, the solver's model and lazy cycles,
    trade-off plans, the fix for each smell type, the constants holder, tree search, the Pareto planner, community detection, beam search and LNS, the cycle breaker, joint planning and relaxation, the four levels of checking, the score and benefit per
    smell, how the best plan is chosen, how the steps are written, verification with delta debugging, the smell culprit, detector smells one by one, control runs and grades, and
    the evaluation.
  - Short overview (about 7.5 minutes): the ten stages with everyday comparisons on an animated map.
- `/` Architecture: the interactive C4 model
- `/story` Watch a smell: a narrated video walkthrough of the largest package cycle in Apache Tika (17 packages,
  119 reported cycles) through every stage, with real numbers from running DSARP 0.18.6 on Tika at commit 697d7c0
  (stages 1-7 and the compiler check of stage 8). The cycle breaker's plan break_max is recommended: 17 -> 14
  packages, 8 of the group's 106 detector cycles removed and 54 made smaller, no new smell, as predicted. Narration, subtitles, transcript, chapters, speed, full screen.
- `/stages` Stages in depth: every stage (0, 1, 2, 3, 4, 5a, 5b, 5c, 6, 7, 8, 9) step by step, with its commands,
  source files, inputs, outputs, rules, constants, formulas, options and caveats, written from the DSARP source code.
  Each stage links to its C4 view (`/#view=<view id>`).

## Features

- Four C4 levels, 16 views: click any block marked "open +" and the diagram zooms into that block
  and shows what is inside it (DSARP -> containers -> components -> classes and functions)
- Zoom back out with the path above the diagram, the level chips or the Zoom out button
- Every inner view reads from a green Start box (its exact input files) to a dark End box
  (its exact output files), and every box shows the source file it lives in
- Detail panel for every element, and an overview of each view you enter
- "Play data flow" animates the relationships of each level in order
- Apple-style design (system font, frosted top bar, pill buttons, white tiles) with a light/dark toggle that
  remembers the choice; follows the system setting until you pick one. Responsive, reduced-motion support

## Tech

- Next.js 14 (App Router) and React 18
- No other dependencies: diagrams are hand-written SVG, animations are CSS and SVG

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## Deploy on Vercel

1. Import this repository in Vercel (New Project, select `DSARP-Explanation`).
2. Framework preset: **Next.js** (detected automatically). No environment variables are needed.
3. Deploy. Build command `next build`, output handled by Vercel.

## Project structure

```
app/
  layout.js        page metadata and global styles
  page.js          entry page (architecture)
  stages/page.js   stages-in-depth page
  story/page.js    watch-a-smell page
  globals.css      styles and animations
components/
  NavBar.jsx       top navigation shared by both pages
  ThemeToggle.jsx  light / dark toggle (saved in localStorage)
  Home.jsx         page sections (hero, legend, decisions, grades)
  StagesPage.jsx   the stages-in-depth page
  Explorer.jsx     C4 level tabs, zoom, data-flow animation, detail panel
  C4Diagram.jsx    SVG renderer for one C4 level
  StoryPage.jsx    the "watch a smell" page
  StoryPlayer.jsx  the video-like player: scenes, timeline, controls
  geometry.js      edge routing helpers
data/
  c4.js            context, container, pipeline components and planning classes views
  views.js         inner views of each container and each pipeline component
  tikaRun.js       real output of the DSARP run on Tika used by the story
  stages.js        detailed content of every stage
```

To change any text or add an element, edit `data/c4.js`, `data/views.js` or `data/example.js`.
Give a node `zoom: "<view id>"` to make it open another view.

## Note on the story

The numbers on `/story` come from an actual run of DSARP on Apache Tika at commit
697d7c047daf1f661a4ed067bbc8f9c58bb6faa2 with the project's Arcan and Designite output: ingest, model, triage, learn,
plan (HiGHS), explain, and `verify --build none` (compiler check only, so the plan is graded level 1; the Maven build
and tests were not run).
