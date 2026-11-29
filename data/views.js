// Inner views: what is inside each container (C4 level 3) and inside each
// pipeline component (C4 level 4). Laid out on a simple grid.

function gridView(spec) {
  const w = spec.w || 250;
  const h = spec.h || 96;
  const gapX = spec.gapX || 75;
  const gapY = spec.gapY || 70;
  const cols = Math.max(...spec.rows.map((r) => r.length));
  const totalW = cols * w + (cols - 1) * gapX;
  const x0 = (1000 - totalW) / 2;
  const top = 40;
  const nodes = [];
  spec.rows.forEach((row, r) => {
    row.forEach((id, c) => {
      if (!id) return;
      const n = spec.nodes[id];
      nodes.push({ id, w, h, ...n, x: x0 + c * (w + gapX), y: top + r * (h + gapY) });
    });
  });
  const rowsH = spec.rows.length * h + (spec.rows.length - 1) * gapY;
  const boundary = { x: x0 - 25, y: 15, w: totalW + 50, h: rowsH + 25 + 45, label: spec.boundaryLabel };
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
    edges: spec.edges,
    flow: spec.flow || spec.edges.map((_, i) => i),
  };
}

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
      "The web interface is a small server written only with the Python standard library. The browser UI talks to it with an access token; the server turns form choices into the same stage commands the CLI runs, starts them locally, in Apptainer or as Slurm jobs, and renders the files each stage wrote.",
    boundaryLabel: "Web interface [container]",
    rows: [[null, "ui", null], [null, "server", null], ["stages", "jobs", "results"]],
    nodes: {
      ui: {
        kind: "component", title: "Browser UI", subtitle: "static/",
        tech: "dsarp/web/static/",
        details: "Four pages: Projects (a card per config, form for new projects), Pipeline (live flowchart of stages 0 to 9 with options, the equivalent CLI command and logs), Results (charts and tables per stage, group pages with plans, score breakdown, steps, verification, patches and OpenRewrite recipes) and Jobs (status, logs, Slurm scripts, cancel).",
        bullets: ["Projects, Pipeline, Results, Jobs", "Shows the equivalent CLI command"],
      },
      server: {
        kind: "component", title: "HTTP server", subtitle: "127.0.0.1 + token",
        tech: "dsarp/web/server",
        details: "Started with dsarp serve or python3 -m dsarp.web. Listens on 127.0.0.1 only and prints a token that the browser must send. On Noctua 2 it runs on a login node and is reached through an SSH tunnel.",
        bullets: ["Standard library only", "Token protects every request"],
      },
      stages: {
        kind: "component", title: "Stage catalogue", subtitle: "Options per stage",
        tech: "dsarp/web/stages",
        details: "Describes stages 0 to 9, their options and how each maps to a dsarp command, so a run from the UI is exactly reproducible from the terminal.",
        bullets: ["One entry per stage", "Builds the CLI command"],
      },
      jobs: {
        kind: "component", title: "Job runner", subtitle: "local / container / slurm",
        tech: "dsarp/web/jobs",
        details: "Runs a stage in one of three modes: local process, Apptainer container, or one sbatch job per stage. Chained runs use Slurm afterok dependencies so the next stage starts only if the previous one succeeded. State is kept in .dsarp-web/.",
        bullets: ["Three execution modes", "afterok chaining", "Logs and cancellation"],
      },
      results: {
        kind: "component", title: "Results reader", subtitle: "Charts from stage files",
        tech: "dsarp/web/results",
        details: "Reads the CSV and JSON files every stage wrote and turns them into charts, tables and group pages, including patches and OpenRewrite recipes from verification.",
        bullets: ["No database: reads stage files", "Group pages with patches"],
      },
    },
    edges: [
      { from: "ui", to: "server", label: "Requests + token" },
      { from: "server", to: "stages", label: "Stage options" },
      { from: "server", to: "jobs", label: "Start / cancel" },
      { from: "server", to: "results", label: "Render outputs" },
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
      "The dsarp command has one sub-command per stage, grouped here in the order they are normally run. Every command reads the previous stage's files and writes its own, so any stage can be re-run on its own.",
    boundaryLabel: "Command line [container]",
    rows: [["setup", "analysis", "planning"], ["other", "evaluation", "verification"]],
    nodes: {
      setup: {
        kind: "component", title: "Setup and data", subtitle: "checkout, detect, ingest",
        tech: "dsarp checkout | detect | check | ingest | summary",
        details: "Check out the configured commit, run or import the detectors, check the inputs and build the merged smell and component tables.",
        bullets: ["Config: name, repo_url, commit, build, detectors", "Paths resolve against DSARP_DATA"],
      },
      analysis: {
        kind: "component", title: "Analysis", subtitle: "model, triage, learn",
        tech: "dsarp model | align | triage | calibrate | learn",
        details: "Build the program model (optionally aligned with jdeps bytecode), triage and rank smell groups, calibrate thresholds and learn the affinity model from the repository's history.",
        bullets: ["--classpath improves resolution", "learn mines history on a login node"],
      },
      planning: {
        kind: "component", title: "Planning", subtitle: "plan, review, explain",
        tech: "dsarp plan | review | explain",
        details: "Plan the top groups with the constraint solver and tree search, optionally let a language model review steps, and write the explanation report.",
        bullets: ["--groups, --time-limit, --types", "--backend cpsat|highs", "--api-policy, --compat"],
      },
      verification: {
        kind: "component", title: "Verification", subtitle: "verify, loop, combine",
        tech: "dsarp prepare-build | baseline | verify | loop | combine | advise",
        details: "Prepare the offline build, build the test and coverage baseline once, verify each plan on the real code, repeat plan and verify, combine accepted plans and give design advice where no safe plan exists.",
        bullets: ["verify --build --shard i/n --merge", "--arcan-cmd to re-run Arcan"],
      },
      evaluation: {
        kind: "component", title: "Evaluation", subtitle: "evaluate, stats, history",
        tech: "dsarp history | rating | sensitivity | stats | evaluate",
        details: "Compare planners, compute statistics, check weight sensitivity, check whether developers later made the recommended moves and collect human ratings.",
        bullets: ["Seven planners compared", "Wilson, McNemar, kappa"],
      },
      other: {
        kind: "component", title: "Other", subtitle: "report, serve",
        tech: "dsarp report | llm-models | serve",
        details: "Write the self-contained report.html, list available language models, and start the web interface.",
        bullets: ["report.html needs no server"],
      },
    },
    edges: [
      { from: "setup", to: "analysis", label: "Tables" },
      { from: "analysis", to: "planning", label: "Groups" },
      { from: "planning", to: "verification", label: "plans.json" },
      { from: "verification", to: "evaluation", label: "Grades" },
      { from: "evaluation", to: "other", label: "Report" },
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
      "Docker is not available on Noctua 2, so DSARP runs inside an Apptainer image. Compute nodes may have no internet, so steps that download or mine history run on login nodes, while the heavy stages run as Slurm job arrays with verification sharded across jobs.",
    boundaryLabel: "Slurm + Apptainer [container]",
    rows: [["image", "login", "pfs"], ["arrays", "shards", "llm"], ["tests", null, null]],
    nodes: {
      image: {
        kind: "component", title: "Apptainer image", subtitle: "containers/",
        tech: "containers/ (Apptainer definition)",
        details: "The container definition with Python, the JDK and the tools DSARP needs. It is built on a login node with bind mounts disabled.",
        bullets: ["Replaces Docker on the cluster"],
      },
      login: {
        kind: "component", title: "Login-node steps", subtitle: "Need internet",
        tech: "checkout, learn, prepare-build, review",
        details: "Steps that need network access: cloning and checking out the commit, mining history for the affinity model, downloading build dependencies once, and the language-model review.",
        bullets: ["Compute nodes may be offline"],
      },
      pfs: {
        kind: "store", title: "Parallel file system", subtitle: "$PC2PFS",
        tech: "$PC2PFS",
        details: "Detector output, checkouts, worktrees and all stage files live on the parallel file system so every job can read what earlier jobs wrote.",
        bullets: ["Shared by all jobs"],
      },
      arrays: {
        kind: "component", title: "Job arrays", subtitle: "slurm/*_array.sbatch",
        tech: "slurm/*_array.sbatch",
        details: "One script per heavy stage (model, plan, verify and others). Array jobs process many repositories or groups in parallel.",
        bullets: ["One sbatch script per stage"],
      },
      shards: {
        kind: "component", title: "Sharded verify", subtitle: "--shard i/n, --merge",
        tech: "dsarp verify --shard i/n, --merge",
        details: "Shard i of n verifies every n-th group starting at i and writes its own result files. A final merge collects them into verification.json and summary.csv.",
        bullets: ["Hours of builds split across jobs"],
      },
      llm: {
        kind: "component", title: "LLM server job", subtitle: "vLLM, 4x A100",
        tech: "slurm/llm_server.sbatch",
        details: "Serves an open-weight model (default openai/gpt-oss-120b) with vLLM on one four-GPU A100 node and exposes an OpenAI-compatible endpoint. It writes ~/.dsarp/llm.env with a per-job key, removed when the job ends.",
        bullets: ["Per-job key", "OpenAI-compatible endpoint"],
      },
      tests: {
        kind: "component", title: "Test job", subtitle: "slurm/run_tests.sbatch",
        tech: "slurm/run_tests.sbatch",
        details: "Runs the DSARP test suite on a compute node: unit tests on synthetic fixtures, plus checks on the study repositories' detector data when DSARP_DATA is set.",
        bullets: ["python3 -m pytest -q"],
      },
    },
    edges: [
      { from: "image", to: "arrays", label: "Runs inside" },
      { from: "login", to: "arrays", label: "Prepares data" },
      { from: "arrays", to: "shards", label: "Verify stage" },
      { from: "llm", to: "login", label: "Endpoint for review" },
    ],
  }),
  gridView({
    id: "extractor",
    number: 3,
    name: "Components",
    crumb: "Java extractor",
    parent: { view: "container", node: "extractor" },
    question: "How does the Java extractor build the program model?",
    intro:
      "The extractor is the only Java part of DSARP. It uses the JDK compiler API so every name is resolved the way javac resolves it, then writes plain tables that the Python side reads back. These boxes are its processing steps.",
    boundaryLabel: "Java extractor [container]",
    rows: [["input", "parse", "attribute"], ["types", "deps", "diag"], [null, "write", null]],
    nodes: {
      input: {
        kind: "step", title: "Source files", subtitle: "files, roots, classpath",
        details: "Receives the discovered Java files (excluded paths removed), the source roots and an optional --classpath. A memory limit (default 4g) is passed to the JVM.",
        bullets: ["Tests included by default", "Generated files flagged"],
      },
      parse: {
        kind: "step", title: "Parse", subtitle: "JDK compiler API",
        details: "Parses every file into syntax trees with the JDK's own compiler API instead of a third-party parser.",
        bullets: ["Same front end as javac"],
      },
      attribute: {
        kind: "step", title: "Attribute", subtitle: "Resolve like javac",
        details: "Runs attribution so overloads, imports, generics and inherited members resolve exactly as javac resolves them. References to libraries that are not on the classpath are recorded, not fatal.",
        bullets: ["Unresolved types recorded"],
      },
      types: {
        kind: "step", title: "Types and members", subtitle: "Classes, methods, fields",
        details: "Collects every type (class, interface, enum, record, annotation) with package, kind, visibility, outer and top-level type, and every member (methods, constructors, fields, initializers) with visibility.",
        bullets: ["Nested types keep their top-level type"],
      },
      deps: {
        kind: "step", title: "Dependencies", subtitle: "Typed and counted",
        details: "Collects source -> target dependencies with a kind and a count: calls, field accesses, method references, imports, inheritance and type references. Member targets use Type#member names.",
        bullets: ["call, field_access, method_ref, import, ..."],
      },
      diag: {
        kind: "step", title: "Diagnostics", subtitle: "Errors, unresolved",
        details: "Keeps compiler errors and unresolved types. The top ones are reported in model.json so missing libraries are visible.",
        bullets: ["Shown in model.json"],
      },
      write: {
        kind: "step", title: "Write tables", subtitle: "types, deps, members, files",
        details: "Writes the tables types, deps, members, files and diagnostics. The Python program model loads them, adds test, API, wiring and change-count columns and builds the type and package graphs.",
        bullets: ["Read back by extractor.load()"],
      },
    },
    edges: [
      { from: "input", to: "parse", label: "Files" },
      { from: "parse", to: "attribute", label: "Trees" },
      { from: "attribute", to: "types", label: "Symbols" },
      { from: "attribute", to: "deps", label: "References" },
      { from: "attribute", to: "diag", label: "Errors" },
      { from: "types", to: "write", label: "Rows" },
      { from: "deps", to: "write", label: "Rows" },
      { from: "diag", to: "write", label: "Rows" },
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
      "Every stage hands over to the next through files. This makes runs reproducible (manifests store input hashes), lets Slurm jobs continue where another stopped, and lets the web interface show results without a database.",
    boundaryLabel: "Artifact store [container]",
    w: 205, gapX: 40,
    rows: [["raw", "s1", "s2", "s3"], ["s9", "s8", "s57", "s4"]],
    nodes: {
      raw: { kind: "store", title: "Detector output", subtitle: "DSARP_DATA", details: "Arcan's smell-characteristics.csv, smell-affects.csv and component-metrics.csv, and Designite's ArchitectureSmells.csv, DesignSmells.csv, TypeMetrics.csv and more. Kept outside the git repository.", bullets: ["Arcan + Designite CSVs"] },
      s1: { kind: "store", title: "Stage 1 files", subtitle: "Merged tables", details: "smells.csv, components.csv and manifest.json with SHA-256 of every input file, counts and warnings.", bullets: ["smells.csv", "components.csv", "manifest.json"] },
      s2: { kind: "store", title: "Stage 2 files", subtitle: "Program model", details: "files.csv, types.csv, members.csv, deps.csv, packages.csv, modules.json, wiring.csv, cochange.csv and model.json.", bullets: ["types, members, deps", "wiring, cochange", "model.json"] },
      s3: { kind: "store", title: "Stage 3 files", subtitle: "Groups and scopes", details: "smells_triaged.csv, groups.csv, scopes.json, detected_baseline.csv and triage.json with counts by reason and the top 10 groups.", bullets: ["groups.csv", "scopes.json", "detected_baseline.csv"] },
      s4: { kind: "store", title: "Stage 4 file", subtitle: "Affinity model", details: "learn/affinity.json: feature names, one coefficient per feature, intercept, standardisation mean and std, repositories trained on and evaluation results.", bullets: ["affinity.json"] },
      s57: { kind: "store", title: "Stage 5-7 files", subtitle: "Plans", details: "plans.json with every group, plan, simulation and check; operations.csv with one row per step; summary.csv with one row per plan; report.md with the explanation.", bullets: ["plans.json", "operations.csv", "report.md"] },
      s8: { kind: "store", title: "Stage 8 files", subtitle: "Verification", details: "Per group: plan.patch, rewrite.yml (OpenRewrite), operations.json, compat.patch, step patches, japicmp output, re-run detector output and verification.json. For the run: verification.json and summary.csv.", bullets: ["plan.patch, rewrite.yml", "compat.patch", "verification.json"] },
      s9: { kind: "store", title: "Stage 9 files", subtitle: "Report, evaluation", details: "report.html (self-contained) and results/evaluation/ with results.csv, summary.csv and evaluation.json.", bullets: ["report.html", "results/evaluation/"] },
    },
    edges: [
      { from: "raw", to: "s1", label: "ingest" },
      { from: "s1", to: "s2", label: "model" },
      { from: "s2", to: "s3", label: "triage" },
      { from: "s3", to: "s4", label: "learn" },
      { from: "s4", to: "s57", label: "plan" },
      { from: "s57", to: "s8", label: "verify" },
      { from: "s8", to: "s9", label: "report" },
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
      "detectors.load picks the adapter for each configured detector. Each adapter returns a DetectorResult: shared Smell objects plus a component table. Later stages only see these shared structures, never a tool's own file format.",
    boundaryLabel: "Detector adapters [component]",
    h: 150, w: 260, gapX: 60,
    rows: [["arcan", "load", "designite"], ["stype", "smell", "result"]],
    nodes: {
      arcan: { kind: "function", title: "arcan.py", subtitle: "Arcan adapter", members: ["smell-characteristics.csv", "smell-affects.csv", "component-metrics.csv", "-> DetectorResult"], details: "Reads Arcan's three CSV files and maps cycles, hubs and unstable dependencies to shared Smell objects with their members and central element." },
      load: { kind: "function", title: "detectors.load(d)", subtitle: "detectors/", members: ["d.tool: arcan | designite", "d.path, d.module", "d.path_root, d.command", "-> DetectorResult"], details: "Called by ingest once per configured detector. Chooses the adapter by tool name." },
      designite: { kind: "function", title: "designite.py", subtitle: "Designite adapter", members: ["ArchitectureSmells.csv", "TypeMetrics.csv", "...other CSVs", "-> DetectorResult"], details: "Reads Designite's CSV output and maps god component, feature concentration, scattered functionality, dense structure, ambiguous interface, cycles and unstable dependencies." },
      stype: { kind: "class", title: "SmellType, Level", subtitle: "model.py (enums)", members: ["cyclic_dependency, ...", "god_component, ...", "UNKNOWN", "Level: package|class|system"], details: "Eight canonical smell types (the union of Arcan and Designite) plus UNKNOWN, and three levels." },
      smell: { kind: "class", title: "Smell", subtitle: "model.py (dataclass)", members: ["smell_id = tool:local_id", "smell_type, level", "members, central", "related, groups, attributes"], details: "One detected smell in the shared format. groups is used for feature concentration; attributes hold tool-specific values such as Severity." },
      result: { kind: "class", title: "DetectorResult", subtitle: "model.py (dataclass)", members: ["tool, version", "smells: list[Smell]", "components: DataFrame", "warnings"], details: "Everything one tool reported. components needs name, kind (package or class), file_path and module, plus any numeric metric columns." },
    },
    edges: [
      { from: "load", to: "arcan", label: "Arcan" },
      { from: "load", to: "designite", label: "Designite" },
      { from: "load", to: "result", label: "Returns" },
      { from: "result", to: "smell", label: "smells" },
      { from: "smell", to: "stype", label: "Typed by" },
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
      "ingest(cfg) is a straight pipeline of private functions. It never drops a smell: it only adds flags and links that stage 3 uses to decide.",
    boundaryLabel: "Ingest [component]",
    h: 150, w: 260, gapX: 60,
    rows: [["ingest", "commit", "rel"], ["table", "merge", "annotate"], ["write", null, null]],
    nodes: {
      ingest: { kind: "function", title: "ingest(cfg)", subtitle: "ingest.py", members: ["detectors.load(d) per tool", "-> IngestResult"], details: "Entry point. Loads every configured detector and runs the steps below in order." },
      commit: { kind: "function", title: "_resolve_commit", subtitle: "Which code was analysed?", members: ["40-hex version = commit", "missing -> use reported", "differs -> MISMATCH warning"], details: "Compares the commit in the config with the version each tool reports." },
      rel: { kind: "function", title: "_relativize", subtitle: "Repository paths", members: ["root = path_root", "else infer_repo_root()", "file_path_abs -> file_path"], details: "Makes all file paths relative to the repository root; the root per tool is stored as analysis_roots." },
      annotate: { kind: "function", title: "_annotate_classes", subtitle: "Label every class", members: ["module", "is_test, is_generated", "is_test_module, has_source"], details: "Labels each class with its module and whether it is test or generated code." },
      merge: { kind: "function", title: "_merge_components", subtitle: "One component table", members: ["role: source|parent|external", "modules_count > 1 = split", "<tool>_<metric> columns", "tools reporting it"], details: "Deduplicates classes (prefer rows with a source file), builds packages from package rows and class packages, and gives every package a role." },
      table: { kind: "function", title: "_smell_table", subtitle: "Cross-tool matching", members: ["_match_key, _cross_match", "_best_overlap (Jaccard)", "_member_flags", "matched_with, confirmed_by"], details: "One row per smell. Matching key: type, level and centre for hub, unstable and god smells, otherwise type, level and member set. Member flags: test_only, test_support_only, generated_only, split_package_members." },
      write: { kind: "function", title: "write(result, out)", subtitle: "Stage 1 outputs", members: ["smells.csv", "components.csv", "manifest.json (SHA-256)"], details: "Writes the two tables and the manifest with input hashes, counts by tool and type, and all warnings." },
    },
    edges: [
      { from: "ingest", to: "commit", label: "1" },
      { from: "commit", to: "rel", label: "2" },
      { from: "rel", to: "annotate", label: "3" },
      { from: "annotate", to: "merge", label: "4" },
      { from: "merge", to: "table", label: "5" },
      { from: "table", to: "write", label: "6" },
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
      "build_model collects files, build structure, extractor tables, history and wiring, enriches them and writes the model folder. ProgramModel reads that folder back and offers the graphs every later stage uses.",
    boundaryLabel: "Program model [component]",
    h: 150, w: 260, gapX: 60,
    rows: [["discover", "build", "buildinfo"], ["extractor", "history", "wiring"], ["model", "align", null]],
    nodes: {
      build: { kind: "function", title: "build_model(cfg)", subtitle: "program.py", members: ["include_tests=True", "memory='4g'", "history_commits=3000", "checks HEAD == commit"], details: "Runs the whole stage and writes files.csv, types.csv, members.csv, deps.csv, packages.csv, modules.json, wiring.csv, cochange.csv and model.json." },
      discover: { kind: "function", title: "sources.discover", subtitle: "Which files?", members: ["honours exclude_paths", "test / generated flags", "excluded + reason"], details: "Lists Java files and classifies them. Raises an error if no file remains." },
      buildinfo: { kind: "function", title: "buildinfo", subtitle: "Maven / Gradle modules", members: ["read_build(repo, build)", "module_for(source module)", "OSGi Export-Package"], details: "Detects the build system and modules. A package is exported by OSGi rules, or otherwise unless a segment is internal, impl, private or shaded." },
      extractor: { kind: "function", title: "extractor.run / load", subtitle: "Java side", members: ["types, deps, members", "files, diagnostics", "keep_raw=True"], details: "Starts the Java extractor and loads its tables." },
      history: { kind: "function", title: "history.mine", subtitle: "Git history", members: ["max_commits=3000", "skips large commits", "changes per file", "cochange pairs"], details: "Counts how often each file changed and which files change together. Failures become warnings, not errors." },
      wiring: { kind: "function", title: "wiring.scan", subtitle: "Non-Java references", members: ["ServiceLoader files", "XML naming classes", "in_repo flag"], details: "Finds classes named in non-Java files, so moving them means editing those files too." },
      model: { kind: "class", title: "ProgramModel", subtitle: "program.py", members: ["types, members, deps", "type_graph(...)", "package_graph(...)", "callers(member)"], details: "Loads the folder. type_graph edges carry weight, refs and kinds; package_graph skips intra-package edges and counts class_edges." },
      align: { kind: "function", title: "align", subtitle: "jdeps bytecode", members: ["apply_alignment(model)", "keeps in_bytecode deps", "only if all modules built"], details: "When dsarp align wrote a complete alignment, only dependencies confirmed in bytecode are used: the view Arcan sees." },
    },
    edges: [
      { from: "build", to: "discover", label: "Files" },
      { from: "build", to: "buildinfo", label: "Modules" },
      { from: "build", to: "extractor", label: "Tables" },
      { from: "build", to: "history", label: "Changes" },
      { from: "build", to: "wiring", label: "Wiring" },
      { from: "extractor", to: "model", label: "Read back" },
      { from: "model", to: "align", label: "Bytecode view" },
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
      "triage() builds lookup tables and graphs from the program model, decides for every smell, groups the kept ones, computes metrics, scope and quick fixes, ranks the groups and re-detects smells on the production model as a baseline.",
    boundaryLabel: "Triage [component]",
    h: 150, w: 260, gapX: 60,
    rows: [["index", "triage", "detect"], ["decide", "groups", "prio"], [null, "quick", null]],
    nodes: {
      triage: { kind: "function", title: "triage()", subtitle: "triage.py", members: ["ingest_dir, model_dir, out", "-> groups.csv, scopes.json", "-> smells_triaged.csv", "-> triage.json"], details: "Entry point of stage 3." },
      index: { kind: "class", title: "_Index", subtitle: "Lookups and graphs", members: ["map_member, is_prod", "package_of", "_scc_index(g)", "production graphs"], details: "Maps detector members to model elements and finds strongly connected components with more than one node." },
      detect: { kind: "function", title: "detect_model", subtitle: "detect.py", members: ["include_tests=False", "th=PIPELINE", "-> detected_baseline.csv"], details: "DSARP's own detection rules on the production model. Package-cycle agreement with Arcan: recall 0.91-0.96, precision 0.94-1.0." },
      decide: { kind: "function", title: "_decide(row, ix)", subtitle: "Keep / drop / report", members: ["report: dense, system level", "drop: external, test, generated", "cycle kept if shared SCC", "else: central in production"], details: "Each decision carries a reason, so triage.json can count how many smells were dropped and why." },
      groups: { kind: "function", title: "_build_groups", subtitle: "Groups + scopes", members: ["cycles: one group per SCC", "others: by central element", "_group_id: C-pac-<sha1>", "pagerank, changes, api"], details: "Merges smells into groups, computes metrics and writes each group's scope: core, neighbours, packages, core classes." },
      prio: { kind: "function", title: "_prioritise", subtitle: "Rank groups", members: ["sev_n*(0.1+pr_n)", "*(1+ch_n)*boost*within", "boost 1.2 if both tools", "within 0.5 if one package"], details: "Priority rounded to six decimals; groups sorted by priority then size; rank 1..n." },
      quick: { kind: "function", title: "_quick_fixes", subtitle: "Cheap cycle breaks", members: ["remove_unused_import", "only_used_by_deprecated", "only_uses_deprecated"], details: "For package cycles only: dependencies between core packages that exist only through imports or deprecated code." },
    },
    edges: [
      { from: "triage", to: "index", label: "Build" },
      { from: "triage", to: "detect", label: "Baseline" },
      { from: "index", to: "decide", label: "Per smell" },
      { from: "decide", to: "groups", label: "Kept" },
      { from: "triage", to: "groups", label: "Group" },
      { from: "groups", to: "prio", label: "Rank" },
      { from: "groups", to: "quick", label: "Cycles" },
    ],
    flow: [0, 2, 3, 5, 6, 1],
  }),
  gridView({
    id: "learn-code",
    number: 4,
    name: "Code",
    crumb: "Learned affinity",
    parent: { view: "component", node: "learn" },
    question: "How does DSARP learn where a class belongs?",
    intro:
      "Training rows come from current placements and from moves developers made in history. Features are computed with the class removed from the candidate package. A logistic regression is fitted and evaluated with folds grouped by package.",
    boundaryLabel: "Learned affinity [component]",
    h: 150, w: 260, gapX: 60,
    rows: [["moves", "examples", "cands"], ["features", "fit", "eval"], [null, "json", null]],
    nodes: {
      moves: { kind: "function", title: "moves", subtitle: "learn/moves.py", members: ["class moves from git", "latest_per_class(moves)", "origin p -> destination q"], details: "A move is used only if the class is production code, still sits in q, p still exists and the module is present in p." },
      examples: { kind: "function", title: "Training rows", subtitle: "current + move", members: ["current: up to 3000 classes", "  1 positive + 6 negatives", "move: q positive, p hard neg.", "  weight 3.0"], details: "Each row is (class, candidate package, features, label, query id, group)." },
      cands: { kind: "function", title: "candidate_packages", subtitle: "Realistic negatives", members: ["same build module only", "linked packages first", "then siblings", "truncate to k"], details: "Negatives are packages the class is connected to, sorted by edge weight, then sibling packages." },
      features: { kind: "function", title: "RepoFacts.features", subtitle: "plan/facts.py", members: ["structural_out / _in", "cochange, semantic", "package_name, log_size", "class removed from pkg"], details: "Six features per (class, package). Removing the class first stops the model from just recognising its current package." },
      fit: { kind: "class", title: "AffinityModel.fit", subtitle: "learn/affinity.py", members: ["standardise (mean, std)", "LogisticRegression(C=1.0)", "class_weight='balanced'", "max_iter=2000"], details: "scikit-learn logistic regression on standardised features with per-row sample weights." },
      eval: { kind: "function", title: "evaluate(df, folds=5)", subtitle: "GroupKFold by package", members: ["learned vs fixed_weights", "vs structural_only", "top1, MRR", "leave-one-repo-out"], details: "Top-1 learned vs fixed: about 0.75 vs 0.68 on Tika, 0.63 vs 0.51 on Struts, 0.58 vs 0.44 on Karaf." },
      json: { kind: "store", title: "affinity.json", subtitle: "One weight per feature", details: "features, coef, intercept, mean, std, trained_on, examples, evaluation. Loaded by RepoFacts, used in move costs and search priors.", bullets: ["Fully inspectable"] },
    },
    edges: [
      { from: "moves", to: "examples", label: "Moves" },
      { from: "cands", to: "examples", label: "Negatives" },
      { from: "examples", to: "fit", label: "Rows" },
      { from: "features", to: "fit", label: "X" },
      { from: "fit", to: "eval", label: "Scores" },
      { from: "fit", to: "json", label: "Save" },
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
      "Verifier.verify_plan runs these parts in order for every frozen plan. The first row prepares the code, the second compiles and repairs, the third measures, builds, tests and grades. Every result is also recorded as a lesson.",
    boundaryLabel: "Verifier [component]",
    h: 150, w: 260, gapX: 60,
    rows: [["ws", "verifier", "lessons"], ["rewrite", "compile", "debug"], ["grade", "build", "measure"]],
    nodes: {
      verifier: { kind: "class", title: "Verifier", subtitle: "verify/run.py", members: ["verify_plan(plan)", "verify_group: 2 fallbacks", "shard=(i, n)", "merge_shards()"], details: "Orchestrates verification. If the recommended plan is not complete, up to two other acceptable plans are tried." },
      ws: { kind: "class", title: "Workspace", subtitle: "verify/workspace", members: ["git worktree at commit", "diff() -> plan.patch", "apply_check()"], details: "A clean copy of the checkout per attempt, so local changes never affect the result." },
      lessons: { kind: "class", title: "Lessons", subtitle: "Feedback", members: ["learn(record, kept, dropped)", "banned operations", "risky classes"], details: "Saved after every group and used by the next planning round." },
      rewrite: { kind: "class", title: "Rewriter", subtitle: "verify/rewrite", members: ["move files, package lines", "imports, qualified names", "widen members", "compat_stubs(), rewrite.yml"], details: "Built-in engine plus an OpenRewrite recipe for moves. Compatibility stubs for moved public classes go to compat.patch." },
      compile: { kind: "function", title: "compile_tree", subtitle: "verify/compile", members: ["javac without libraries", "new_errors(base, after)", "only new errors count"], details: "Compiles before and after with the JDK compiler and compares the errors." },
      debug: { kind: "function", title: "keep_passing", subtitle: "Delta debugging", members: ["Tester caches results", "max_compiles=30", "dropped_operations"], details: "If the full plan adds compile errors, finds the largest subset of operations that compiles and records what was dropped." },
      measure: { kind: "function", title: "measure", subtitle: "Smells on compiled code", members: ["target removed?", "new_smells", "prediction_matches"], details: "Re-detects smells and compares the real result with the simulator's prediction." },
      build: { kind: "function", title: "build.py", subtitle: "Offline build + tests", members: ["select_tests_scoped (hops)", "mvn -o / gradle --offline", "compare(baseline, after)", "flaky reruns"], details: "Builds affected modules and runs the tests that reach changed classes, before and after. Timeouts: build 3600 s, tests 1800 s." },
      grade: { kind: "function", title: "final_status, evidence_level", subtitle: "Accept and grade", members: ["reflection_gate", "coverage > 0", "API within policy (japicmp)", "grade 0 .. 4c"], details: "Accepted only if the smell is removed or reduced, nothing breaks, the patch applies, tests run the change and the API change is allowed. Then Arcan and Designite re-run for 4c." },
    },
    edges: [
      { from: "verifier", to: "ws", label: "Worktree" },
      { from: "ws", to: "rewrite", label: "Apply" },
      { from: "rewrite", to: "compile", label: "javac" },
      { from: "compile", to: "debug", label: "New errors" },
      { from: "debug", to: "measure", label: "Kept ops" },
      { from: "measure", to: "build", label: "Build" },
      { from: "build", to: "grade", label: "Results" },
      { from: "verifier", to: "lessons", label: "Record" },
    ],
  }),
  gridView({
    id: "evaluate-code",
    number: 4,
    name: "Code",
    crumb: "Evaluation",
    parent: { view: "component", node: "evaluate" },
    question: "How is DSARP compared with other planners?",
    intro:
      "The harness runs every planner on the same groups with one program model, one candidate set, one simulation and one score. Separate commands add statistics, history checks and human ratings.",
    boundaryLabel: "Evaluation [component]",
    h: 150, w: 260, gapX: 60,
    rows: [["nsga", "harness", "random"], ["scored", "summ", "sens"], ["history", "stats", "rating"]],
    nodes: {
      harness: { kind: "class", title: "Harness", subtitle: "evaluate/harness.py", members: ["solver, hybrid, search_only", "llm_only (optional)", "hybrid_fixed_affinity", "run(groups=10)"], details: "Defaults: time_limit 60 s, search_time 120 s, budget 600 evaluations, seed 0." },
      nsga: { kind: "function", title: "baselines.nsga2", subtitle: "Genetic baseline", members: ["n_eval = max(hybrid, 600)", "time = 3 x search_time", "same Evaluator"], details: "Multi-objective genetic algorithm. Gets at least as many evaluations as the hybrid." },
      random: { kind: "function", title: "random_search", subtitle: "Random baseline", members: ["random operation subsets", "same budget as NSGA-II"], details: "Lower bound: random plans scored the same way." },
      scored: { kind: "function", title: "_scored", subtitle: "Same yardstick", members: ["p.sim.run (simulation)", "checker (made_public)", "plan_score"], details: "Every plan from every approach is simulated and scored identically. A missing plan scores 0 with found=False." },
      summ: { kind: "function", title: "summarise(df)", subtitle: "Per approach", members: ["mean score, benefit", "new smells, operations", "removed, best"], details: "Writes results/evaluation/results.csv, summary.csv and evaluation.json." },
      sens: { kind: "function", title: "sensitivity", subtitle: "Weight robustness", members: ["each weight x 0.5, x 1.5", "recommendation unchanged?"], details: "Re-scores candidate plans with one weight changed at a time." },
      history: { kind: "function", title: "dsarp history", subtitle: "Did developers agree?", members: ["later commits", "optional RefactoringMiner"], details: "Checks whether developers later made the recommended moves." },
      stats: { kind: "function", title: "dsarp stats", subtitle: "Statistics", members: ["Wilson intervals", "McNemar vs placebo", "Brier score"], details: "Tests against random placebo plans and checks calibration." },
      rating: { kind: "function", title: "dsarp rating", subtitle: "Human ratings", members: ["rating sheets", "Cohen's / Fleiss' kappa"], details: "Agreement between human raters on plan quality." },
    },
    edges: [
      { from: "harness", to: "nsga", label: "Baseline" },
      { from: "harness", to: "random", label: "Baseline" },
      { from: "harness", to: "scored", label: "Score all" },
      { from: "harness", to: "summ", label: "Rows" },
    ],
  }),
];
