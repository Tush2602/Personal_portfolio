/**
 * VERIFIED PROFILE — single source of truth.
 *
 * Only facts supplied by Tushar live here. Do not add metrics, employers,
 * publications or claims that are not verified. Editable placeholders belong
 * in `site.ts`, `projects.ts` (links/screenshots) and `experiments.ts`.
 */

export const profile = {
  name: "Tushar Joshi",
  firstName: "Tushar",
  lastName: "Joshi",
  origin: "Uttarakhand, India",
  institution: "Punjab Engineering College (PEC), Chandigarh",
  institutionShort: "PEC Chandigarh",
  degree: "B.Tech in Electrical Engineering",
  degreeShort: "B.Tech Electrical Engineering",
  startYear: 2024,
  gradYear: 2028,
  jeeMainPercentile: "98.13",
  cgpa: "~8.0",

  tagline: "ML Engineering. Mathematical Modelling. Systems.",
  location: "PEC Chandigarh · India",
  heroCaption: "Understanding intelligent systems from first principles",
  pitch:
    "Electrical Engineering undergraduate at Punjab Engineering College building genuine machine learning, deep learning, and quantitative systems—grounded in mathematics, experimentation, and real engineering.",
  leadLine:
    "I bridge mathematical modelling, machine learning, and production engineering.",
  bio: "Pursuing a B.Tech in Electrical Engineering (2024–2028) at Punjab Engineering College, Chandigarh, while building deep technical capability across machine learning, deep learning, time series forecasting, and quantitative research—focused on genuine engineering over superficial AI hype.",
} as const;

export const interests: string[] = [
  "Machine Learning",
  "Deep Learning",
  "Data Science",
  "Computer Vision",
  "NLP",
  "Time Series Forecasting",
  "Statistical Learning",
  "Quantitative Research",
  "Mathematical Modelling",
  "Model Evaluation & Optimization",
  "Production ML Systems",
];

export interface SkillGroup {
  id: string;
  label: string;
  items: string[];
}

/** Project & learning experience — not claims of professional seniority. */
export const skillGroups: SkillGroup[] = [
  {
    id: "programming",
    label: "Programming",
    items: ["Python", "SQL", "C/C++", "JavaScript (fundamentals)"],
  },
  {
    id: "ml",
    label: "Machine Learning",
    items: [
      "Scikit-learn",
      "Regression & Classification",
      "Decision Trees",
      "Random Forest",
      "XGBoost",
      "LightGBM",
      "SVM",
      "PCA",
      "Clustering",
      "Feature Engineering",
      "Hyperparameter Optimization",
    ],
  },
  {
    id: "dl",
    label: "Deep Learning",
    items: [
      "PyTorch",
      "TensorFlow",
      "Keras",
      "CNN",
      "Neural Networks",
      "NLP",
      "Word2Vec",
      "BERT",
      "Embeddings",
    ],
  },
  {
    id: "ts",
    label: "Time Series",
    items: [
      "ARIMA",
      "SARIMA",
      "SARIMAX",
      "Prophet",
      "LSTM",
      "Temporal Fusion Transformer",
      "N-BEATS",
      "Chronos",
      "Statistical Forecasting",
    ],
  },
  {
    id: "data",
    label: "Data & Visualization",
    items: [
      "Pandas",
      "NumPy",
      "Matplotlib",
      "Seaborn",
      "Power BI",
      "Tableau",
      "Excel",
    ],
  },
  {
    id: "eng",
    label: "Engineering & Deployment",
    items: [
      "Flask",
      "FastAPI",
      "Streamlit",
      "Docker",
      "Redis",
      "MySQL",
      "MongoDB",
      "MLflow",
      "Git & GitHub",
      "Hugging Face",
    ],
  },
];

export const careerTargets: string[] = [
  "Machine Learning Engineer",
  "Data Scientist",
  "Applied ML Engineer",
  "AI Engineer",
  "Research-oriented ML roles",
  "Quantitative Research",
];

// ----------------------------------------------------------------------------
// HERO METRICS STRIP
// ----------------------------------------------------------------------------
export interface Metric {
  value: string;
  /** Trailing symbol rendered in amber */
  suffix: string;
  label: string;
  caption: string;
}

export const heroMetrics: Metric[] = [
  {
    value: "98.13",
    suffix: "%",
    label: "JEE Main percentile",
    caption: "Quantitative & analytical foundation",
  },
  {
    value: "~8.0",
    suffix: "/10",
    label: "B.Tech CGPA at PEC Chandigarh",
    caption: "Electrical Engineering · Class of 2028",
  },
  {
    value: "05",
    suffix: "+",
    label: "Core ML & Quant systems built",
    caption: "Pipelines, vision, forecasting & finance",
  },
];

export const heroStatement: string[] = [
  "The math.",
  "The model.",
  "The real-world system.",
];

// ----------------------------------------------------------------------------
// TIMELINES
// ----------------------------------------------------------------------------
export interface TimelineNode {
  year: string;
  title: string;
  body: string;
  active?: boolean;
}

