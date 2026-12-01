// Inner views: what is inside each container (C4 level 3) and inside each
// pipeline component (C4 level 4). Every view starts with a Start box (where
// its input comes from) and ends with an End box (exactly what it writes).
// File paths are relative to the root of the DSARP repository; stage outputs
// live under results/<repo>/.

function gridView(spec) {
  const w = spec.w || 250;
  const h = spec.h || 112;
  const gapX = spec.gapX || 75;
  const gapY = spec.gapY || 62;
  const cols = Math.max(...spec.rows.map((r) => r.length));
  const totalW = cols * w + (cols - 1) * gapX;
  const x0 = (1000 - totalW) / 2;
  const top = 40;
  const rowH = spec.rows.map((row) =>
    Math.max(...row.filter(Boolean).map((id) => (spec.nodes[id] && spec.nodes[id].h) || h))
  );
  const nodes = [];
  let y = top;
  spec.rows.forEach((row, r) => {
    row.forEach((id, c) => {
      if (!id) return;
      const n = spec.nodes[id];
      const nw = n.w || w;
      const nh = n.h || h;
      const colCenter = x0 + c * (w + gapX) + w / 2;
      nodes.push({ id, ...n, w: nw, h: nh, x: colCenter - nw / 2, y: y + (rowH[r] - nh) / 2 });
    });
    y += rowH[r] + gapY;
  });
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const edges = spec.edges.map((e) => {
    if (!e.elbow) return e;
    const a = byId[e.from];
    const b = byId[e.to];
    const sx = a.x + a.w / 2;
    const ty = b.y + b.h / 2;
    const tx = sx > b.x + b.w ? b.x + b.w + 4 : b.x - 4;
    return { ...e, pts: [[sx, a.y + a.h], [sx, ty], [tx, ty]], lx: sx, ly: (a.y + a.h + ty) / 2 };
  });
  const bottom = y - gapY;
  const boundary = { x: x0 - 25, y: 15, w: totalW + 50, h: bottom - 15 + 45, label: spec.boundaryLabel };
  return {
    id: spec.id,
    number: spec.number,
    name: spec.name,
    crumb: spec.crumb,
    parent: spec.parent,
    question: spec.question,
    intro: spec.intro,
    viewBox: [1000, boundary.y + boundary.h + 15],
    boundary,
    defaultSelected: null,
    nodes,
    edges,
    flow: spec.flow || spec.edges.map((_, i) => i),
  };
}

const START = { kind: "start", w: 560, h: 64 };
const END = { kind: "end", w: 560, h: 64 };

