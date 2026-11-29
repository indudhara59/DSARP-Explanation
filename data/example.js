// Worked example: one package cycle in Apache Tika followed through every stage.
// Package names are real; the class ParserHints and all numbers are illustrative.

export const EXAMPLE = {
  title: "Worked example: breaking a package cycle in Apache Tika",
  note:
    "Package names are real Tika packages. The class ParserHints and all numbers are simplified and made up to show how each stage works.",
  steps: [
    {
      id: "s0",
      stage: "Stage 0",
      name: "Detect",
      level: "component",
      node: "detectors",
      headline: "Both detectors report the same cycle",
      text:
        "dsarp detect runs Arcan and Designite on a clean checkout of the commit. Both report a cyclic dependency between org.apache.tika.parser and org.apache.tika.metadata.",
      facts: [
        ["Arcan", "CD at package level, severity 7.4"],
        ["Designite", "Cyclic Dependency: parser <-> metadata"],
      ],
    },
    {
      id: "s1",
      stage: "Stage 1",
      name: "Normalize",
      level: "component",
      node: "ingest",
      headline: "Two rows become one confirmed smell",
      text:
        "Ingest turns both reports into the same Smell format. The match key (type, level, member set) is identical, so the two smells are linked: matched_with points to each other and confirmed_by = arcan;designite. Both packages are production source packages in module tika-core.",
      facts: [
        ["confirmed_by", "arcan;designite"],
        ["test_only / generated_only", "false / false"],
        ["role", "source, source"],
      ],
    },
    {
      id: "s2",
      stage: "Stage 2",
      name: "Program model",
      level: "component",
      node: "program",
      headline: "The cycle is lopsided",
      text:
        "The Java extractor resolves every reference like javac. parser -> metadata is heavy: 22 class pairs, weight 140. metadata -> parser is thin: one class, ParserHints, calls parser code 3 times. That single class closes the cycle.",
      facts: [
        ["parser -> metadata", "weight 140, class_edges 22"],
        ["metadata -> parser", "weight 3, class_edges 1 (ParserHints)"],
        ["ParserHints", "not API, no wiring refs, 3 users"],
      ],
    },
    {
      id: "s3",
      stage: "Stage 3",
      name: "Triage",
      level: "component",
      node: "triage",
      headline: "Kept, grouped and ranked first",
      text:
        "Both packages are in the same production SCC, so the smell is kept. It becomes group C-pac-1a2b3c4d. Priority = sev_n x (0.1 + pr_n) x (1 + ch_n) x boost x within = 0.83 x 0.72 x 1.71 x 1.2 x 1.0 = 1.23, rank 1. The scope allows moves into neighbour packages such as org.apache.tika.mime.",
      facts: [
        ["decision", "keep (shared SCC)"],
        ["priority", "1.23 (rank 1)"],
        ["scope neighbours", "tika.mime, tika.config"],
      ],
    },
    {
      id: "s4",
      stage: "Stage 4",
      name: "Learned affinity",
      level: "component",
      node: "learn",
      headline: "ParserHints belongs in parser",
      text:
        "The affinity model scores each candidate package for ParserHints, with the class itself removed from the package first. Most of its dependencies and co-changes point to parser. The fit gate passes: 0.68 is at least 0.05 and at least 30% of the current 0.21.",
      bars: [
        ["tika.parser", 0.68],
        ["tika.metadata (current)", 0.21],
        ["tika.mime", 0.07],
      ],
    },
    {
      id: "s5a",
      stage: "Stage 5a",
      name: "Constraint plans",
      level: "planning",
      node: "PlanModel",
      headline: "The solver picks one move",
      text:
        "PlanModel creates x[ParserHints, q] for parser, metadata and mime. The cycle constraint E[parser,metadata] + E[metadata,parser] - b <= 1 forces one edge to go. Moving ParserHints removes the thin edge for a cost of 1 + 4 x (1 - 0.68) + 0.2 x 3 = 2.88. Extracting an interface would cost 4.0.",
      plans: [
        ["no_change", "remaining 1", "-"],
        ["most_removed", "remaining 0", "move ParserHints, cost 2.88"],
        ["alternative", "remaining 0", "extract interface, cost 4.00"],
        ["budget_25", "remaining 1", "no full fix within 0.72"],
      ],
    },
    {
      id: "s5b",
      stage: "Stage 5b",
      name: "Tree search",
      level: "planning",
      node: "Search",
      headline: "Skipped: the solver plan is already good",
      text:
        "In auto mode, tree search only starts when no plan can be recommended, the best plan creates new smells, or the solver gap is above 0.1. Here the gap is 0 and the simulation finds no new smells, so MCTS and the language model are not needed.",
      facts: [
        ["gap", "0.0 (optimal)"],
        ["new smells", "0"],
        ["search", "not started"],
      ],
    },
    {
      id: "s6",
      stage: "Stage 6",
      name: "Filter and rank",
      level: "planning",
      node: "Planner",
      headline: "Simulated, checked, scored 0.94",
      text:
        "The simulator applies the move to the whole repository: the cycle is gone and no new hub or cycle appears. The checker finds that one member, ParserHints.DEFAULTS, must become public and that 7 imports and 2 tests need updating.",
      bars: [
        ["benefit", 1.0],
        ["cost penalty", -0.028],
        ["made public", -0.01],
        ["uncovered", -0.022],
      ],
      score: "score = 1.000 - 0.028 - 0.010 - 0.022 = 0.94",
    },
    {
      id: "s7",
      stage: "Stage 7",
      name: "Explain",
      level: "component",
      node: "run",
      headline: "What, why and how for the developer",
      report: [
        ["What", "Move class org.apache.tika.metadata.ParserHints to org.apache.tika.parser"],
        ["Why", "Removes the only dependency metadata -> parser (3 references). Affinity 0.68 for parser vs 0.21 for metadata."],
        ["How", "Change the package declaration, move the file to tika-core/src/main/java/org/apache/tika/parser/, update imports in 7 files, make ParserHints.DEFAULTS public, update 2 tests. No wiring files."],
      ],
    },
    {
      id: "s8",
      stage: "Stage 8",
      name: "Verify",
      level: "planning",
      node: "Verifier",
      headline: "Accepted, removed, detectors agree: grade 4c",
      checks: [
        "Clean worktree at the commit",
        "Rewrite package line, 7 imports, 1 member widened",
        "javac: no new compile errors",
        "Smell re-detected on compiled code: removed",
        "Prediction matches the simulation",
        "git apply --check: patch applies",
        "Offline Maven build: 46 selected tests pass before and after",
        "Reflection gate: no new Class.forName, no old name in strings",
        "Coverage of changed classes: 78%",
        "japicmp: 1 moved type, stub in compat.patch",
        "Arcan and Designite re-run: cycle no longer reported",
      ],
      grade: "4c",
    },
    {
      id: "s9",
      stage: "Stage 9",
      name: "Report and evaluate",
      level: "component",
      node: "evaluate",
      headline: "Compared with the baselines on the same group",
      text:
        "dsarp evaluate runs every planner on this group with the same simulation and score. NSGA-II and random search get the same number of evaluations as the hybrid. dsarp history later checks whether Tika developers made a similar move.",
      bars: [
        ["hybrid (DSARP)", 0.94],
        ["solver only", 0.94],
        ["NSGA-II", 0.81],
        ["search only", 0.77],
        ["random", 0.42],
      ],
    },
  ],
};
