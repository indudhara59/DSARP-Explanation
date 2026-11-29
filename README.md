# DSARP explained: an interactive C4 model

An interactive website that explains **DSARP** (Architectural Smell Refactoring Planner) with the
[C4 model](https://c4model.com): system context, containers, components and code. Every box is
clickable, each level can be zoomed into, the data flow can be animated, and a worked example follows
one package cycle in Apache Tika through all ten pipeline stages (detect, normalize, program model,
triage, learned affinity, constraint plans, tree search, filter and rank, explain, verify, evaluate).

Source of the explained project: https://github.com/indudhara59/DSARP

## Pages

- `/` Architecture: the interactive C4 model and the worked example
- `/stages` Stages in depth: every stage (0, 1, 2, 3, 4, 5a, 5b, 6, 7, 8, 9) step by step, with its commands,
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
- Step-by-step worked example with an animated scene, auto play and keyboard arrows
- "Show in the C4 diagram" links each example step to the element that performs it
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
  globals.css      styles and animations
components/
  NavBar.jsx       top navigation shared by both pages
  ThemeToggle.jsx  light / dark toggle (saved in localStorage)
  Home.jsx         page sections (hero, legend, decisions, grades)
  StagesPage.jsx   the stages-in-depth page
  Explorer.jsx     C4 level tabs, zoom, data-flow animation, detail panel
  C4Diagram.jsx    SVG renderer for one C4 level
  Walkthrough.jsx  animated worked example
  geometry.js      edge routing helpers
data/
  c4.js            context, container, pipeline components and planning classes views
  views.js         inner views of each container and each pipeline component
  example.js       worked example steps
  stages.js        detailed content of every stage
```

To change any text or add an element, edit `data/c4.js`, `data/views.js` or `data/example.js`.
Give a node `zoom: "<view id>"` to make it open another view.

## Note on the example

Package names in the worked example are real Apache Tika packages. The class `ParserHints` and all
numbers are illustrative, chosen to show how each stage of the pipeline works.
