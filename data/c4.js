// C4 model of DSARP (Architectural Smell Refactoring Planner).
// Every view has nodes (boxes) and edges (relationships). A node with `zoom`
// opens another view when clicked. Coordinates are in the view's SVG viewBox.

import { EXTRA_VIEWS } from "./views";

const BASE_VIEWS = [
  {
    id: "context",
    number: 1,
    crumb: "DSARP in context",
    parent: null,
    name: "System context",
    question: "Who uses DSARP and which outside systems does it talk to?",
    intro:
      "At the highest level DSARP is one software system. A developer or researcher points it at a Java repository and a commit. DSARP reads the smells that Arcan and Designite found, plans refactorings, checks them on the real code and hands back a report with patches. It relies on git, the two detectors, the project's own build tools, an optional open-weight language model and, for large studies, the Noctua 2 HPC cluster.",
    viewBox: [1000, 600],
    defaultSelected: "dsarp",
    nodes: [
      {
        id: "developer",
        kind: "person",
        title: "Developer / researcher",
        subtitle: "Picks repo + commit",
        x: 180, y: 20, w: 190, h: 96,
        details:
          "The main user. They write a small YAML config (repository URL, commit hash, build tool, where the detector output lives) and start the pipeline from the command line or the web interface. They read the recommended plans and decide what to apply.",
        bullets: [
          "Chooses any Java repository at any commit",
          "Runs dsarp CLI commands or the web interface",
          "Reads report.html and plan patches",
        ],
      },
      {
        id: "maintainer",
        kind: "person",
        title: "Maintainer / rater",
        subtitle: "Reviews and applies plans",
        x: 630, y: 20, w: 190, h: 96,
        details:
          "Someone who owns the code base or evaluates the tool. They review each step of a plan, apply the patch or the OpenRewrite recipe, and in the study they rate plans so agreement can be measured with Cohen's or Fleiss' kappa.",
        bullets: [
          "Applies plan.patch or rewrite.yml",
          "Rates plans: sensible, questionable or wrong",
          "Gets compatibility stubs for moved public classes",
        ],
      },
      {
        id: "dsarp",
        kind: "system",
        title: "DSARP",
        subtitle: "Smell refactoring planner",
        x: 405, y: 250, w: 190, h: 110,
        zoom: "container",
        details:
          "Turns the output of architectural smell detectors into verified, step-by-step refactoring plans. A constraint solver decides where classes, methods and fields should live; tree search repairs plans the solver cannot finish; a language model is only used for optional proposals and explanations. Every plan is simulated in memory first, then applied, compiled, tested and re-analysed on the real code.",
        bullets: [
          "Input: Arcan + Designite smells at one commit",
          "Output: ranked plans that say what moves, from where, to where and how",
          "Every plan graded 0 to 4c after real verification",
        ],
      },
      {
        id: "git",
        kind: "external",
        title: "Git repository",
        subtitle: "Source at a commit",
        x: 40, y: 180, w: 190, h: 96,
        details:
          "Any Java project hosted in git (the study uses Apache Tika, Struts, Karaf, Log4j 2 and Cassandra). DSARP checks out the exact commit, creates clean worktrees to try plans, and mines history: files that change together and classes that developers moved in the past.",
        bullets: ["Clean checkout of the commit", "Co-change history (up to 3000 commits)", "Past class moves as training data"],
      },
      {
        id: "arcan",
        kind: "external",
        title: "Arcan",
        subtitle: "Architectural smells",
        x: 40, y: 380, w: 190, h: 96,
        details:
          "Architectural smell detector. Reports cyclic dependencies, hub-like dependencies and unstable dependencies at package and class level. DSARP reads its smell-characteristics, smell-affects and component-metrics CSV files, and can re-run it after a fix to confirm the smell is really gone.",
        bullets: ["Cycles, hubs, unstable dependencies", "Needs its own jar and licence", "Re-run for grade 4c confirmation"],
      },
      {
        id: "designite",
        kind: "external",
        title: "Designite",
        subtitle: "Design + architecture smells",
        x: 250, y: 480, w: 190, h: 96,
        details:
          "Second detector. Its ArchitectureSmells.csv adds god component, feature concentration, scattered functionality, dense structure and ambiguous interface, and it also reports cycles and unstable dependencies. When both tools report the same smell it gets a priority boost.",
        bullets: ["God component, feature concentration", "Scattered functionality", "Cross-checked against Arcan"],
      },
      {
        id: "build",
        kind: "external",
        title: "Maven / Gradle + JDK",
        subtitle: "Real build and tests",
        x: 560, y: 480, w: 190, h: 96,
        details:
          "The project's own build. DSARP runs it offline on the affected modules, compiles before and after a plan and runs the tests that touch the changed classes. JaCoCo gives baseline coverage and japicmp measures binary API changes.",
        bullets: ["Offline build of affected modules", "Selected tests before and after", "JaCoCo coverage, japicmp API check"],
      },
      {
        id: "llm",
        kind: "external",
        title: "Open-weight LLM",
        subtitle: "gpt-oss via vLLM (optional)",
        x: 770, y: 380, w: 190, h: 96,
        details:
          "An OpenAI-compatible endpoint serving an open-weight model (default openai/gpt-oss-120b) with vLLM on a four-GPU A100 node. It may propose actions from a numbered candidate list, review plan steps and write summaries. It can never add an operation that is not a valid candidate, and its suggestions are kept only if they score better.",
        bullets: ["Proposes and repairs search actions", "Reviews steps (can reject, never edit)", "Summaries checked for invented names"],
      },
      {
        id: "hpc",
        kind: "external",
        title: "Noctua 2 (PC2)",
        subtitle: "Slurm + Apptainer",
        x: 770, y: 180, w: 190, h: 96,
        details:
          "Paderborn University's HPC cluster. Docker is not available, so DSARP runs in an Apptainer container. Data lives on the parallel file system; stages run as Slurm job arrays, verification is sharded across jobs, and steps that need internet run on login nodes.",
        bullets: ["Apptainer image built on a login node", "Slurm job arrays, sharded verify", "Data on $PC2PFS"],
      },
    ],
    edges: [
      { from: "developer", to: "dsarp", label: "Configures repo + commit, runs stages" },
      { from: "dsarp", to: "maintainer", label: "report.html, patches, recipes" },
      { from: "dsarp", to: "git", label: "Checkout, worktrees, history" },
      { from: "dsarp", to: "arcan", label: "Runs or imports smells" },
      { from: "dsarp", to: "designite", label: "Runs or imports smells" },
      { from: "dsarp", to: "build", label: "Compiles, runs tests" },
      { from: "dsarp", to: "llm", label: "Optional proposals, review" },
      { from: "hpc", to: "dsarp", label: "Runs stages as jobs" },
    ],
    flow: [0, 3, 4, 2, 6, 5, 1],
  },
  {
    id: "container",
    number: 2,
    crumb: "DSARP",
    parent: { view: "context", node: "dsarp" },
    name: "Containers",
    question: "What are the runnable parts of DSARP and how do they talk?",
    intro:
      "Zooming into DSARP shows six containers. Users reach the pipeline through a command-line tool or a small web server. The Python pipeline core does the work and starts a Java extractor for the program model. Every stage reads and writes plain CSV and JSON files, which makes runs reproducible and lets Slurm jobs pick up where another stage stopped.",
    viewBox: [1000, 580],
    boundary: { x: 195, y: 115, w: 610, h: 445, label: "DSARP [software system]" },
    defaultSelected: "core",
    nodes: [
      {
        id: "developer", kind: "person", title: "Developer", subtitle: "Browser or terminal",
        x: 420, y: 10, w: 160, h: 90,
        details: "Same person as in the context diagram. Uses the web interface through an SSH tunnel on Noctua 2, or types dsarp commands directly.",
      },
      {
        id: "web", kind: "container", title: "Web interface", subtitle: "Python stdlib server",
        zoom: "web",
        tech: "dsarp/web: server, stages, jobs, results, static/",
        x: 215, y: 140, w: 160, h: 90,
        details:
          "Started with dsarp serve or python3 -m dsarp.web. Binds to 127.0.0.1, uses only the Python standard library and prints an access token. It shows a card per project, a live flowchart of stages 0 to 9 with the equivalent CLI command, results pages with charts, plans, patches and OpenRewrite recipes, and a jobs page with logs and cancel buttons.",
        bullets: ["Modes: local, container (Apptainer), slurm", "Chains Slurm jobs with afterok dependencies", "State kept in .dsarp-web/"],
      },
      {
        id: "cli", kind: "container", title: "Command line", subtitle: "dsarp <stage>",
        zoom: "cli",
        tech: "pyproject.toml entry point",
        x: 625, y: 140, w: 160, h: 90,
        details:
          "One sub-command per stage: checkout, detect, ingest, model, align, triage, learn, plan, review, explain, verify, loop, combine, advise, report, evaluate, stats, sensitivity, history, rating, serve.",
        bullets: ["dsarp plan --backend cpsat|highs --time-limit", "dsarp verify --build --shard i/n --merge", "dsarp evaluate compares 7 planners"],
      },
      {
        id: "jobs", kind: "container", title: "Slurm + Apptainer", subtitle: "Cluster execution",
        zoom: "jobs",
        tech: "slurm/*_array.sbatch, containers/",
        x: 215, y: 290, w: 160, h: 90,
        details:
          "Job scripts for Noctua 2. Each stage can run as an sbatch job or a job array; verification is sharded so many groups are checked in parallel. llm_server.sbatch serves the language model with vLLM and writes a per-job key to ~/.dsarp/llm.env, which is removed when the job ends.",
        bullets: ["Job arrays for model, plan, verify", "Login nodes for internet steps", "run_tests.sbatch runs the test suite"],
      },
      {
        id: "core", kind: "container", title: "Pipeline core", subtitle: "Python package dsarp/",
        tech: "Python 3.10+, pandas, networkx, OR-Tools / SciPy",
        x: 420, y: 290, w: 160, h: 90,
        zoom: "component",
        details:
          "The heart of DSARP: stages 0 to 9. Detector adapters, ingest, program model, triage, learned affinity, constraint planning, tree search, simulation and checks, verification, explanation and evaluation. Click 'Zoom in' to see its components.",
        bullets: ["Stages 0-9 as separate modules", "CP-SAT or HiGHS as solver backend", "Deterministic, file-based hand-over"],
      },
      {
        id: "extractor", kind: "container", title: "Java extractor", subtitle: "JDK compiler API",
        zoom: "extractor",
        tech: "java-helpers/extractor, JDK 17+",
        x: 625, y: 290, w: 160, h: 90,
        details:
          "A Java program that parses and attributes the sources with the JDK compiler API, so names resolve exactly as javac resolves them. It emits types, members, typed dependencies (call, field access, method reference, import, inheritance, type reference) and diagnostics. Unresolved external references are recorded, not fatal.",
        bullets: ["Same name resolution as javac", "Typed, counted dependencies", "--classpath improves resolution"],
      },
      {
        id: "store", kind: "store", title: "Artifact store", subtitle: "CSV / JSON on disk",
        zoom: "store",
        tech: "DSARP_DATA, DSARP_WORK",
        x: 420, y: 440, w: 160, h: 90,
        details:
          "Plain files: smells.csv, components.csv, types.csv, deps.csv, groups.csv, scopes.json, affinity.json, plans.json, verification.json, report.html and more. Every manifest stores SHA-256 hashes of its inputs, and plans are frozen with a hash before verification, so results cannot be cherry-picked afterwards.",
        bullets: ["One folder per stage", "Manifests with input hashes", "Detector output kept outside the git repo"],
      },
      {
        id: "git", kind: "external", title: "Git repository", subtitle: "Commit + history",
        x: 10, y: 290, w: 160, h: 90,
        details: "Checked out at the configured commit; worktrees are used to try each plan on a clean copy; history is mined for co-changes and past moves.",
      },
      {
        id: "detectors", kind: "external", title: "Arcan + Designite", subtitle: "Smell detectors",
        x: 10, y: 140, w: 160, h: 90,
        details: "Run by dsarp detect on a clean checkout, or imported from existing CSV exports. Re-run after an accepted fix to confirm it.",
      },
      {
        id: "llm", kind: "external", title: "LLM endpoint", subtitle: "OpenAI-compatible",
        x: 830, y: 140, w: 160, h: 90,
        details: "Configured through DSARP_LLM_URL, DSARP_LLM_MODEL and DSARP_LLM_KEY (read from the environment only, never written to files).",
      },
      {
        id: "build", kind: "external", title: "Maven / Gradle", subtitle: "Offline build",
        x: 830, y: 290, w: 160, h: 90,
        details: "Prepared once online (dsarp prepare-build), then used offline: test-compile with checks skipped, then the selected tests.",
      },
    ],
    edges: [
      { from: "developer", to: "web", label: "Uses (SSH tunnel)", pts: [[460, 100], [330, 140]], lx: 340, ly: 112 },
      { from: "developer", to: "cli", label: "Runs commands", pts: [[540, 100], [670, 140]], lx: 660, ly: 112 },
      { from: "web", to: "core", label: "Starts stages", pts: [[375, 215], [440, 290]], lx: 452, ly: 252 },
      { from: "cli", to: "core", label: "Invokes stage", pts: [[625, 215], [560, 290]], lx: 548, ly: 252 },
      { from: "web", to: "jobs", label: "sbatch", pts: [[295, 230], [295, 290]], lx: 260, ly: 262 },
      { from: "jobs", to: "core", label: "Runs on nodes", pts: [[375, 335], [420, 335]], lx: 398, ly: 397 },
      { from: "core", to: "extractor", label: "Spawns java", pts: [[580, 335], [625, 335]], lx: 602, ly: 397 },
      { from: "core", to: "store", label: "Reads / writes", pts: [[500, 380], [500, 440]], lx: 500, ly: 397 },
      { from: "core", to: "detectors", label: "Runs / imports", pts: [[440, 290], [440, 262], [90, 262], [90, 230]], lx: 200, ly: 252 },
      { from: "core", to: "git", label: "Checkout, history", pts: [[430, 380], [430, 415], [90, 415], [90, 380]], lx: 250, ly: 432 },
      { from: "core", to: "llm", label: "Prompts", pts: [[560, 290], [560, 262], [910, 262], [910, 230]], lx: 800, ly: 252 },
      { from: "core", to: "build", label: "Build + tests", pts: [[570, 380], [570, 415], [910, 415], [910, 380]], lx: 750, ly: 432 },
    ],
    flow: [0, 2, 8, 9, 6, 7, 10, 11],
  },
  {
    id: "component",
    number: 3,
    crumb: "Pipeline core",
    parent: { view: "container", node: "core" },
    name: "Components",
    question: "What is inside the pipeline core, stage by stage?",
    intro:
      "Inside the pipeline core every stage is its own module. Data flows left to right on the first row (detect, normalize, model, triage, learn), then the planner on the second row combines facts, the MILP plan model, simulation and tree search, and the third row verifies, combines and reports. Lessons from failed verifications flow back into the planner.",
    viewBox: [1000, 520],
    boundary: { x: 10, y: 8, w: 980, h: 504, label: "Pipeline core [container]" },
    defaultSelected: "generator",
    nodes: [
      {
        id: "detectors", kind: "component", title: "Detector adapters", subtitle: "Stage 0",
        zoom: "detectors-code",
        tech: "dsarp/detectors/ (__init__.py, arcan.py, designite.py), dsarp/model.py",
        x: 30, y: 30, w: 160, h: 84,
        details:
          "One adapter per tool converts its files into a shared Smell structure: smell_id (tool:local id), tool, smell_type, level, members, central element, attributes. Eight canonical types: cyclic_dependency, hub_like_dependency, unstable_dependency, god_component, feature_concentration, scattered_functionality, dense_structure, ambiguous_interface. Levels: package, class, system.",
        bullets: ["dsarp detect runs tools on a clean checkout", "Or imports existing CSV exports", "New detectors only need a new adapter"],
      },
      {
        id: "ingest", kind: "component", title: "Ingest", subtitle: "Stage 1 normalize",
        zoom: "ingest-code",
        tech: "dsarp/ingest.py",
        x: 225, y: 30, w: 160, h: 84,
        details:
          "Merges all detector output into one smell table and one component table. Resolves the commit (warns on MISMATCH), makes paths repository-relative, labels each class as test, generated or production, gives each package a role (source, parent or external), counts modules to find split packages and matches smells across tools. Nothing is removed here.",
        bullets: [
          "Cross-tool key: type + level + centre, or + member set",
          "Best Jaccard overlap for package cycles",
          "Outputs smells.csv, components.csv, manifest.json",
        ],
      },
      {
        id: "program", kind: "component", title: "Program model", subtitle: "Stage 2",
        zoom: "program-code",
        tech: "dsarp/program.py, sources.py, buildinfo.py, extractor.py, history.py, wiring.py, align.py",
        x: 420, y: 30, w: 160, h: 84,
        details:
          "Runs the Java extractor and enriches the tables: which types are public API (public, exported package, not test), which match protected_api rules, which are named in wiring files (ServiceLoader, XML), how often each file changed. Builds type_graph and package_graph with weight, refs and class_edges. dsarp align keeps only dependencies confirmed by jdeps bytecode.",
        bullets: ["types, members, deps, packages, wiring, cochange", "OSGi Export-Package rules for API", "Warns if a detector analysed another version"],
      },
      {
        id: "triage", kind: "component", title: "Triage", subtitle: "Stage 3",
        zoom: "triage-code",
        tech: "dsarp/triage.py, dsarp/detect.py",
        x: 615, y: 30, w: 160, h: 84,
        details:
          "Decides keep, drop (with reason) or report only for each smell, using the program model. Cycles are kept only if two production members share a strongly connected component. Cycles in one SCC become one group. Priority = sev_n x (0.1 + pr_n) x (1 + ch_n) x boost x within. Each group gets a scope: core elements plus neighbours, and quick fixes such as unused imports or deprecated-only edges.",
        bullets: ["Drops test-only, generated-only, external smells", "1.2 boost when both tools agree", "groups.csv, scopes.json, detected_baseline.csv"],
      },
      {
        id: "learn", kind: "component", title: "Learned affinity", subtitle: "Stage 4",
        zoom: "learn-code",
        tech: "dsarp/learn/affinity.py, dsarp/learn/moves.py",
        x: 810, y: 30, w: 160, h: 84,
        details:
          "A standardised logistic regression ranks candidate packages for a class. Features: structural_out, structural_in, cochange, semantic, package_name, log_size, always computed with the class removed from the package. Positives are current packages and destinations of past moves (weight 3, origin as hard negative); negatives are linked and sibling packages in the same module.",
        bullets: ["GroupKFold by package, top-1 and MRR", "Learned beats fixed weights on Tika, Struts, Karaf", "Leave-one-repo-out for cross-project use"],
      },
      {
        id: "facts", kind: "component", title: "Repo facts + costs", subtitle: "Candidates, costs",
        zoom: "planning",
        tech: "dsarp/plan/facts.py",
        x: 810, y: 210, w: 160, h: 84,
        details:
          "Turns the model into planning facts: movable classes, up to 3 target packages each, and costs. Move cost = 1 + 4 x (1 - affinity) + 0.2 per user + 5 if public API + 3 if internal moves into exported package + 2 per wiring entry. Fit gate: evidence at least 0.05 and 30% of the current package. Frozen API: classes with 20+ users or in the top 5% stay put under the balanced policy.",
        bullets: ["Deletion cost 0.5 + 0.5 x test callers", "Inversion cost 3.0 + 0.5 x methods", "New package dependency costs 1.5"],
      },
      {
        id: "generator", kind: "component", title: "Plan model (MILP)", subtitle: "Stage 5a solver",
        tech: "dsarp/plan/generator.py, solver.py, restructure.py, classlevel.py",
        x: 615, y: 210, w: 160, h: 84,
        zoom: "planning",
        details:
          "Builds a mixed-integer model per group. Variables: x[c,q] placement, d[m] delete dead member, r[e] remove import, i[e] extract interface, E[q,r] package dependency after the plan, b[q,r] allowed remaining edge. The smell must disappear (or what remains is penalised), each class lives in one package and packages cannot grow past 30 classes. Cycles are added lazily, up to 40 rounds.",
        bullets: ["Variants: most_removed, least_change, alternative_k", "budget_50 / budget_25 (epsilon-constraint)", "CP-SAT (default) or HiGHS backend"],
      },
      {
        id: "run", kind: "component", title: "Planner + ranking", subtitle: "Stage 6, 7",
        zoom: "planning",
        tech: "dsarp/plan/run.py, dsarp/review.py, dsarp/explain.py",
        x: 420, y: 210, w: 160, h: 84,
        details:
          "Orchestrates planning for 40 groups (cycle groups with the most detector smells first), simulates and checks every candidate, scores and recommends. score = benefit - 0.25 new smells (worse existing smells in proportion) + 0.05 side benefit - 0.30 cost - 0.01 made public - 0.20 API - 0.15 risky - 0.10 uncovered. Recommended: the acceptable plan that removes the most detector smells, then the best score; acceptable means not blocked and either removing a detector smell cleanly or reaching the minimum benefit (5%) with score > 0. Writes plans.json, operations.csv, summary.csv and report.md.",
        bullets: ["API limit: strict 10, balanced 30, off", "Minimum benefit 5% (or one whole element)", "Optional LLM review can only reject"],
      },
      {
        id: "simulate", kind: "component", title: "Simulator + checker", subtitle: "L1 / L2 / L3",
        zoom: "planning",
        tech: "dsarp/plan/simulate.py, checks.py",
        x: 225, y: 210, w: 160, h: 84,
        details:
          "Applies a plan in memory to the whole repository and detects smells again: is the target gone, did new cycles, hubs, unstable dependencies or god components appear elsewhere (L1, L3)? The checker lists member-level follow-ups: members that must become public, imports and tests to update, wiring files, blocked operations (L2).",
        bullets: ["Same detection rules as triage", "Package-cycle recall 0.91-0.96 vs Arcan", "Runs thousands of times per search"],
      },
      {
        id: "search", kind: "component", title: "Search + planners", subtitle: "Stages 5b, 5c",
        zoom: "planning",
        tech: "dsarp/search/mcts.py, llm.py; dsarp/plan/pareto.py, breaker.py, proposers.py, relax.py",
        x: 30, y: 210, w: 160, h: 84,
        details:
          "5b: Monte Carlo tree search (PUCT, c = 1.5) from the best solver plan, when no plan is recommendable, plans create new smells or the gap is above 0.1. 5c: the Pareto planner (CP-SAT chooses steps from all planners' pool, the simulation checks every set, failing subsets become no-good cuts), community detection, beam search and LNS on the same pool, the cycle breaker (plans against the detectors' cycle smells one by one), joint planning of overlapping groups, and a relaxation analysis for groups without a plan.",
        bullets: ["pareto_max/mid/min, break_max/mid/min, beam", "Every plan simulated without new smells", "if_relaxed_* plans are never recommended"],
      },
      {
        id: "verify", kind: "component", title: "Verifier", subtitle: "Stage 8",
        zoom: "verify-code",
        tech: "dsarp/verify/ (run, workspace, rewrite, compile, debug, build, baseline, apicheck, detectors).py",
        x: 420, y: 390, w: 160, h: 84,
        details:
          "Applies each recommended plan to a git worktree, compiles with the JDK compiler, uses delta debugging to drop operations that break compilation and the step that creates a new smell, re-detects smells on the compiled code and checks every detector smell one by one, checks the patch applies, runs the offline build and selected tests before and after (with control runs on the unchanged code), checks reflection and coverage, measures API change with japicmp and re-runs Arcan and Designite. Grades 0 to 4c.",
        bullets: ["Up to 3 fallback plans, planner's order", "Slurm shards or --workers N", "Detector smells removed, smaller, present"],
      },
      {
        id: "combine", kind: "component", title: "Combine", subtitle: "Stage 8b",
        tech: "dsarp/verify/combine.py",
        x: 615, y: 390, w: 160, h: 84,
        details:
          "Selects an exact, conflict-free set of accepted plans, applies them together and measures the whole repository again, so fixes that are safe one by one are also checked together.",
        bullets: ["Exact selection of compatible plans", "Whole-repository measurement"],
      },
      {
        id: "report", kind: "component", title: "Report", subtitle: "Stage 9",
        tech: "dsarp/report.py, dsarp/advice.py",
        x: 810, y: 390, w: 160, h: 84,
        details:
          "Writes a self-contained report.html with groups, plans, scores, steps, verification results and patches. dsarp advise adds clearly labelled, unverified design directions for groups without a safe plan.",
        bullets: ["One HTML file, no server needed", "Advice never changes results"],
      },
      {
        id: "lessons", kind: "component", title: "Lessons", subtitle: "Feedback loop",
        tech: "dsarp/lessons.py, dsarp/loop.py",
        x: 225, y: 390, w: 160, h: 84,
        details:
          "Every verification result, including dropped operations and their errors, is recorded. Later planning bans operations that failed, marks risky classes and calibrates the API estimate with japicmp. dsarp loop repeats plan and verify.",
        bullets: ["Banned operations block plans", "Risky classes lower the score", "API factor calibrated by japicmp"],
      },
      {
        id: "evaluate", kind: "component", title: "Evaluation", subtitle: "Thesis evidence",
        zoom: "evaluate-code",
        tech: "dsarp/evaluate/ (harness, baselines, history, rating, stats, sensitivity).py",
        x: 30, y: 390, w: 160, h: 84,
        details:
          "Compares solver only, search only, hybrid (DSARP), NSGA-II, random search, LLM only and a fixed-affinity ablation on the same groups with the same simulation and score. Also: Wilson intervals, McNemar against random placebo plans, weight sensitivity, whether developers later made the recommended moves, and inter-rater agreement.",
        bullets: ["NSGA-II gets the same evaluation budget", "dsarp history with RefactoringMiner", "dsarp rating with kappa"],
      },
    ],
    edges: [
      { from: "detectors", to: "ingest", label: "Smell objects" },
      { from: "ingest", to: "program", label: "smells.csv" },
      { from: "program", to: "triage", label: "Graphs" },
      { from: "triage", to: "learn", label: "Production model" },
      { from: "learn", to: "facts", label: "affinity.json" },
      { from: "triage", to: "facts", label: "groups, scopes" },
      { from: "facts", to: "generator", label: "Candidates, costs" },
      { from: "generator", to: "run", label: "Trade-off plans" },
      { from: "run", to: "simulate", label: "Simulate + check" },
      { from: "run", to: "search", label: "Seeds when needed", pts: [[470, 210], [470, 160], [110, 160], [110, 210]], lx: 290, ly: 150 },
      { from: "search", to: "simulate", label: "Evaluate sets" },
      { from: "run", to: "verify", label: "plans.json (frozen)" },
      { from: "verify", to: "combine", label: "Accepted plans" },
      { from: "combine", to: "report", label: "Results" },
      { from: "verify", to: "lessons", label: "Failures" },
      { from: "lessons", to: "run", label: "Bans, risk" },
      { from: "search", to: "evaluate", label: "Compared planners" },
    ],
    flow: [0, 1, 2, 3, 5, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  },
  {
    id: "planning",
    number: 4,
    crumb: "Planning classes",
    parent: { view: "component", node: "generator" },
    name: "Code",
    question: "Which classes do the planning, and how?",
    intro:
      "Read it from Start to End. The code level zooms into the planning part, the core of the thesis contribution. Planner drives everything: it asks PlanModel for solver plans, Search for repaired plans, ParetoPlanner and Breaker for clean plans from all proposed steps, Simulator for what happens on the whole repository, and hands frozen plans to Verifier. For a group without a plan, the relaxation analysis shows which rules stand in the way. Click a class to see its key fields, methods and the formulas it implements.",
    viewBox: [1000, 910],
    defaultSelected: "PlanModel",
    nodes: [
      {
        id: "start", kind: "start", title: "Start: model, groups, scopes and affinity",
        file: "results/<repo>/model/, triage/groups.csv + scopes.json, learn/affinity.json",
        x: 320, y: 30, w: 600, h: 64,
        details: "dsarp plan reads the program model, the ranked groups and their scopes from triage, and the learned affinity model if it exists.",
      },
      {
        id: "end", kind: "end", title: "End: plans, then verified plans",
        file: "results/<repo>/plans/ (plans.json, operations.csv, report.md)  ->  verify/",
        x: 320, y: 820, w: 600, h: 64,
        details: "Planner writes plans/plans.json, operations.csv, summary.csv and (with --explain) report.md. After dsarp freeze, the Verifier checks them and writes results/<repo>/verify/.",
      },
      {
        id: "RepoFacts", kind: "class", title: "RepoFacts", subtitle: "Candidates and costs", file: "dsarp/plan/facts.py",
        x: 20, y: 120, w: 220, h: 150,
        members: ["pkg_classes, module", "features(c, pkg)", "affinity(c, pkg)", "move_cost(c, q)"],
        code:
          "structural_out = w(c -> others) / w(c -> *)\nstructural_in  = w(others -> c) / w(* -> c)\ncochange = co(c, others) / co(c, *)\nsemantic = jaccard(tokens(c), tokens(pkg))\n# fixed fallback: 0.6 structural + 0.3 cochange + 0.1 semantic",
        details: "Facts about the repository used by planning: which classes may move, to which up to 3 targets, and what each change costs. 'others' is the target package without the class itself.",
      },
      {
        id: "PlanModel", kind: "class", title: "PlanModel", subtitle: "MILP per group", file: "dsarp/plan/generator.py",
        x: 265, y: 120, w: 220, h: 150,
        members: ["x[c,q], d[m], r[e], i[e]", "E[q,r], b[q,r]", "build(), plans()", "_solve_lazy()"],
        code:
          "sum_q x[c,q] = 1                 # one package per class\nE[q,r] >= x[c,q] + x[t,r] - 1 - removed\nsum(E on cycle) - sum(b) <= len(cycle) - 1\nmoved_in(q) <= max(30, size(q)) - fixed\nmin  weight * remaining + change_cost",
        details: "The mixed-integer model for one smell group. The objective weight is larger than all costs together, so removing the smell always comes first. Cycles found in a solution are added as new constraints, for up to 40 rounds.",
      },
      {
        id: "Planner", kind: "class", title: "Planner", subtitle: "Runs stages 5a-6", file: "dsarp/plan/run.py",
        x: 510, y: 120, w: 220, h: 150,
        members: ["model, facts, sim, checker", "run(n, types)", "plan_group(row)", "score(plan)"],
        code:
          "score = benefit - 0.25*new_smells + 0.05*side\n      - 0.30*cost/(cost + 20*(1 + size/5))\n      - 0.01*made_public - 0.20*api/(api+20)\n      - 0.15*risky/(risky+3) - 0.10*uncovered\nrecommend argmax (detector removed, score)\n  over acceptable plans",
        details: "Selects 40 groups (cycle groups with the most detector smells first), plans each one, runs search, the Pareto planner and the cycle breaker when needed, simulates and checks all candidates and recommends the acceptable plan that removes the most detector smells, then the best score.",
      },
      {
        id: "Search", kind: "class", title: "Search (MCTS)", subtitle: "Tree search, stage 5b", file: "dsarp/search/mcts.py",
        x: 755, y: 120, w: 220, h: 150,
        members: ["root = best solver plan", "_select() PUCT", "evaluate(ops)", "ask_llm(ops)"],
        code:
          "u = Q + 1.5 * P * sqrt(N_parent + 1) / (1 + N)\nk = max(2, int(2 + sqrt(n + 1)))   # widening\nP = dependency_weight * affinity  (x3 if LLM)\nrun(iterations=2000, time_limit=120)",
        details: "Tree search over adding and removing operations. Leaves are evaluated with the whole-repository simulation and the same score as the planner, and the best state seen is returned.",
      },
      {
        id: "AffinityModel", kind: "class", title: "AffinityModel", subtitle: "Learned fit", file: "dsarp/learn/affinity.py",
        zoom: "learn-code",
        x: 20, y: 350, w: 220, h: 150,
        members: ["features, coef, intercept", "mean, std", "fit(df), score(f)", "evaluate(df, folds=5)"],
        code:
          "LogisticRegression(C=1.0, max_iter=2000,\n                   class_weight='balanced')\nz = (f - mean) / std\np = sigmoid(clip(coef . z + b, -30, 30))\nGroupKFold by package -> top1, MRR",
        details: "Learns which package a class belongs to from the repository itself. Stored as one coefficient per feature, so the model is fully inspectable.",
      },
      {
        id: "LinearModel", kind: "class", title: "LinearModel + solve", subtitle: "Solver wrapper", file: "dsarp/plan/solver.py",
        x: 265, y: 350, w: 220, h: 150,
        members: ["var(), binary()", "add(terms, lb, ub)", "minimize(terms)", "solve(backend, time_limit)"],
        code:
          "backend = 'cpsat' if ortools else 'highs'\nCP-SAT: coefficients x 1000 -> integers\n        workers = SLURM_CPUS_PER_TASK\nHiGHS:  scipy.optimize.milp, gap 1e-6\nstatus: optimal | feasible | infeasible",
        details: "A small solver-independent wrapper, so the same model runs on OR-Tools CP-SAT or SciPy HiGHS.",
      },
      {
        id: "Verifier", kind: "class", title: "Verifier", subtitle: "Stage 8", file: "dsarp/verify/run.py",
        zoom: "verify-code",
        x: 510, y: 350, w: 220, h: 150,
        members: ["verify_plan(plan)", "final_status()", "evidence_level()", "merge_shards()"],
        code:
          "worktree -> rewrite -> javac -> delta debug\n-> measure smells -> git apply --check\n-> build + tests before/after -> reflection gate\n-> japicmp -> re-run Arcan/Designite\ngrade: 0, 1, 2, 3, 4a, 4b, 4c",
        details: "Checks a frozen plan on the real code and grades it. Failures become lessons for the next planning round.",
      },
      {
        id: "Simulator", kind: "class", title: "Simulator", subtitle: "Whole-repository what-if", file: "dsarp/plan/simulate.py",
        x: 755, y: 350, w: 220, h: 150,
        members: ["run(ops, smell_type, core)", "target_removed", "new_smells", "predicted_after"],
        code:
          "graph' = apply(ops, package_graph)\nafter = detect_model(graph')\ntarget_removed = group not in after\nnew_smells = after - before (outside group)",
        details: "Applies operations to an in-memory copy of the whole repository and re-detects smells. Its prediction is later compared with the real result (prediction_matches).",
      },
      {
        id: "Relax", kind: "function", title: "minimal_relaxations()", subtitle: "Groups without a plan", file: "dsarp/plan/relax.py",
        x: 20, y: 600, w: 220, h: 150,
        members: ["min_benefit, side_effects", "api_limit, safety_rules", "frozen_api", "if_relaxed_* (conditional)"],
        code:
          "for k in 1..3:\n  for rules in combinations(RULES, k):\n    if some plan acceptable(plan, rules):\n      keep smallest sets\n# never recommended; lessons never relaxed",
        details: "Which rules stand between a group and a plan: the smallest sets of rules (up to three, like minimal correction sets) whose relaxation would make a plan acceptable, each with the plan it allows.",
      },
      {
        id: "ParetoPlanner", kind: "class", title: "ParetoPlanner", subtitle: "+ community, beam, LNS", file: "dsarp/plan/pareto.py, proposers.py",
        x: 265, y: 600, w: 220, h: 150,
        members: ["pool: steps of all planners", "run(sources): Benders loop", "community_moves(), beam_search()", "lns_improve()"],
        code:
          "drop steps that alone are blocked / new smell\nmax sum(benefit*x) s.t. cost <= budget\nsimulate set; new smell -> ddmin culprit\n  -> no-good: sum(x in S) <= |S| - 1\npareto_max, pareto_mid, pareto_min",
        details: "Logic-based Benders decomposition: CP-SAT (or HiGHS) chooses sets of steps from every planner's pool, the whole-repository simulation checks each set, and the smallest failing subset becomes a constraint. Community detection adds regrouping moves; beam search and LNS build and improve plans on the same pool.",
      },
      {
        id: "Breaker", kind: "class", title: "Breaker", subtitle: "Cycle breaker", file: "dsarp/plan/breaker.py",
        x: 755, y: 600, w: 220, h: 150,
        members: ["targets: detector cycles", "cuts: move <= 3 classes,", "  or remove <= 4 class deps", "summary(ops) -> removed"],
        code:
          "x[cut], y[dep], z[target]\nz_t <= sum(y_d, d in C)  per known cycle C\nmax sum(z) then min change\nstill a cycle -> add it; conflict -> learn\nbreak_max, break_mid, break_min",
        details: "Plans against the detectors' cycle smells one by one: every dependency inside a target cycle can be cut by moving the classes behind it, or by class-level steps (unused import, static members or constants, instance methods, interface). Benders loop on the simulation; every clean set is an incumbent.",
      },
    ],
    edges: [
      { from: "start", to: "Planner", label: "dsarp plan" },
      { from: "PlanModel", to: "RepoFacts", label: "Uses costs" },
      { from: "RepoFacts", to: "AffinityModel", label: "Scores fit" },
      { from: "PlanModel", to: "LinearModel", label: "Builds + solves" },
      { from: "Planner", to: "PlanModel", label: "plans()" },
      { from: "Planner", to: "Search", label: "Seeds plans" },
      { from: "Planner", to: "Verifier", label: "Frozen plans" },
      { from: "Search", to: "Simulator", label: "evaluate()" },
      { from: "Planner", to: "Simulator", label: "Scores plans" },
      { from: "Verifier", to: "end", label: "Writes" },
      { from: "Planner", to: "ParetoPlanner", label: "Step pool", pts: [[510, 255], [497, 255], [497, 675], [485, 675]], lx: 497, ly: 550 },
      { from: "Planner", to: "Breaker", label: "Cycle smells", pts: [[730, 255], [742, 255], [742, 640], [755, 640]], lx: 742, ly: 560 },
      { from: "Breaker", to: "Simulator", label: "evaluate()" },
      { from: "Relax", to: "end", label: "Conditional plans", pts: [[130, 750], [130, 852], [320, 852]], lx: 200, ly: 835 },
    ],
    flow: [0, 4, 1, 2, 3, 5, 7, 8, 10, 11, 12, 6, 13, 9],
  },
];

export const VIEWS = Object.fromEntries([...BASE_VIEWS, ...EXTRA_VIEWS].map((v) => [v.id, v]));

export const ROOT_VIEW = "context";

// Path of views from the root to `id`, following each view's parent.
// Each entry: { view, from } where `from` is the node opened in the previous view.
export function pathTo(id) {
  const chain = [];
  let cur = VIEWS[id];
  while (cur) {
    chain.unshift(cur);
    cur = cur.parent ? VIEWS[cur.parent.view] : null;
  }
  return chain.map((v, i) => ({ view: v.id, from: i === 0 ? null : v.parent.node }));
}

export const KIND_LABEL = {
  person: "Person",
  system: "Software system",
  external: "External system",
  container: "Container",
  store: "Container: data store",
  component: "Component",
  class: "Class",
  function: "Function",
  step: "Processing step",
  start: "Start",
  end: "End",
};
