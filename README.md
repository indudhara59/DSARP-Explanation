# DSARP explained: an interactive C4 model

An interactive website that explains **DSARP** (Architectural Smell Refactoring Planner) with the
[C4 model](https://c4model.com): system context, containers, components and code. Every box is
clickable, each level can be zoomed into, the data flow can be animated, and a worked example follows
one package cycle in Apache Tika through all ten pipeline stages (detect, normalize, program model,
triage, learned affinity, constraint plans, tree search, filter and rank, explain, verify, evaluate).

Source of the explained project: https://github.com/indudhara59/DSARP

## Features

- Four C4 levels with clickable SVG diagrams and a detail panel for every element
- Zoom in and out between levels, breadcrumb navigation
- "Play data flow" animates the relationships of each level in order
- Step-by-step worked example with an animated scene, auto play and keyboard arrows
- "Show in the C4 diagram" links each example step to the element that performs it
- Light and dark mode, responsive layout, reduced-motion support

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
  page.js          entry page
  globals.css      styles and animations
components/
  Home.jsx         page sections (hero, legend, decisions, grades)
  Explorer.jsx     C4 level tabs, zoom, data-flow animation, detail panel
  C4Diagram.jsx    SVG renderer for one C4 level
  Walkthrough.jsx  animated worked example
  geometry.js      edge routing helpers
data/
  c4.js            all C4 elements, relationships and descriptions
  example.js       worked example steps
```

To change any text or add an element, edit `data/c4.js` or `data/example.js`.

## Note on the example

Package names in the worked example are real Apache Tika packages. The class `ParserHints` and all
numbers are illustrative, chosen to show how each stage of the pipeline works.