/** Section 04 Part B — academic & engineering story. */
export const foundationTimeline: TimelineNode[] = [
  {
    year: "2024",
    title: "Entering PEC Chandigarh.",
    body: "Achieved 98.13 percentile in JEE Main and began B.Tech in Electrical Engineering while committing to Python, data science, and core machine learning.",
  },
  {
    year: "2025",
    title: "From models to pipelines.",
    body: "Expanded into PyTorch, TensorFlow, NLP, computer vision, time series forecasting, and full-stack ML deployment tools (FastAPI, Docker, MLflow).",
  },
  {
    year: "Today",
    title: "Deepening ML & Quant rigor.",
    body: "Building modular systems across volatility analysis, drift-monitored pipelines, and recommendation engines while targeting ML Engineer, Data Scientist, and Quantitative Research paths.",
    active: true,
  },
];

/** Interlude — journey timeline. */
export const journeyTimeline: TimelineNode[] = [
  {
    year: "2024",
    title: "Building the quantitative base.",
    body: "Scored 98.13 percentile in JEE Main and joined Punjab Engineering College (PEC), Chandigarh for B.Tech in Electrical Engineering.",
  },
  {
    year: "2025",
    title: "Committing to real ML engineering.",
    body: "Moved beyond theory into Python, Scikit-learn, PyTorch, TensorFlow, time series forecasting, computer vision, and NLP systems.",
  },
  {
    year: "Today",
    title: "Engineering complete intelligent systems.",
    body: "Building VolWatch, CineMate, and drift-monitored production ML pipelines while sharpening mathematical modelling and systems skills (~8.0 CGPA).",
    active: true,
  },
  {
    year: "Next",
    title: "Graduating 2028 & beyond.",
    body: "Stepping into Machine Learning Engineering, Data Science, Applied AI, or Quantitative Research—becoming an engineer who independently designs, evaluates, and ships intelligent systems.",
  },
];

// ----------------------------------------------------------------------------
// PERSPECTIVES (Section 01 + Section 04 Part C tab copy)
// ----------------------------------------------------------------------------
export type PerspectiveMode = "STRUCTURES" | "RIPPLES" | "CONSTELLATION";

export interface Perspective {
  id: "model" | "forecast" | "deploy";
  tab: string;
  mode: PerspectiveMode;
  headline: string;
  body: string;
  linkLabel: string;
  href: string;
}

export const perspectives: Perspective[] = [
  {
    id: "model",
    tab: "Model",
    mode: "STRUCTURES",
    headline: "Understand the mathematics inside.",
    body: "Designing ML and deep learning architectures from first principles rather than relying on black-box wrappers.",
    linkLabel: "Explore ML systems",
    href: "/work",
  },
  {
    id: "forecast",
    tab: "Forecast",
    mode: "RIPPLES",
    headline: "Find signal in noisy sequences.",
    body: "Statistical forecasting, volatility estimation, and quantitative modelling grounded in disciplined evaluation.",
    linkLabel: "Explore quant & forecasting",
    href: "/work/volwatch",
  },
  {
    id: "deploy",
    tab: "Deploy",
    mode: "CONSTELLATION",
    headline: "Turn models into reliable software.",
    body: "End-to-end pipelines with drift detection, retraining workflows, APIs, and containerization.",
    linkLabel: "Explore production builds",
    href: "/work/production-ml-pipeline",
  },
];

// ----------------------------------------------------------------------------
// HOW I WORK (Section 03 accordion + synced steps)
// ----------------------------------------------------------------------------
export interface Discipline {
  index: string;
  domain: string;
  title: string;
  body: string;
  stack: string[];
  steps: [string, string, string];
}

export const disciplines: Discipline[] = [
  {
    index: "01",
    domain: "Machine Learning & Deep Learning",
    title: "Build with mathematical clarity.",
    body: "Start from the objective and the data distribution, then choose model families for reasons that can be explained—and measured.",
    stack: [
      "Python",
      "Scikit-learn",
      "XGBoost",
      "LightGBM",
      "PyTorch",
      "TensorFlow",
      "CNN",
      "BERT",
      "Feature Engineering",
    ],
    steps: [
      "Understand the objective & data distribution",
      "Engineer features & compare model families",
      "Validate rigorously & optimize",
    ],
  },
  {
    index: "02",
    domain: "Time Series & Quantitative Modelling",
    title: "Model time, uncertainty & signal.",
    body: "Treat sequences as processes, not tables—benchmarking classical and neural forecasters under evaluation that respects time.",
    stack: [
      "ARIMA / SARIMAX",
      "Prophet",
      "LSTM",
      "Temporal Fusion Transformer",
      "N-BEATS",
      "Chronos",
      "Parkinson Volatility",
    ],
    steps: [
      "Inspect stationarity, seasonality & volatility",
      "Benchmark statistical & neural forecasters",
      "Stress-test with disciplined backtests",
    ],
  },
  {
    index: "03",
    domain: "Production ML & Systems",
    title: "Engineer for reliability, not demos.",
    body: "Package models as modular, tracked and containerized services, then watch them for drift once they meet real data.",
    stack: [
      "FastAPI",
      "Flask",
      "Streamlit",
      "Docker",
      "Redis",
      "MySQL",
      "MongoDB",
      "MLflow",
      "Git",
      "Hugging Face",
    ],
    steps: [
      "Modularize pipelines & experiment tracking",
      "Containerize APIs & data stores",
      "Monitor drift & automate retraining",
    ],
  },
];
