// Public topic metadata, generated from the canonical curriculum.
export const topicIndex=[
  {
    "id": "variables",
    "module": "foundation",
    "subject": "development",
    "title": "Programming fundamentals: variables and control flow",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "complexity",
    "module": "foundation",
    "subject": "development",
    "title": "Time and space complexity",
    "tier": 1,
    "minutes": 40,
    "prerequisites": [
      "variables"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "debugging",
    "module": "foundation",
    "subject": "development",
    "title": "Functions, Git and debugging",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "arrays",
    "module": "arrays",
    "subject": "dsa",
    "title": "Arrays and index bounds",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [
      "variables",
      "complexity"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "hashing",
    "module": "arrays",
    "subject": "dsa",
    "title": "Hash maps, sets and frequency counting",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "arrays"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "windows",
    "module": "arrays",
    "subject": "dsa",
    "title": "Two pointers and sliding windows",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "arrays",
      "complexity"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "binary-search",
    "module": "search",
    "subject": "dsa",
    "title": "Binary search",
    "tier": 0,
    "minutes": 50,
    "prerequisites": [
      "arrays",
      "complexity"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "sorting",
    "module": "search",
    "subject": "dsa",
    "title": "Sorting, stability and algorithm selection",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "arrays",
      "complexity"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "lower-bound",
    "module": "search",
    "subject": "dsa",
    "title": "Lower bound and first-match search",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "binary-search"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "linked-lists",
    "module": "linear",
    "subject": "dsa",
    "title": "Linked lists, pointer changes and cycle detection",
    "tier": 0,
    "minutes": 45,
    "prerequisites": [
      "arrays"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "stacks-queues",
    "module": "linear",
    "subject": "dsa",
    "title": "Stacks, queues and deque operations",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "arrays"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "monotonic-stack",
    "module": "linear",
    "subject": "dsa",
    "title": "Monotonic stacks and next greater elements",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "stacks-queues"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "tree-traversal",
    "module": "trees",
    "subject": "dsa",
    "title": "Tree representation and traversals",
    "tier": 0,
    "minutes": 45,
    "prerequisites": [
      "recursion-stack",
      "stacks-queues"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "bst",
    "module": "trees",
    "subject": "dsa",
    "title": "Binary search trees and ordered operations",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "tree-traversal"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "heaps",
    "module": "trees",
    "subject": "dsa",
    "title": "Binary heaps and priority queues",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "tree-traversal",
      "arrays"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "graphs",
    "module": "graphs",
    "subject": "dsa",
    "title": "Graph representation, BFS and DFS",
    "tier": 0,
    "minutes": 45,
    "prerequisites": [
      "stacks-queues"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "shortest-path",
    "module": "graphs",
    "subject": "dsa",
    "title": "Weighted shortest paths and Dijkstra’s algorithm",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "graphs",
      "heaps"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "dependencies",
    "module": "graphs",
    "subject": "dsa",
    "title": "Topological sorting and dependency graphs",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "graphs",
      "graph-union"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "backtracking",
    "module": "advanced",
    "subject": "dsa",
    "title": "Backtracking and recursive search trees",
    "tier": 0,
    "minutes": 45,
    "prerequisites": [
      "recursion-stack",
      "stacks-queues"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "dynamic-programming",
    "module": "advanced",
    "subject": "dsa",
    "title": "Dynamic programming, states and transitions",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "recursion-stack",
      "complexity"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "greedy-bits",
    "module": "advanced",
    "subject": "dsa",
    "title": "Greedy choices and bit operations",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "complexity"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "oop-basics",
    "module": "oop",
    "subject": "oop",
    "title": "Objects, classes and encapsulation",
    "tier": 0,
    "minutes": 45,
    "prerequisites": [
      "variables"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "polymorphism",
    "module": "oop",
    "subject": "oop",
    "title": "Interfaces, polymorphism and substitutability",
    "tier": 1,
    "minutes": 50,
    "prerequisites": [
      "oop-basics"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "solid",
    "module": "oop",
    "subject": "oop",
    "title": "SOLID principles and maintainable designs",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "oop-basics",
      "polymorphism"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "processes",
    "module": "os",
    "subject": "os",
    "title": "Processes and threads",
    "tier": 0,
    "minutes": 45,
    "prerequisites": [
      "variables"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "scheduling",
    "module": "os",
    "subject": "os",
    "title": "CPU scheduling",
    "tier": 1,
    "minutes": 50,
    "prerequisites": [
      "processes"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "memory-sync",
    "module": "os",
    "subject": "os",
    "title": "Shared memory, synchronization and memory visibility",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "processes",
      "os-deadlock"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "sql",
    "module": "dbms",
    "subject": "dbms",
    "title": "SQL joins and relationships",
    "tier": 0,
    "minutes": 50,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "normalization",
    "module": "dbms",
    "subject": "dbms",
    "title": "Database normalization",
    "tier": 1,
    "minutes": 50,
    "prerequisites": [
      "sql"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "transactions-indexes",
    "module": "dbms",
    "subject": "dbms",
    "title": "ACID properties and transaction boundaries",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "sql"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "network-layers",
    "module": "network",
    "subject": "network",
    "title": "OSI model and protocol layers",
    "tier": 0,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "http-dns",
    "module": "network",
    "subject": "network",
    "title": "DNS resolution",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "network-layers"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "routing",
    "module": "network",
    "subject": "network",
    "title": "IP routing, forwarding and congestion",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "network-layers",
      "http-dns"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "apis",
    "module": "build",
    "subject": "development",
    "title": "API contracts and validation",
    "tier": 0,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "testing",
    "module": "build",
    "subject": "development",
    "title": "Testing and error handling",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "security-deploy",
    "module": "build",
    "subject": "development",
    "title": "Authentication and deployment",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "modeling",
    "module": "lld",
    "subject": "design",
    "title": "Low-level design: entities, interfaces and invariants",
    "tier": 0,
    "minutes": 50,
    "prerequisites": [
      "oop-basics",
      "solid"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "patterns",
    "module": "lld",
    "subject": "design",
    "title": "Common design patterns and state machines",
    "tier": 1,
    "minutes": 50,
    "prerequisites": [
      "modeling",
      "polymorphism"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "contracts",
    "module": "lld",
    "subject": "design",
    "title": "Design contracts, error semantics and trade-offs",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "modeling",
      "patterns"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "system-scale",
    "module": "hld",
    "subject": "design",
    "title": "Load balancing and service capacity",
    "tier": 0,
    "minutes": 50,
    "prerequisites": [
      "network-layers"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "caching-queues",
    "module": "hld",
    "subject": "design",
    "title": "Caching and asynchronous work",
    "tier": 1,
    "minutes": 40,
    "prerequisites": [
      "design-api-contracts"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "consistency",
    "module": "hld",
    "subject": "design",
    "title": "Replication, consistency and failover",
    "tier": 1,
    "minutes": 40,
    "prerequisites": [
      "hld-shards"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "quant",
    "module": "aptitude",
    "subject": "aptitude",
    "title": "Percentages, ratios and averages",
    "tier": 0,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "probability",
    "module": "aptitude",
    "subject": "aptitude",
    "title": "Probability and counting",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "reasoning",
    "module": "aptitude",
    "subject": "aptitude",
    "title": "Logical reasoning and verbal clarity",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "resume",
    "module": "career",
    "subject": "interview",
    "title": "Resume and project storytelling",
    "tier": 0,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "interviews",
    "module": "career",
    "subject": "interview",
    "title": "Technical interviews and STAR",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "mock",
    "module": "career",
    "subject": "interview",
    "title": "Timed mocks and revision",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ml-validation",
    "module": "ai-data",
    "subject": "ai-data",
    "title": "Training, validation and testing",
    "tier": 0,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "ml-regression",
    "module": "ai-data",
    "subject": "ai-data",
    "title": "Linear regression and loss",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ml-classification",
    "module": "ai-data",
    "subject": "ai-data",
    "title": "Classification and evaluation",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ece-circuits",
    "module": "electronics",
    "subject": "electronics",
    "title": "DC circuits and Kirchhoff’s laws",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "ece-logic",
    "module": "electronics",
    "subject": "electronics",
    "title": "Digital logic and combinational circuits",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ece-signals",
    "module": "electronics",
    "subject": "electronics",
    "title": "Signals and sampling",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "eee-power",
    "module": "electrical",
    "subject": "electrical",
    "title": "Alternating current and real power",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "eee-transformers",
    "module": "electrical",
    "subject": "electrical",
    "title": "Ideal transformers and machines",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "eee-control",
    "module": "electrical",
    "subject": "electrical",
    "title": "Feedback control fundamentals",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "mech-statics",
    "module": "mechanical",
    "subject": "mechanical",
    "title": "Forces, moments and equilibrium",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "mech-thermo",
    "module": "mechanical",
    "subject": "mechanical",
    "title": "Thermodynamics and first law",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "mech-fluids",
    "module": "mechanical",
    "subject": "mechanical",
    "title": "Fluid continuity and flow rate",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "civil-beams",
    "module": "civil",
    "subject": "civil",
    "title": "Structural loads and simple supports",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "civil-materials",
    "module": "civil",
    "subject": "civil",
    "title": "Stress, strain and elastic behavior",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "civil-soils",
    "module": "civil",
    "subject": "civil",
    "title": "Soil properties and effective stress",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "chem-balance",
    "module": "chemical",
    "subject": "chemical",
    "title": "Material balances in process systems",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "chem-energy",
    "module": "chemical",
    "subject": "chemical",
    "title": "Process energy balances",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "chem-kinetics",
    "module": "chemical",
    "subject": "chemical",
    "title": "Reaction rate and conversion",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "aero-forces",
    "module": "aerospace",
    "subject": "aerospace",
    "title": "Lift, drag, thrust and weight",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "aero-performance",
    "module": "aerospace",
    "subject": "aerospace",
    "title": "Vehicle power and motion",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "robot-kinematics",
    "module": "robotics",
    "subject": "robotics",
    "title": "Forward kinematics of a robot arm",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "robot-sensors",
    "module": "robotics",
    "subject": "robotics",
    "title": "Sensors, actuators and control loops",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "bio-cells",
    "module": "biomedical",
    "subject": "biomedical",
    "title": "Cells, genes and protein expression",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "bio-signals",
    "module": "biomedical",
    "subject": "biomedical",
    "title": "Biomedical signals and sampling",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "mat-structure",
    "module": "materials",
    "subject": "materials",
    "title": "Crystal structure and material defects",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "mat-mechanical",
    "module": "materials",
    "subject": "materials",
    "title": "Mechanical properties and material selection",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "env-water",
    "module": "environmental",
    "subject": "environmental",
    "title": "Water quality and pollutant loading",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "env-energy",
    "module": "environmental",
    "subject": "environmental",
    "title": "Resource efficiency and energy use",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ind-productivity",
    "module": "industrial",
    "subject": "industrial",
    "title": "Productivity, cycle time and bottlenecks",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "ind-optimization",
    "module": "industrial",
    "subject": "industrial",
    "title": "Linear optimization fundamentals",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "energy-power",
    "module": "energy",
    "subject": "energy",
    "title": "Power, energy and capacity",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "energy-conservation",
    "module": "energy",
    "subject": "energy",
    "title": "Conservation and conversion efficiency",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "textile-fibers",
    "module": "textile",
    "subject": "textile",
    "title": "Textile fibers, yarn and fabric construction",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "textile-count",
    "module": "textile",
    "subject": "textile",
    "title": "Yarn linear density",
    "tier": 1,
    "minutes": 30,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ml-regularization",
    "module": "ai-data",
    "subject": "ai-data",
    "title": "Regularization and generalization",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ml-gradient",
    "module": "ai-data",
    "subject": "ai-data",
    "title": "Gradient descent and convergence",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ece-rc",
    "module": "electronics",
    "subject": "electronics",
    "title": "RC circuits and low-pass filters",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "ece-circuits"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "ece-link",
    "module": "electronics",
    "subject": "electronics",
    "title": "Digital communication link budgets",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "eee-three-phase",
    "module": "electrical",
    "subject": "electrical",
    "title": "Balanced three-phase electrical power",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "eee-power"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "eee-control-stability",
    "module": "electrical",
    "subject": "electrical",
    "title": "First-order control dynamics",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "mech-heat-transfer",
    "module": "mechanical",
    "subject": "mechanical",
    "title": "Heat conduction and thermal resistance",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "mech-thermo"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "mech-fatigue",
    "module": "mechanical",
    "subject": "mechanical",
    "title": "Fatigue and engineering design margins",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "civil-bending",
    "module": "civil",
    "subject": "civil",
    "title": "Bending stress and beam sections",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "civil-beams",
      "civil-materials"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "civil-consolidation",
    "module": "civil",
    "subject": "civil",
    "title": "Consolidation and settlement",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "chem-separation",
    "module": "chemical",
    "subject": "chemical",
    "title": "Distillation and separation balances",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "chem-reactors",
    "module": "chemical",
    "subject": "chemical",
    "title": "Ideal reactor sizing and conversion",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "chem-kinetics"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "aero-drag",
    "module": "aerospace",
    "subject": "aerospace",
    "title": "Aerodynamic drag and vehicle performance",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "aero-forces"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "aero-load",
    "module": "aerospace",
    "subject": "aerospace",
    "title": "Aircraft load factor and flight envelopes",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "robot-jacobian",
    "module": "robotics",
    "subject": "robotics",
    "title": "Manipulator Jacobians and motion",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "robot-kinematics"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "robot-motion",
    "module": "robotics",
    "subject": "robotics",
    "title": "Motion planning and stopping constraints",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "bio-enzyme",
    "module": "biomedical",
    "subject": "biomedical",
    "title": "Enzyme kinetics and saturation",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "bio-cells"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "bio-filter",
    "module": "biomedical",
    "subject": "biomedical",
    "title": "Biomedical signal conditioning",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "mat-diffusion",
    "module": "materials",
    "subject": "materials",
    "title": "Diffusion and concentration gradients",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "mat-fracture",
    "module": "materials",
    "subject": "materials",
    "title": "Cracks and fracture mechanics",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "mat-mechanical"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "env-treatment",
    "module": "environmental",
    "subject": "environmental",
    "title": "Water treatment mass balances",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "env-water"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "env-decay",
    "module": "environmental",
    "subject": "environmental",
    "title": "First-order contaminant decay",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ind-inventory",
    "module": "industrial",
    "subject": "industrial",
    "title": "Inventory and economic order quantity",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ind-queue",
    "module": "industrial",
    "subject": "industrial",
    "title": "Production queues and utilization",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "ind-productivity"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "energy-solar",
    "module": "energy",
    "subject": "energy",
    "title": "Solar capacity factor and output",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "energy-storage",
    "module": "energy",
    "subject": "energy",
    "title": "Energy storage sizing and efficiency",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "energy-power"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "textile-fabric",
    "module": "textile",
    "subject": "textile",
    "title": "Fabric mass and construction",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "textile-testing",
    "module": "textile",
    "subject": "textile",
    "title": "Yarn tensile properties and test interpretation",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "textile-count"
    ],
    "contentKind": "teaching",
    "questionCount": 3
  },
  {
    "id": "os-virtual-memory",
    "module": "os",
    "subject": "os",
    "title": "Virtual memory, paging and replacement",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "processes"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "db-query-plan",
    "module": "dbms",
    "subject": "dbms",
    "title": "Indexes, query plans and join cost",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "sql",
      "transactions-indexes"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "hld-capacity",
    "module": "hld",
    "subject": "design",
    "title": "Capacity planning and overload control",
    "tier": 1,
    "minutes": 40,
    "prerequisites": [
      "design-requirements",
      "system-scale"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "graph-union",
    "module": "graphs",
    "subject": "dsa",
    "title": "Disjoint-set union and connected components",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "graphs"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "advanced-dp-cost",
    "module": "advanced",
    "subject": "dsa",
    "title": "Dynamic programming for minimum-cost decisions",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "dynamic-programming"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "network-throughput",
    "module": "network",
    "subject": "network",
    "title": "Bandwidth, latency, throughput and bottlenecks",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "network-layers"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "ml-standardization",
    "module": "ai-data",
    "subject": "ai-data",
    "title": "Feature scaling and exploratory analysis",
    "tier": 0,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ml-probability",
    "module": "ai-data",
    "subject": "ai-data",
    "title": "Bayes rule and uncertain predictions",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ece-transistor",
    "module": "electronics",
    "subject": "electronics",
    "title": "Transistor bias and small-signal amplification",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ece-adc",
    "module": "electronics",
    "subject": "electronics",
    "title": "ADC resolution and quantization",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "eee-line-loss",
    "module": "electrical",
    "subject": "electrical",
    "title": "Transmission and resistive losses",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "eee-motor",
    "module": "electrical",
    "subject": "electrical",
    "title": "Induction motor slip and torque",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "mech-beams",
    "module": "mechanical",
    "subject": "mechanical",
    "title": "Beam deflection and stiffness",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "mech-manufacturing",
    "module": "mechanical",
    "subject": "mechanical",
    "title": "Machining speed and process planning",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "civil-hydrology",
    "module": "civil",
    "subject": "civil",
    "title": "Open-channel flow and stormwater",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "civil-concrete",
    "module": "civil",
    "subject": "civil",
    "title": "Concrete mix proportions and water-cement ratio",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "chem-flow",
    "module": "chemical",
    "subject": "chemical",
    "title": "Pumps and process fluid flow",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "chem-arrhenius",
    "module": "chemical",
    "subject": "chemical",
    "title": "Reaction temperature and Arrhenius kinetics",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "aero-propulsion",
    "module": "aerospace",
    "subject": "aerospace",
    "title": "Thrust, specific impulse and mass flow",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "aero-torque",
    "module": "aerospace",
    "subject": "aerospace",
    "title": "Vehicle gearing and traction",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "robot-odometry",
    "module": "robotics",
    "subject": "robotics",
    "title": "Mobile robot wheel odometry",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "robot-pid",
    "module": "robotics",
    "subject": "robotics",
    "title": "PID control and actuator saturation",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "bio-dilution",
    "module": "biomedical",
    "subject": "biomedical",
    "title": "Laboratory dilution and assay preparation",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "bio-bioreactor",
    "module": "biomedical",
    "subject": "biomedical",
    "title": "Microbial growth and bioreactor monitoring",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "mat-phase",
    "module": "materials",
    "subject": "materials",
    "title": "Binary phase diagrams and lever rule",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "mat-corrosion",
    "module": "materials",
    "subject": "materials",
    "title": "Corrosion penetration and durability",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "env-irrigation",
    "module": "environmental",
    "subject": "environmental",
    "title": "Irrigation demand and water balance",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "env-emissions",
    "module": "environmental",
    "subject": "environmental",
    "title": "Emissions inventories and system boundaries",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ind-quality",
    "module": "industrial",
    "subject": "industrial",
    "title": "Quality yield and defect measurement",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "ind-scheduling",
    "module": "industrial",
    "subject": "industrial",
    "title": "Capacity planning, takt time and bottlenecks",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "energy-thermal",
    "module": "energy",
    "subject": "energy",
    "title": "Thermal system efficiency and heat engines",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "energy-petroleum",
    "module": "energy",
    "subject": "energy",
    "title": "Porous flow and oil reservoir fundamentals",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "textile-spinning",
    "module": "textile",
    "subject": "textile",
    "title": "Drafting and yarn mass control",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "textile-dye",
    "module": "textile",
    "subject": "textile",
    "title": "Dye bath ratio and process mass balance",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "energy-nuclear",
    "module": "energy",
    "subject": "energy",
    "title": "Radioactive decay and half-life",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "array-prefix",
    "module": "arrays",
    "subject": "dsa",
    "title": "Prefix sums and constant-time range queries",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "arrays"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "array-kmp",
    "module": "arrays",
    "subject": "dsa",
    "title": "String matching with KMP",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "array-prefix",
      "lower-bound"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "recursion-stack",
    "module": "foundation",
    "subject": "development",
    "title": "Recursion and the call stack",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "variables"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "trees-trie",
    "module": "trees",
    "subject": "dsa",
    "title": "Tries and prefix search",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "tree-traversal",
      "hashing"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "search-quick",
    "module": "search",
    "subject": "dsa",
    "title": "Quick sort partitioning and recursion bounds",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "sorting"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "linear-deque",
    "module": "linear",
    "subject": "dsa",
    "title": "Deques and sliding-window extrema",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "windows",
      "stacks-queues"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "oop-dependency",
    "module": "oop",
    "subject": "oop",
    "title": "Dependency injection and testable boundaries",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "polymorphism",
      "solid"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "db-isolation",
    "module": "dbms",
    "subject": "dbms",
    "title": "Transaction isolation, anomalies and safe updates",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "transactions-indexes"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "os-deadlock",
    "module": "os",
    "subject": "os",
    "title": "Deadlocks and resource ordering",
    "tier": 2,
    "minutes": 45,
    "prerequisites": [
      "processes"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "build-percentile",
    "module": "build",
    "subject": "development",
    "title": "Performance percentiles and observability",
    "tier": 2,
    "minutes": 60,
    "prerequisites": [],
    "contentKind": "recall",
    "questionCount": 2
  },
  {
    "id": "hld-shards",
    "module": "hld",
    "subject": "design",
    "title": "Sharding, indexing and partition skew",
    "tier": 1,
    "minutes": 40,
    "prerequisites": [
      "design-requirements"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "tcp-handshake",
    "module": "network",
    "subject": "network",
    "title": "TCP connection establishment",
    "tier": 1,
    "minutes": 45,
    "prerequisites": [
      "network-layers"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-requirements",
    "module": "hld",
    "subject": "design",
    "title": "Requirements, latency and reliability targets",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-api-contracts",
    "module": "hld",
    "subject": "design",
    "title": "API contracts, retries and idempotency",
    "tier": 0,
    "minutes": 40,
    "prerequisites": [
      "design-requirements"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-messaging",
    "module": "hld",
    "subject": "design",
    "title": "Message delivery, pub/sub and real-time updates",
    "tier": 1,
    "minutes": 40,
    "prerequisites": [
      "caching-queues"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-storage",
    "module": "hld",
    "subject": "design",
    "title": "Storage engines, objects and search indexes",
    "tier": 1,
    "minutes": 40,
    "prerequisites": [
      "hld-shards"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-service-boundaries",
    "module": "hld",
    "subject": "design",
    "title": "Monoliths, microservices and resilient boundaries",
    "tier": 1,
    "minutes": 40,
    "prerequisites": [
      "design-api-contracts",
      "design-messaging"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-distributed-ordering",
    "module": "hld",
    "subject": "design",
    "title": "Distributed time, ordering and consensus",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "consistency",
      "design-messaging"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-distributed-transactions",
    "module": "hld",
    "subject": "design",
    "title": "Distributed transactions, sagas and outbox",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "design-service-boundaries",
      "consistency"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-production",
    "module": "hld",
    "subject": "design",
    "title": "Deployment, observability and incident recovery",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "design-service-boundaries"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-case-registration",
    "module": "hld",
    "subject": "design",
    "title": "Case study: building a campus registration service",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "design-requirements",
      "design-api-contracts",
      "consistency",
      "design-production"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-security",
    "module": "hld",
    "subject": "design",
    "title": "Authentication, authorization and transport security",
    "tier": 1,
    "minutes": 40,
    "prerequisites": [
      "design-api-contracts"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-rate-limit",
    "module": "hld",
    "subject": "design",
    "title": "Rate limiting, load balancers and edge delivery",
    "tier": 1,
    "minutes": 40,
    "prerequisites": [
      "hld-capacity",
      "design-api-contracts"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-scale-structures",
    "module": "hld",
    "subject": "design",
    "title": "Hash rings, Bloom filters and spatial indexing",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "hld-shards",
      "hashing"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-data-pipelines",
    "module": "hld",
    "subject": "design",
    "title": "Batch, stream and change-data pipelines",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "design-messaging",
      "design-storage"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-case-short-links",
    "module": "hld",
    "subject": "design",
    "title": "Case study: designing a URL shortener",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "design-api-contracts",
      "caching-queues",
      "hld-shards",
      "design-rate-limit"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-case-chat",
    "module": "hld",
    "subject": "design",
    "title": "Case study: designing a reliable chat service",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "design-messaging",
      "design-api-contracts",
      "consistency",
      "design-production"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  },
  {
    "id": "design-case-rate-limiter",
    "module": "hld",
    "subject": "design",
    "title": "Case study: designing a shared API rate limiter",
    "tier": 2,
    "minutes": 50,
    "prerequisites": [
      "design-rate-limit",
      "design-distributed-ordering"
    ],
    "contentKind": "teaching",
    "questionCount": 4
  }
];