export const EXTRA_VIEWS = [
  // ---------- Level 3: inside the containers ----------
  gridView({
    id: "web",
    number: 3,
    name: "Components",
    crumb: "Web interface",
    parent: { view: "container", node: "web" },
    question: "How does the web interface drive the pipeline?",
    intro:
      "Read it from the green Start box down to the dark End box. dsarp serve starts a small server written only with the Python standard library. The browser page talks to it with an access token; the server turns form choices into the same stage commands the CLI runs, starts them, and renders the files each stage wrote.",
    boundaryLabel: "Web interface [container]  dsarp/web/",
    rows: [[null, "start", null], [null, "ui", null], [null, "server", null], ["stages", "jobs", "results"], [null, "end", null]],
    nodes: {
      start: { ...START, title: "Start: dsarp serve", file: "dsarp/web/__main__.py  (python3 -m dsarp.web)", details: "dsarp serve or python3 -m dsarp.web starts the server on 127.0.0.1 and prints the address with an access token." },
      ui: {
        kind: "component", title: "Browser page", subtitle: "Projects, Pipeline, Results, Jobs",
        file: "dsarp/web/static/ (index.html, app.js, app.css)",
        details: "Four pages: Projects (a card per config, form for new projects), Pipeline (live flowchart of stages 0 to 9 with options, the equivalent CLI command and logs), Results (charts and tables per stage, group pages with plans, score breakdown, steps, verification, patches and OpenRewrite recipes) and Jobs (status, logs, Slurm scripts, cancel).",
      },
      server: {
        kind: "component", title: "HTTP server", subtitle: "127.0.0.1 + token",
        file: "dsarp/web/server.py",
        details: "Listens on 127.0.0.1 only and checks the token on every request. On Noctua 2 it runs on a login node and is reached through an SSH tunnel.",
      },
      stages: {
        kind: "component", title: "Stage catalogue", subtitle: "Options per stage",
        file: "dsarp/web/stages.py",
        details: "Describes stages 0 to 9, their options and how each maps to a dsarp command, so a run from the browser can be repeated exactly from the terminal.",
      },
      jobs: {
        kind: "component", title: "Job runner", subtitle: "local / container / slurm",
        file: "dsarp/web/jobs.py",
        details: "Runs a stage in one of three modes: local process, Apptainer container, or one sbatch job per stage. Chained runs use Slurm afterok dependencies. Job state is kept in .dsarp-web/.",
      },
      results: {
        kind: "component", title: "Results reader", subtitle: "Charts from stage files",
        file: "dsarp/web/results.py",
        details: "Reads the CSV and JSON files every stage wrote and turns them into charts, tables and group pages, including patches and OpenRewrite recipes.",
      },
      end: { ...END, title: "End: stage files + job state", file: "results/<repo>/...   and   .dsarp-web/", details: "Each started stage writes its usual folder under results/<repo>/. The web interface keeps its own state (projects, jobs, logs) in .dsarp-web/." },
    },
    edges: [
      { from: "start", to: "ui", label: "Prints URL + token" },
      { from: "ui", to: "server", label: "Requests + token" },
      { from: "server", to: "stages", label: "Stage options" },
      { from: "server", to: "jobs", label: "Start / cancel" },
      { from: "server", to: "results", label: "Render outputs" },
      { from: "jobs", to: "end", label: "Runs dsarp stages" },
    ],
  }),
  gridView({
    id: "cli",
    number: 3,
    name: "Components",
    crumb: "Command line",
    parent: { view: "container", node: "cli" },
    question: "Which commands make up the command line?",
    intro:
      "Read it from Start to End. Every command is defined in dsarp/cli.py and calls the module named in its box. Each command reads the previous stage's folder under results/<repo>/ and writes its own, so any stage can be re-run on its own.",
    boundaryLabel: "Command line [container]  dsarp/cli.py",
    rows: [[null, "start", null], ["setup", "analysis", "planning"], ["other", "evaluation", "verification"], [null, "end", null]],
    nodes: {
      start: { ...START, title: "Start: one config per repository", file: "configs/<repo>.yaml  (tika, struts, karaf, log4j, cassandra)", details: "name, repo_url, commit, language, build (maven, gradle or auto), detectors (tool, path, optional module, path_root, command) and protected_api. Detector paths resolve against --data-root or DSARP_DATA." },
      setup: {
        kind: "component", title: "Setup and data", subtitle: "checkout, detect, ingest",
        file: "dsarp/checkout.py, dsarp/ingest.py",
        tech: "dsarp checkout | detect | check | ingest | summary",
        details: "Clone and check out the configured commit, run or import the detectors, check the inputs and build the merged smell and component tables.",
      },
      analysis: {
        kind: "component", title: "Analysis", subtitle: "model, triage, learn",
        file: "dsarp/program.py, triage.py, learn/",
        tech: "dsarp model | align | triage | calibrate | learn",
        details: "Build the program model (optionally aligned with jdeps bytecode), triage and rank smell groups, calibrate thresholds and learn the affinity model.",
      },
      planning: {
        kind: "component", title: "Planning", subtitle: "plan, review, explain",
        file: "dsarp/plan/, search/, review.py, explain.py",
        tech: "dsarp plan | review | explain",
        details: "Plan the top groups with the constraint solver and tree search, optionally let a language model review steps, and write the explanation report.",
      },
      verification: {
        kind: "component", title: "Verification", subtitle: "verify, loop, combine",
        file: "dsarp/verify/, freeze.py, loop.py",
        tech: "dsarp prepare-build | baseline | freeze | verify | loop | combine | advise",
        details: "Prepare the offline build, build the test and coverage baseline once, freeze the plans, verify each plan on the real code, repeat plan and verify, combine accepted plans and give design advice where no safe plan exists.",
      },
      evaluation: {
        kind: "component", title: "Evaluation", subtitle: "evaluate, stats, history",
        file: "dsarp/evaluate/",
        tech: "dsarp history | rating | sensitivity | stats | evaluate",
        details: "Compare planners, compute statistics, check weight and threshold sensitivity, check whether developers later made the recommended moves and collect human ratings.",
      },
      other: {
        kind: "component", title: "Report and server", subtitle: "report, serve",
        file: "dsarp/report.py, dsarp/web/",
        tech: "dsarp report | llm-models | serve",
        details: "Write the self-contained report.html, list the language models of the endpoint, and start the web interface.",
      },
      end: { ...END, title: "End: one results folder per repository", file: "results/<repo>/  model/ triage/ learn/ plans/ verify/ evaluation/ report.html", details: "Every stage writes into results/<repo>/: smells.csv, components.csv and manifest.json at the top, then model/, triage/, learn/, plans/, baseline/, verify/, evaluation/ and report.html." },
    },
    edges: [
      { from: "start", to: "setup", label: "Config" },
      { from: "setup", to: "analysis", label: "Tables" },
      { from: "analysis", to: "planning", label: "Groups" },
      { from: "planning", to: "verification", label: "plans.json" },
      { from: "verification", to: "evaluation", label: "Grades" },
      { from: "evaluation", to: "other", label: "Report" },
      { from: "other", to: "end", label: "Writes" },
    ],
  }),
  gridView({
    id: "jobs",
    number: 3,
    name: "Components",
    crumb: "Slurm + Apptainer",
    parent: { view: "container", node: "jobs" },
    question: "How does DSARP run on the Noctua 2 cluster?",
    intro:
      "Read it from Start to End. Docker is not available on Noctua 2, so DSARP runs inside an Apptainer image. Steps that need internet run on login nodes; the heavy stages run as Slurm job arrays, with verification sharded across jobs.",
    boundaryLabel: "Slurm + Apptainer [container]  slurm/, containers/",
    rows: [[null, "start", null], ["image", "login", "pfs"], ["arrays", "shards", "llm"], ["tests", null, null], [null, "end", null]],
    nodes: {
      start: { ...START, title: "Start: configs + detector data on the cluster", file: "configs/<repo>.yaml  +  $DSARP_DATA on $PC2PFS", details: "The repository configs and the Arcan / Designite output are copied to the parallel file system before any job starts." },
      image: { kind: "component", title: "Apptainer image", subtitle: "Built on a login node", file: "containers/pipeline.def", details: "Container definition with Python, the JDK and the tools DSARP needs. Built on a login node with bind mounts disabled." },
      login: { kind: "component", title: "Login-node steps", subtitle: "Need internet", file: "dsarp checkout, learn,  prepare-build, review", details: "Steps that need network access: checking out the commit, mining history for the affinity model, downloading build dependencies once and the language-model review." },
      pfs: { kind: "store", title: "Parallel file system", subtitle: "Shared by all jobs", file: "$PC2PFS", details: "Detector output, checkouts, worktrees and all stage files live here so every job can read what earlier jobs wrote." },
      arrays: { kind: "component", title: "Job arrays", subtitle: "One script per stage", file: "slurm/{ingest,model,plan,evaluate}  _array.sbatch + plan_llm.sbatch", details: "Array jobs process many repositories in parallel. slurm/plan_llm.sbatch runs planning with the language model." },
      shards: { kind: "component", title: "Sharded verify", subtitle: "--shard i/n, --merge", file: "slurm/verify_array.sbatch, verify_shards.sbatch", details: "Shard i of n verifies every n-th group starting at i and writes its own results; a final merge writes verify/verification.json and verify/summary.csv." },
      llm: { kind: "component", title: "LLM server job", subtitle: "vLLM on 4x A100", file: "slurm/llm_server.sbatch", details: "Serves an open-weight model (default openai/gpt-oss-120b) with vLLM and exposes an OpenAI-compatible endpoint. Writes ~/.dsarp/llm.env with a per-job key, removed when the job ends." },
      tests: { kind: "component", title: "Test job", subtitle: "python3 -m pytest -q", file: "slurm/run_tests.sbatch", details: "Runs the DSARP test suite on a compute node: unit tests on synthetic fixtures, plus checks on the study repositories' data when DSARP_DATA is set." },
      end: { ...END, title: "End: results on the cluster", file: "results/<repo>/  on $PC2PFS  (verify/verification.json merged)", details: "All stage folders end up on the parallel file system, ready for dsarp report or the web interface." },
    },
    edges: [
      { from: "start", to: "login", label: "Inputs" },
      { from: "image", to: "arrays", label: "Runs inside" },
      { from: "login", to: "arrays", label: "Prepares data" },
      { from: "arrays", to: "shards", label: "Verify stage" },
      { from: "llm", to: "login", label: "Endpoint for review" },
      { from: "shards", to: "end", label: "Merge" },
    ],
    flow: [0, 2, 1, 3, 5, 4],
  }),
  gridView({
    id: "extractor",
    number: 3,
    name: "Components",
    crumb: "Java extractor",
    parent: { view: "container", node: "extractor" },
    question: "How does the Java extractor build the program model?",
    intro:
      "Read it from Start to End. The extractor is the only Java part of DSARP. It uses the JDK compiler API (JavacTask) so every name is resolved the way javac resolves it, walks the attributed trees with a TreePathScanner and writes tab-separated tables that the Python side reads back.",
    boundaryLabel: "Java extractor [container]  java-helpers/extractor/",
    rows: [[null, "start", null], ["main", "parse", "attribute"], ["types", "scanner", "diag"], [null, "deps", null], [null, "end", null]],
    nodes: {
      start: { ...START, title: "Start: called by the program model", file: "dsarp/extractor.py  run()  <- dsarp/program.py build_model()", details: "build_model passes the Java files, the source roots, an optional --classpath and the memory limit (default 4g)." },
      main: { kind: "step", title: "Read arguments", subtitle: "Files, sourcepath, classpath", file: "src/main/java/dsarp/extractor/  Main.java", details: "Parses the command-line arguments and starts Extractor.run(out)." },
      parse: { kind: "step", title: "Parse", subtitle: "task.parse()", file: "Extractor.java  JavacTask", details: "Creates a JavacTask with the JDK compiler and parses every file into compilation units." },
      attribute: { kind: "step", title: "Attribute", subtitle: "task.analyze()", file: "Extractor.java  onDiagnostic()", details: "Resolves names, types, overloads and inherited members exactly like javac. Compiler messages are collected by onDiagnostic; unresolved library types are recorded, not fatal." },
      scanner: { kind: "step", title: "Walk the code", subtitle: "Scanner extends TreePathScanner", file: "Extractor.java  class Scanner", details: "Visits imports, classes, methods, fields, blocks, new expressions, method calls, method references, annotations and identifiers, and records each reference." },
      types: { kind: "step", title: "Types and members", subtitle: "Every class and member", file: "types.tsv, members.tsv, files.tsv", details: "Types with kind, package, top-level and outer type, file, lines, visibility, abstract, final, static, deprecated. Members with kind, owner, visibility, flags, parameters and lines. Files with package, top-level types, lines and imports." },
      deps: { kind: "step", title: "Dependencies", subtitle: "source, target, kind, count", file: "deps.tsv", details: "Kinds: import, extends, implements, new, call, method_ref, annotation, type_ref, field_access. Each row has a count and the first line where it occurs." },
      diag: { kind: "step", title: "Diagnostics", subtitle: "Errors, unresolved types", file: "diagnostics.tsv, errors.tsv", details: "Counts of diagnostics by kind and key, and the compiler errors with file, line, code and message. The top ones are summarised in model.json." },
      end: { ...END, title: "End: tables for the program model", file: "results/<repo>/model/extractor/*.tsv  -> read by extractor.load()", details: "dsarp/extractor.py load() reads the tables; dsarp/program.py adds test, API, wiring and change-count columns and writes the model folder." },
    },
    edges: [
      { from: "start", to: "parse", label: "Starts JVM" },
      { from: "main", to: "parse", label: "Files" },
      { from: "parse", to: "attribute", label: "Trees" },
      { from: "attribute", to: "scanner", label: "Symbols" },
      { from: "scanner", to: "types", label: "Declarations" },
      { from: "scanner", to: "deps", label: "References" },
      { from: "attribute", to: "diag", label: "Messages" },
      { from: "diag", to: "end", label: "Written", elbow: true },
      { from: "types", to: "end", label: "Written", elbow: true },
      { from: "deps", to: "end", label: "Written" },
    ],
  }),
  gridView({
    id: "store",
    number: 3,
    name: "Components",
    crumb: "Artifact store",
    parent: { view: "container", node: "store" },
    question: "Which files does each stage leave behind?",
    intro:
      "Read it from Start to End. Every stage hands over to the next through files under results/<repo>/. Manifests store input hashes, so runs are reproducible, Slurm jobs can continue where another stopped, and the web interface needs no database.",
    boundaryLabel: "Artifact store [container]  results/<repo>/",
    w: 205, gapX: 40, h: 120,
    rows: [[null, "raw", null, null], ["s1", "s2", "s3", "s4"], ["s9", "s8", "s57", null], [null, "end", null, null]],
    nodes: {
      raw: { ...START, w: 460, title: "Start: detector output", file: "$DSARP_DATA/Arcan/<Repo>/   $DSARP_DATA/Designite/<repo>/", details: "Arcan's smell-characteristics.csv, smell-affects.csv and component-metrics.csv, and Designite's ArchitectureSmells.csv, DesignSmells.csv, TypeMetrics.csv and more. Kept outside the git repository." },
      s1: { kind: "store", title: "Stage 1 files", subtitle: "Merged tables", file: "results/<repo>/*.csv", details: "smells.csv, components.csv and manifest.json (SHA-256 of every input file, counts and warnings), directly in results/<repo>/." },
      s2: { kind: "store", title: "Stage 2 folder", subtitle: "Program model", file: "results/<repo>/model/", details: "files.csv, types.csv, members.csv, deps.csv, packages.csv, modules.json, wiring.csv, cochange.csv, model.json, and extractor/ with the raw .tsv tables." },
      s3: { kind: "store", title: "Stage 3 folder", subtitle: "Groups and scopes", file: "results/<repo>/triage/", details: "smells_triaged.csv, groups.csv, scopes.json, detected_baseline.csv and triage.json." },
      s4: { kind: "store", title: "Stage 4 folder", subtitle: "Affinity model", file: "results/<repo>/learn/", details: "moves.csv (class moves mined from git), dataset.csv (training rows) and affinity.json (the learned model)." },
      s57: { kind: "store", title: "Stage 5-7 folder", subtitle: "Plans", file: "results/<repo>/plans/", details: "plans.json with every group, plan, simulation and check; operations.csv with one row per step; summary.csv with one row per plan; report.md with the explanation (dsarp explain or plan --explain)." },
      s8: { kind: "store", title: "Stage 8 folders", subtitle: "Baseline, verification", file: "results/<repo>/baseline/, verify/", details: "baseline/: the original build, test results and coverage. verify/<group>/: plan.patch, rewrite.yml, operations.json, compat.patch, steps/, api/, detector re-runs, verification.json. verify/verification.json and summary.csv for the run." },
      s9: { kind: "store", title: "Stage 9 files", subtitle: "Report, evaluation", file: "results/<repo>/evaluation/", details: "evaluation/results.csv, summary.csv and evaluation.json from dsarp evaluate." },
      end: { ...END, w: 460, title: "End: self-contained report", file: "results/<repo>/report.html", details: "dsarp report writes one HTML file with all groups, plans, scores, steps, verification results and patches. It needs no server." },
    },
    edges: [
      { from: "raw", to: "s1", label: "ingest" },
      { from: "s1", to: "s2", label: "model" },
      { from: "s2", to: "s3", label: "triage" },
      { from: "s3", to: "s4", label: "learn" },
      { from: "s4", to: "s57", label: "plan" },
      { from: "s57", to: "s8", label: "verify" },
      { from: "s8", to: "s9", label: "evaluate" },
      { from: "s8", to: "end", label: "report" },
    ],
  }),

  // ---------- Level 4: inside the pipeline components ----------
  gridView({
    id: "detectors-code",
    number: 4,
    name: "Code",
    crumb: "Detector adapters",
    parent: { view: "component", node: "detectors" },
    question: "How are two tools' formats turned into one?",
    intro:
      "Read it from Start to End. load() picks the adapter for each configured detector. Each adapter returns a DetectorResult: shared Smell objects plus a component table. Later stages only see these shared structures, never a tool's own file format.",
    boundaryLabel: "Detector adapters [component]  dsarp/detectors/",
    h: 150, w: 260, gapX: 60,
    rows: [[null, "start", null], ["arcan", "load", "designite"], ["stype", "smell", "result"], [null, null, "end"]],
    nodes: {
      start: { ...START, title: "Start: detector entries of the config", file: "configs/<repo>.yaml  detectors: [tool, path, module, path_root]", details: "Each detector entry becomes a DetectorInput. Paths resolve against DSARP_DATA." },
      arcan: { kind: "function", title: "Arcan adapter", subtitle: "Arcan CSVs", file: "dsarp/detectors/arcan.py", members: ["smell-characteristics.csv", "smell-affects.csv", "component-metrics.csv", "-> DetectorResult"], details: "Maps Arcan's cycles, hubs and unstable dependencies to shared Smell objects with their members and central element." },
      load: { kind: "function", title: "load(inp)", subtitle: "Dispatch by tool", file: "dsarp/detectors/__init__.py", members: ["inp: DetectorInput", "tool: arcan | designite", "-> DetectorResult"], details: "Called by ingest once per configured detector. Chooses the adapter by tool name." },
      designite: { kind: "function", title: "Designite adapter", subtitle: "Designite CSVs", file: "dsarp/detectors/designite.py", members: ["ArchitectureSmells.csv", "TypeMetrics.csv", "...other CSVs", "-> DetectorResult"], details: "Maps god component, feature concentration, scattered functionality, dense structure, ambiguous interface, cycles and unstable dependencies." },
      stype: { kind: "class", title: "SmellType, Level", subtitle: "Enums", file: "dsarp/model.py", members: ["cyclic_dependency, ...", "god_component, ...", "UNKNOWN", "Level: package|class|system"], details: "Eight canonical smell types (the union of Arcan and Designite) plus UNKNOWN, and three levels." },
      smell: { kind: "class", title: "Smell", subtitle: "Dataclass", file: "dsarp/model.py", members: ["smell_id = tool:local_id", "smell_type, level", "members, central", "related, groups, attributes"], details: "One detected smell in the shared format. groups is used for feature concentration; attributes hold tool-specific values such as Severity." },
      result: { kind: "class", title: "DetectorResult", subtitle: "Dataclass", file: "dsarp/model.py", members: ["tool, version", "smells: list[Smell]", "components: DataFrame", "warnings"], details: "Everything one tool reported. components needs name, kind (package or class), file_path and module, plus any numeric metric columns." },
      end: { ...END, w: 300, title: "End: to ingest", file: "dsarp/ingest.py  ingest()", details: "ingest() receives one DetectorResult per detector and merges them (stage 1)." },
    },
    edges: [
      { from: "start", to: "load", label: "DetectorInput" },
      { from: "load", to: "arcan", label: "Arcan" },
      { from: "load", to: "designite", label: "Designite" },
      { from: "load", to: "result", label: "Returns" },
      { from: "result", to: "smell", label: "smells" },
      { from: "smell", to: "stype", label: "Typed by" },
      { from: "result", to: "end", label: "Merged next" },
    ],
  }),
  gridView({
    id: "ingest-code",
    number: 4,
    name: "Code",
    crumb: "Ingest",
    parent: { view: "component", node: "ingest" },
    question: "Which functions normalise the detector output?",
    intro:
      "Read it from Start to End, following the numbers. ingest(cfg) is a straight pipeline of private functions in one file. It never drops a smell: it only adds flags and links that stage 3 uses to decide.",
    boundaryLabel: "Ingest [component]  dsarp/ingest.py",
    h: 150, w: 260, gapX: 60,
    rows: [[null, "start", null], ["ingest", "commit", "rel"], ["table", "merge", "annotate"], ["write", null, null], [null, "end", null]],
    nodes: {
      start: { ...START, title: "Start: config + detector output", file: "configs/<repo>.yaml  +  $DSARP_DATA/...   (dsarp ingest)", details: "dsarp ingest loads the config and calls ingest(cfg)." },
      ingest: { kind: "function", title: "ingest(cfg)", subtitle: "Entry point", file: "dsarp/ingest.py", members: ["detectors.load(d) per tool", "runs steps 1-6", "-> IngestResult"], details: "Loads every configured detector and runs the steps below in order." },
      commit: { kind: "function", title: "_resolve_commit", subtitle: "Which code was analysed?", file: "dsarp/ingest.py", members: ["40-hex version = commit", "missing -> use reported", "differs -> MISMATCH"], details: "Compares the commit in the config with the version each tool reports." },
      rel: { kind: "function", title: "_relativize", subtitle: "Repository paths", file: "dsarp/ingest.py", members: ["root = path_root", "else infer_repo_root()", "file_path_abs -> file_path"], details: "Makes all file paths relative to the repository root (helpers in dsarp/paths.py); the root per tool is stored as analysis_roots." },
      annotate: { kind: "function", title: "_annotate_classes", subtitle: "Label every class", file: "dsarp/ingest.py", members: ["module", "is_test, is_generated", "is_test_module", "has_source"], details: "Labels each class with its module and whether it is test or generated code." },
      merge: { kind: "function", title: "_merge_components", subtitle: "One component table", file: "dsarp/ingest.py", members: ["role: source|parent|external", "modules_count > 1 = split", "<tool>_<metric> columns", "tools reporting it"], details: "Deduplicates classes (prefers rows with a source file), builds packages and gives every package a role." },
      table: { kind: "function", title: "_smell_table", subtitle: "Cross-tool matching", file: "dsarp/ingest.py", members: ["_match_key, _cross_match", "_best_overlap (Jaccard)", "_member_flags", "matched_with, confirmed_by"], details: "One row per smell. Matching key: type, level and centre for hub, unstable and god smells, otherwise type, level and member set." },
      write: { kind: "function", title: "write(result, out)", subtitle: "Save stage 1", file: "dsarp/ingest.py", members: ["smells.csv", "components.csv", "manifest.json (SHA-256)"], details: "Writes the two tables and the manifest with input hashes, counts by tool and type, and all warnings." },
      end: { ...END, title: "End: stage 1 output", file: "results/<repo>/smells.csv, components.csv, manifest.json", details: "Read next by dsarp model (coverage check) and dsarp triage." },
    },
    edges: [
      { from: "start", to: "ingest", label: "cfg" },
      { from: "ingest", to: "commit", label: "1" },
      { from: "commit", to: "rel", label: "2" },
      { from: "rel", to: "annotate", label: "3" },
      { from: "annotate", to: "merge", label: "4" },
      { from: "merge", to: "table", label: "5" },
      { from: "table", to: "write", label: "6" },
      { from: "write", to: "end", label: "Saved" },
    ],
  }),
  gridView({
    id: "program-code",
    number: 4,
    name: "Code",
    crumb: "Program model",
    parent: { view: "component", node: "program" },
    question: "How is the program model built and read?",
    intro:
      "Read it from Start to End. build_model collects files, build structure, extractor tables, history and wiring, enriches them and writes the model folder. ProgramModel reads that folder back and gives every later stage its graphs.",
    boundaryLabel: "Program model [component]  dsarp/program.py",
    h: 150, w: 260, gapX: 60,
    rows: [[null, "start", null], ["discover", "build", "buildinfo"], ["extractor", "history", "wiring"], ["model", "align", null], [null, "end", null]],
    nodes: {
      start: { ...START, title: "Start: checkout at the commit", file: "<workdir>/<repo>  (dsarp checkout)  +  configs/<repo>.yaml", details: "dsarp model builds the model of a checked-out repository; it warns with MISMATCH if HEAD is not the configured commit." },
      build: { kind: "function", title: "build_model(cfg, repo, out)", subtitle: "Entry point", file: "dsarp/program.py", members: ["include_tests=True", "memory='4g'", "history_commits=3000", "checks HEAD == commit"], details: "Runs the whole stage and writes the model folder." },
      discover: { kind: "function", title: "discover()", subtitle: "Which files?", file: "dsarp/sources.py", members: ["honours exclude_paths", "test / generated flags", "excluded + reason"], details: "Lists Java files and classifies them. Raises an error if no file remains." },
      buildinfo: { kind: "function", title: "read_build(), module_for()", subtitle: "Build modules", file: "dsarp/buildinfo.py", members: ["Maven / Gradle / auto", "module per source folder", "OSGi Export-Package"], details: "Detects the build system and modules. A package is exported by OSGi rules, or otherwise unless a segment is internal, impl, private or shaded." },
      extractor: { kind: "function", title: "run(), load()", subtitle: "Java side", file: "dsarp/extractor.py", members: ["starts the Java extractor", "reads types, deps, members", "files, diagnostics"], details: "Starts java-helpers/extractor and loads its .tsv tables from model/extractor/." },
      history: { kind: "function", title: "mine()", subtitle: "Git history", file: "dsarp/history.py", members: ["max_commits=3000", "skips large commits", "changes per file", "cochange pairs"], details: "Counts how often each file changed and which files change together. Failures become warnings." },
      wiring: { kind: "function", title: "scan()", subtitle: "Non-Java references", file: "dsarp/wiring.py", members: ["ServiceLoader files", "XML naming classes", "in_repo flag"], details: "Finds classes named in non-Java files, so moving them means editing those files too." },
      model: { kind: "class", title: "ProgramModel", subtitle: "Read the folder back", file: "dsarp/program.py", members: ["types, members, deps", "type_graph(...)", "package_graph(...)", "callers(member)"], details: "type_graph edges carry weight, refs and kinds; package_graph skips intra-package edges and counts class_edges." },
      align: { kind: "function", title: "apply_alignment()", subtitle: "jdeps bytecode", file: "dsarp/align.py", members: ["dsarp align writes it", "keeps in_bytecode deps", "only if all modules built"], details: "When a complete alignment exists, only dependencies confirmed in bytecode are used: the view Arcan sees." },
      end: { ...END, title: "End: the model folder", file: "results/<repo>/model/  (types, members, deps, packages ... model.json)", details: "files.csv, types.csv, members.csv, deps.csv, packages.csv, modules.json, wiring.csv, cochange.csv, model.json and extractor/. Used by triage, learn, plan and verify through ProgramModel." },
    },
    edges: [
      { from: "start", to: "build", label: "dsarp model" },
      { from: "build", to: "discover", label: "Files" },
      { from: "build", to: "buildinfo", label: "Modules" },
      { from: "build", to: "extractor", label: "Tables" },
      { from: "build", to: "history", label: "Changes" },
      { from: "build", to: "wiring", label: "Wiring" },
      { from: "extractor", to: "model", label: "Read back" },
      { from: "model", to: "align", label: "Bytecode view" },
      { from: "align", to: "end", label: "Used by stages 3-8" },
    ],
  }),
  gridView({
    id: "triage-code",
    number: 4,
    name: "Code",
    crumb: "Triage",
    parent: { view: "component", node: "triage" },
    question: "How are smells kept, grouped and ranked?",
    intro:
      "Read it from Start to End. triage() builds lookup tables and graphs from the program model, decides for every smell, groups the kept ones, computes metrics, scope and quick fixes, ranks the groups, and re-detects smells on the production model as a baseline. Everything except detect_model is in dsarp/triage.py.",
    boundaryLabel: "Triage [component]  dsarp/triage.py",
    h: 150, w: 260, gapX: 60,
    rows: [[null, "start", null], ["index", "triage", "detect"], ["decide", "groups", "prio"], [null, "quick", null], [null, "end", null]],
    nodes: {
      start: { ...START, title: "Start: stage 1 + stage 2 output", file: "results/<repo>/smells.csv  +  results/<repo>/model/", details: "dsarp triage reads the merged smells from ingest and the program model." },
      triage: { kind: "function", title: "triage()", subtitle: "Entry point", file: "dsarp/triage.py", members: ["ingest_dir, model_dir, out", "builds _Index", "groups + ranks", "-> TriageResult"], details: "Runs the whole stage and writes the triage folder." },
      index: { kind: "class", title: "_Index", subtitle: "Lookups and graphs", file: "dsarp/triage.py", members: ["map_member, is_prod", "package_of", "_scc_index(g)", "production graphs"], details: "Maps detector members to model elements and finds strongly connected components with more than one node." },
      detect: { kind: "function", title: "detect_model()", subtitle: "Baseline re-detection", file: "dsarp/detect.py", members: ["include_tests=False", "th=PIPELINE", "-> detected_baseline.csv"], details: "DSARP's own detection rules on the production model. Package-cycle agreement with Arcan: recall 0.91-0.96, precision 0.94-1.0." },
      decide: { kind: "function", title: "_decide(row, ix)", subtitle: "Keep / drop / report", file: "dsarp/triage.py", members: ["report: dense, system level", "drop: external/test/generated", "cycle kept if shared SCC", "else: central in production"], details: "Each decision carries a reason, so triage.json can count how many smells were dropped and why." },
      groups: { kind: "function", title: "_build_groups()", subtitle: "Groups + scopes", file: "dsarp/triage.py", members: ["cycles: one group per SCC", "others: by central element", "_group_id: C-pac-<sha1>", "pagerank, changes, api"], details: "Merges smells into groups, computes metrics and each group's scope: core, neighbours, packages, core classes." },
      prio: { kind: "function", title: "_prioritise()", subtitle: "Rank groups", file: "dsarp/triage.py", members: ["sev_n*(0.1+pr_n)", "*(1+ch_n)*boost*within", "boost 1.2 if both tools", "within 0.5 if one package"], details: "Priority rounded to six decimals; groups sorted by priority then size; rank 1..n." },
      quick: { kind: "function", title: "_quick_fixes()", subtitle: "Cheap cycle breaks", file: "dsarp/triage.py", members: ["remove_unused_import", "only_used_by_deprecated", "only_uses_deprecated"], details: "For package cycles only: dependencies between core packages that exist only through imports or deprecated code." },
      end: { ...END, title: "End: the triage folder", file: "results/<repo>/triage/  groups.csv, scopes.json, smells_triaged.csv ...", details: "smells_triaged.csv, groups.csv, scopes.json, detected_baseline.csv and triage.json. Read next by dsarp learn and dsarp plan." },
    },
    edges: [
      { from: "start", to: "triage", label: "dsarp triage" },
      { from: "triage", to: "index", label: "Build" },
      { from: "triage", to: "detect", label: "Baseline" },
      { from: "index", to: "decide", label: "Per smell" },
      { from: "decide", to: "groups", label: "Kept" },
      { from: "triage", to: "groups", label: "Group" },
      { from: "groups", to: "prio", label: "Rank" },
      { from: "groups", to: "quick", label: "Cycles" },
      { from: "quick", to: "end", label: "Written" },
      { from: "prio", to: "end", label: "Written", elbow: true },
    ],
    flow: [0, 1, 3, 4, 6, 7, 2, 9, 8],
  }),
  gridView({
    id: "learn-code",
    number: 4,
    name: "Code",
    crumb: "Learned affinity",
    parent: { view: "component", node: "learn" },
    question: "How does DSARP learn where a class belongs?",
    intro:
      "Read it from Start to End. Training rows come from current placements and from moves developers made in git history. Features are computed with the class removed from the candidate package. A logistic regression is fitted and evaluated with folds grouped by package.",
    boundaryLabel: "Learned affinity [component]  dsarp/learn/",
    h: 150, w: 260, gapX: 60,
    rows: [[null, "start", null], ["moves", "dataset", "cands"], ["features", "fit", "eval"], [null, "end", null]],
    nodes: {
      start: { ...START, title: "Start: model + git history", file: "results/<repo>/model/  +  <workdir>/<repo>/.git   (dsarp learn)", details: "dsarp learn needs model/model.json and a git checkout to mine moves (or an existing learn/moves.csv)." },
      moves: { kind: "function", title: "mine(), latest_per_class()", subtitle: "Class moves in git", file: "dsarp/learn/moves.py", members: ["max_commits=20000", "origin p -> destination q", "latest move per class", "-> learn/moves.csv"], details: "A move is used only if the class is production code, still sits in q, p still exists and the module is present in p." },
      dataset: { kind: "function", title: "build_dataset()", subtitle: "Training rows", file: "dsarp/learn/affinity.py", members: ["current: up to 3000 classes", "  1 positive + 6 negatives", "move: q +, p hard negative", "  weight 3.0"], details: "Each row is (class, candidate package, features, label, query id, group). Saved as learn/dataset.csv." },
      cands: { kind: "function", title: "candidate_packages()", subtitle: "Realistic negatives", file: "dsarp/learn/affinity.py", members: ["same build module only", "linked packages first", "then siblings", "truncate to k"], details: "Negatives are packages the class is connected to, sorted by edge weight, then sibling packages." },
      features: { kind: "function", title: "RepoFacts.features()", subtitle: "Six features", file: "dsarp/plan/facts.py", members: ["structural_out / _in", "cochange, semantic", "package_name, log_size", "class removed from pkg"], details: "Removing the class first stops the model from just recognising its current package." },
      fit: { kind: "class", title: "fit() -> AffinityModel", subtitle: "Logistic regression", file: "dsarp/learn/affinity.py", members: ["standardise (mean, std)", "LogisticRegression(C=1.0)", "class_weight='balanced'", "max_iter=2000"], details: "scikit-learn logistic regression on standardised features with per-row sample weights." },
      eval: { kind: "function", title: "evaluate(df, folds=5)", subtitle: "GroupKFold by package", file: "dsarp/learn/affinity.py", members: ["learned vs fixed_weights", "vs structural_only", "top1, MRR", "evaluate_leave_one_repo_out"], details: "Top-1 learned vs fixed: about 0.75 vs 0.68 on Tika, 0.63 vs 0.51 on Struts, 0.58 vs 0.44 on Karaf." },
      end: { ...END, title: "End: the learn folder", file: "results/<repo>/learn/  moves.csv, dataset.csv, affinity.json", details: "affinity.json holds features, coef, intercept, mean, std, trained_on, examples and evaluation. dsarp plan loads it automatically when it exists." },
    },
    edges: [
      { from: "start", to: "dataset", label: "dsarp learn" },
      { from: "moves", to: "dataset", label: "Moves" },
      { from: "cands", to: "dataset", label: "Negatives" },
      { from: "dataset", to: "fit", label: "Rows" },
      { from: "features", to: "fit", label: "X" },
      { from: "fit", to: "eval", label: "Scores" },
      { from: "fit", to: "end", label: "Save" },
    ],
  }),
  gridView({
    id: "verify-code",
    number: 4,
    name: "Code",
    crumb: "Verifier",
    parent: { view: "component", node: "verify" },
    question: "How is a plan checked on the real code?",
    intro:
      "Read it from Start to End. Verifier.verify_plan runs these parts in order for every frozen plan: prepare the code, compile and repair, measure, build, test and grade. Every result is also recorded as a lesson for the next planning round.",
    boundaryLabel: "Verifier [component]  dsarp/verify/",
    h: 150, w: 260, gapX: 60,
    rows: [[null, "start", null], ["ws", "verifier", "lessons"], ["rewrite", "compile", "debug"], ["grade", "build", "measure"], [null, "end", null]],
    nodes: {
      start: { ...START, title: "Start: frozen plans + baseline", file: "results/<repo>/plans/plans.json (dsarp freeze)  +  baseline/", details: "dsarp freeze records the plans and the SHA-256 of every input before anything is tested; dsarp baseline builds the original code and runs the full test suite once." },
      verifier: { kind: "class", title: "Verifier", subtitle: "Orchestrator", file: "dsarp/verify/run.py", members: ["verify_plan(plan)", "verify_group: 3 fallbacks", "shard=(i, n), --workers N", "merge_shards()"], details: "If the recommended plan is not complete, up to three other acceptable plans are tried, in the planner's order (most detector smells removed, then score); each try records its own verdict. --workers N verifies N groups at the same time on one machine." },
      ws: { kind: "class", title: "Workspace", subtitle: "Clean copy", file: "dsarp/verify/workspace.py", members: ["git worktree at commit", "diff() -> plan.patch", "apply_check()"], details: "A clean copy of the checkout per attempt, so local changes never affect the result." },
      lessons: { kind: "class", title: "Lessons", subtitle: "Feedback loop", file: "dsarp/lessons.py", members: ["learn(record, kept, dropped)", "banned operations", "risky classes"], details: "Saved after every group and used by the next planning round (dsarp loop)." },
      rewrite: { kind: "class", title: "Rewriter", subtitle: "Apply the plan", file: "dsarp/verify/rewrite.py", members: ["move files, package lines", "imports, qualified names", "widen members", "compat_stubs()"], details: "Built-in engine plus an OpenRewrite recipe (rewrite.yml) for moves. Compatibility stubs for moved public classes go to compat.patch." },
      compile: { kind: "function", title: "compile_tree(), new_errors()", subtitle: "javac, no libraries", file: "dsarp/verify/compile.py", members: ["compile before and after", "compare the errors", "only new errors count"], details: "Compiles with the JDK compiler and keeps only errors the plan introduced." },
      debug: { kind: "function", title: "keep_passing()", subtitle: "Delta debugging", file: "dsarp/verify/debug.py", members: ["Tester caches results", "max_compiles=30", "_smell_culprit(): 8 runs"], details: "If the full plan adds compile errors, finds the largest subset of operations that compiles and records what was dropped. If the compiled code shows a new smell the simulation did not predict, the plan is tried without each step (last first, up to 8 compiler runs) and the step whose removal leaves no new smell, while the smell still improves, is dropped." },
      measure: { kind: "function", title: "measure(), detector_smells()", subtitle: "Smells on compiled code", file: "dsarp/verify/run.py, instances.py", members: ["target removed?", "new_smells, prediction_matches", "each detector smell: removed,", "smaller, present, not reproduced"], details: "Re-detects smells and compares the real result with the simulator's prediction. Every detector smell triage kept is also checked one by one with the detector's definition (a cycle is present while its elements still form one strongly connected subgraph)." },
      build: { kind: "function", title: "select_tests_scoped(), compare()", subtitle: "Offline build + tests", file: "dsarp/verify/build.py, baseline.py", members: ["tests within hops=2", "mvn -o / gradle --offline", "flaky reruns", "control run on unchanged code"], details: "Builds affected modules (Maven up to package) and runs the tests that reach changed classes, before and after. Tests that still fail are run on the unchanged code with the same build and selection (control run); failures there too do not count against the change. Timeouts: build 3600 s, tests 1800 s." },
      grade: { kind: "function", title: "final_status(), evidence_level()", subtitle: "Accept and grade", file: "dsarp/verify/run.py, apicheck.py, detectors.py", members: ["reflection_gate()", "coverage > 0", "API change (japicmp)", "Arcan/Designite -> 4c"], details: "Accepted only if the smell is removed or reduced, nothing breaks, the patch applies, tests run the change and the API change is allowed. Then the original detectors re-run for grade 4c." },
      end: { ...END, title: "End: the verify folder", file: "results/<repo>/verify/<group>/ ...  +  verification.json, summary.csv", details: "Per group: plan.patch, rewrite.yml, operations.json, compat.patch, steps/, api/, detector re-runs, verification.json and result.json. For the run: verify/verification.json and verify/summary.csv." },
    },
    edges: [
      { from: "start", to: "verifier", label: "dsarp verify" },
      { from: "verifier", to: "ws", label: "Worktree" },
      { from: "ws", to: "rewrite", label: "Apply" },
      { from: "rewrite", to: "compile", label: "javac" },
      { from: "compile", to: "debug", label: "New errors" },
      { from: "debug", to: "measure", label: "Kept ops" },
      { from: "measure", to: "build", label: "Build" },
      { from: "build", to: "grade", label: "Results" },
      { from: "verifier", to: "lessons", label: "Record" },
      { from: "grade", to: "end", label: "Written" },
    ],
    flow: [0, 1, 2, 3, 4, 5, 6, 7, 9, 8],
  }),
  gridView({
    id: "evaluate-code",
    number: 4,
    name: "Code",
    crumb: "Evaluation",
    parent: { view: "component", node: "evaluate" },
    question: "How is DSARP compared with other planners?",
    intro:
      "Read it from Start to End. The harness runs every planner on the same groups with one program model, one candidate set, one simulation and one score. Separate commands add statistics, history checks and human ratings.",
    boundaryLabel: "Evaluation [component]  dsarp/evaluate/",
    h: 150, w: 260, gapX: 60,
    rows: [[null, "start", null], ["nsga", "harness", "random"], ["scored", "summ", "sens"], ["history", "end", "stats"]],
    nodes: {
      start: { ...START, title: "Start: model, groups and affinity", file: "results/<repo>/model/, triage/, learn/affinity.json   (dsarp evaluate)", details: "dsarp evaluate --groups 10 --time-limit 60 --search-time 120 --budget 600, optionally --llm openai and --ablation." },
      harness: { kind: "class", title: "Harness", subtitle: "Runs every planner", file: "dsarp/evaluate/harness.py", members: ["solver, hybrid, search_only", "llm_only (optional)", "hybrid_fixed_affinity", "run(groups=10)"], details: "Defaults: time_limit 60 s, search_time 120 s, budget 600 evaluations, seed 0." },
      nsga: { kind: "function", title: "nsga2()", subtitle: "Genetic baseline", file: "dsarp/evaluate/baselines.py", members: ["population=40", "n_eval = max(hybrid, 600)", "time = 3 x search_time", "same Evaluator"], details: "Multi-objective genetic algorithm. Gets at least as many evaluations as the hybrid." },
      random: { kind: "function", title: "random_search(), llm_only()", subtitle: "Other baselines", file: "dsarp/evaluate/baselines.py", members: ["random operation subsets", "same budget as NSGA-II", "llm_only: one LLM answer"], details: "Random plans as a lower bound, and one language-model answer validated by the same evaluator." },
      scored: { kind: "function", title: "Harness._scored()", subtitle: "Same yardstick", file: "dsarp/evaluate/harness.py", members: ["simulation (Simulator)", "checker (made_public)", "plan_score"], details: "Every plan from every approach is simulated and scored identically. A missing plan scores 0 with found=False." },
      summ: { kind: "function", title: "summarise(), write()", subtitle: "Per approach", file: "dsarp/evaluate/harness.py", members: ["mean score, benefit", "new smells, operations", "removed, best"], details: "Aggregates results per approach and writes the evaluation folder." },
      sens: { kind: "function", title: "sensitivity()", subtitle: "Weight robustness", file: "dsarp/evaluate/harness.py, sensitivity.py", members: ["each weight x 0.5, x 1.5", "recommendation unchanged?", "dsarp sensitivity: thresholds"], details: "Re-scores candidate plans with one weight changed at a time; dsarp sensitivity also checks thresholds." },
      history: { kind: "function", title: "compare()", subtitle: "Did developers agree?", file: "dsarp/evaluate/history.py", members: ["later commits", "optional RefactoringMiner", "dsarp history"], details: "Checks whether developers later made the recommended moves." },
      stats: { kind: "function", title: "Statistics and ratings", subtitle: "dsarp stats, rating", file: "dsarp/evaluate/stats.py, rating.py", members: ["Wilson intervals", "McNemar vs placebo", "Brier score", "Cohen's / Fleiss' kappa"], details: "Confidence intervals, tests against random placebo plans, calibration, and agreement between human raters." },
      end: { ...END, w: 300, title: "End: evaluation folder", file: "results/<repo>/evaluation/", details: "results.csv (every row), summary.csv (per approach) and evaluation.json (summary plus weight sensitivity)." },
    },
    edges: [
      { from: "start", to: "harness", label: "dsarp evaluate" },
      { from: "harness", to: "nsga", label: "Baseline" },
      { from: "harness", to: "random", label: "Baselines" },
      { from: "harness", to: "scored", label: "Score all" },
      { from: "harness", to: "summ", label: "Rows" },
      { from: "summ", to: "end", label: "Written" },
    ],
  }),
];
