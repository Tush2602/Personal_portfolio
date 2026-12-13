/**
 * PROFILE — single source of truth, from Tushar's questionnaire answers
 * (Dec 2026). Do not add metrics or claims that aren't confirmed by him.
 */

export const profile = {
  name: "Tushar Joshi",
  firstName: "Tushar",
  lastName: "Joshi",
  origin: "Uttarakhand, India",
  currentCity: "Chandigarh, India",
  institution: "Punjab Engineering College (PEC), Chandigarh",
  institutionFull: "Punjab Engineering College (PEC), Chandigarh (Deemed to be University)",
  institutionShort: "PEC Chandigarh",
  degree: "B.Tech in Electrical Engineering",
  minor: "Minor in Artificial Intelligence",
  degreeShort: "B.Tech Electrical Engineering",
  currentYear: "3rd year (pre-final year)",
  startYear: 2024,
  gradYear: 2028,
  jeeMainPercentile: "98.13",
  cgpa: "7.7",

  tagline: "Transforming data into intelligence through machine learning.",
  location: "Punjab Engineering College, Chandigarh · India",
  footerLocation: "Uttarakhand & Chandigarh · India",
  heroCaption: "Understanding intelligent systems from first principles",
  heroFocus: ["Machine Learning", "Data Science", "Production Systems"],
  heroStripRight: "Building. Experimenting. Evolving.",
  pitch:
    "Electrical Engineering undergraduate at Punjab Engineering College building genuine machine learning, deep learning, and AI—grounded in mathematics, experimentation, and real engineering.",

  // Section 01
  thesis: ["Building intelligence.", "Learning from data.", "Engineering what matters."],
  leadLine:
    "I build machine learning and deep learning systems, transforming data into meaningful insights and practical solutions through experimentation, modelling and engineering.",
  bio: "I'm Tushar Joshi, an Electrical Engineering undergraduate at Punjab Engineering College, Chandigarh (2024–2028), pursuing a Minor in Artificial Intelligence. My interests lie in Machine Learning, Deep Learning and Data Science, with hands-on experience building predictive models, recommendation systems, forecasting solutions and production-oriented ML pipelines. I enjoy understanding how models work, experimenting with different approaches and turning ideas into working systems.",
  valueTags: ["Machine Learning", "Data-Driven Thinking", "Engineering Mindset"],
  whyMl:
    "What fascinates me about Machine Learning is the ability to teach systems to learn from data and solve problems that aren't explicitly programmed. I enjoy going beyond using existing libraries—understanding algorithms, experimenting with architectures and building things from scratch. I'm constantly learning, building projects and exploring how intelligent systems can make a meaningful difference.",
  summary:
    "I'm an Electrical Engineering undergraduate pursuing a Minor in Artificial Intelligence, with a strong interest in Machine Learning, Deep Learning and Data Science. I enjoy understanding algorithms beyond their implementation, experimenting with different approaches and building complete systems from data processing to deployment.",

  // Availability
  availability: "Open to internships, research & engineering conversations",
  seeking:
    "Seeking Summer 2027 internships in Machine Learning, Deep Learning and Data Science. Open to research collaborations and relevant applied ML opportunities.",
  relocation:
    "Open to relocation for suitable opportunities across India, and to remote and hybrid roles.",
  graduation: "Graduating 2028 · available for summer internships",
} as const;

export const coursework: string[] = [
  "Machine Learning",
  "Deep Learning",
  "Artificial Intelligence",
  "Probability",
  "Statistics",
  "Optimization Algorithms",
  "Linear Algebra",
];

export const interests: string[] = [
  "Machine Learning",
  "Deep Learning",
  "Data Science",
  "Computer Vision",
  "Natural Language Processing",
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
  { id: "programming", label: "Programming", items: ["Python", "SQL"] },
  {
    id: "ml",
    label: "Machine Learning",
    items: [
      "Scikit-learn",
      "Regression",
      "Classification",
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
      "ANN",
      "CNN",
      "Transformers",
      "NLP",
      "Word2Vec",
      "BERT",
      "Embeddings",
      "Attention Mechanisms",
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
      "GARCH",
      "Statistical Forecasting",
    ],
  },
  {
    id: "math",
    label: "Mathematics & Statistics",
    items: ["Statistics", "Probability", "Linear Algebra", "Optimization", "Quantitative Modelling", "Model Evaluation"],
  },
  {
    id: "data",
    label: "Data & Visualization",
    items: ["NumPy", "Pandas", "SciPy", "Matplotlib", "Seaborn", "Plotly", "Power BI", "Tableau", "Excel"],
  },
  {
    id: "eng",
    label: "Engineering & Deployment",
    items: [
      "Flask",
      "FastAPI",
      "Streamlit",
      "Docker",
      "MySQL",
      "MongoDB",
      "PostgreSQL",
      "SQLite",
      "MLflow",
      "Prefect",
      "GitHub Actions",
      "pytest",
      "MLOps",
      "REST APIs",
      "Database Management",
      "Git",
      "GitHub",
      "Hugging Face",
    ],
  },
];

export const careerTargets: string[] = [
  "Machine Learning Engineer",
  "Data Scientist",
  "Applied ML Engineer",
  "Deep Learning Engineer",
  "Research-oriented ML roles",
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
    value: "7.7",
    suffix: "/10",
    label: "B.Tech CGPA at PEC Chandigarh",
    caption: "Electrical Engineering · Class of 2028",
  },
  {
    value: "Top 6",
    suffix: "%",
    label: "Amazon ML Challenge 2026",
    caption: "Ranked 1,800 among 32,000+ teams",
  },
];

export const heroStatement: string[] = ["The data.", "The model.", "The intelligence."];

// ----------------------------------------------------------------------------
// RECOGNITION (About page + section 04 + llms.txt)
// ----------------------------------------------------------------------------
export interface Recognition {
  year: string;
  title: string;
  detail: string;
  kind: "Competition" | "Scholarship" | "Exam" | "Certification" | "Leadership";
}

export const recognition: Recognition[] = [
  {
    year: "2026",
    title: "Amazon ML Challenge",
    detail: "Ranked 1,800 of 32,000+ teams (top 6%) with an F0.5 score of 0.969.",
    kind: "Competition",
  },
  {
    year: "2025",
    title: "Smart India Hackathon — Internal Round",
    detail: "Team Leader, Team Minor Inconvenience · Alumni Data Management problem statement.",
    kind: "Leadership",
  },
  {
    year: "2024–25",
    title: "Reliance Foundation Undergraduate Scholarship",
    detail: "Merit scholarship for academic excellence.",
    kind: "Scholarship",
  },
  {
    year: "2024",
    title: "JEE Main",
    detail: "98.13 percentile.",
    kind: "Exam",
  },
];

export interface Certification {
  title: string;
  issuer: string;
  detail: string;
}

export const certifications: Certification[] = [
  { title: "Introduction to Machine Learning", issuer: "NPTEL", detail: "Silver Elite certificate · Top 5% nationwide" },
  { title: "Advanced SQL", issuer: "HackerRank", detail: "Certification" },
  {
    title: "Professional coursework",
    issuer: "Udemy",
    detail: "Machine Learning, Deep Learning, Computer Vision, Time Series Forecasting, Generative AI and Agentic AI",
  },
];

export interface Leadership {
  role: string;
  context: string;
  detail: string;
  year?: string;
}

export const leadership: Leadership[] = [
  {
    role: "Team Leader",
    context: "Smart India Hackathon — Internal Round",
    detail: "Led Team Minor Inconvenience on the Alumni Data Management problem statement.",
    year: "2025",
  },
  {
    role: "Team Leader",
    context: "Entrepreneurship Project · Wadhwani Foundation programme",
    detail: "Worked on startup ideation and business development as part of the programme.",
  },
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

/** Interlude + About page. */
export const journeyTimeline: TimelineNode[] = [
  {
    year: "2024",
    title: "Building the quantitative foundation.",
    body: "Secured 98.13 percentile in JEE Main and joined PEC Chandigarh for B.Tech in Electrical Engineering.",
  },
  {
    year: "2025",
    title: "Moving from theory to implementation.",
    body: "Developed foundations in Python, machine learning, deep learning, NLP and time series forecasting through hands-on projects.",
  },
  {
    year: "Today",
    title: "Engineering intelligent systems.",
    body: "Building end-to-end ML solutions through CineMate V2, VolWatch and production ML pipelines, combining modelling, experimentation and deployment. Currently learning reinforcement learning.",
    active: true,
  },
  {
    year: "Next",
    title: "Graduating 2028 & beyond.",
    body: "Stepping into ML engineering, data science, applied AI or MLOps.",
  },
];

/** Section 04 Part B — the first three nodes. */
export const foundationTimeline: TimelineNode[] = journeyTimeline.slice(0, 3);

// ----------------------------------------------------------------------------
// PERSPECTIVES (Section 01 + Section 04 Part C tab copy)
// ----------------------------------------------------------------------------
export type PerspectiveMode = "STRUCTURES" | "RIPPLES" | "CONSTELLATION";

export interface Perspective {
  id: "model" | "analyze" | "deploy";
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
    headline: "Teach machines to learn from data.",
    body: "Building predictive models, recommendation systems and deep learning architectures through experimentation, feature engineering and rigorous evaluation.",
    linkLabel: "Explore ML projects",
    href: "/work/cinemate",
  },
  {
    id: "analyze",
    tab: "Analyze",
    mode: "RIPPLES",
    headline: "Discover patterns and extract insights.",
    body: "Exploring statistical learning, time series forecasting and data-driven approaches to understand complex patterns and make better predictions.",
    linkLabel: "Explore forecasting work",
    href: "/work/volwatch",
  },
  {
    id: "deploy",
    tab: "Deploy",
    mode: "CONSTELLATION",
    headline: "Turn machine learning into real-world systems.",
    body: "Developing end-to-end ML pipelines with preprocessing, model tracking, drift monitoring, APIs, containerization and automated retraining.",
    linkLabel: "Explore production builds",
    href: "/work/production-ml-pipeline",
  },
];

/**
 * Section 04 Part C — the same three disciplines, shown through the projects
 * that put them into practice (figures from the case studies in projects.ts).
 */
export const connectPerspectives: Perspective[] = [
  {
    id: "model",
    tab: "Model",
    mode: "STRUCTURES",
    headline: "Model: CineMate V2.",
    body: "Two-Tower collaborative filtering fused with DistilBERT content embeddings reached NDCG@10 of 0.1203—79.9% above an SVD baseline.",
    linkLabel: "Read the CineMate case study",
    href: "/work/cinemate",
  },
  {
    id: "analyze",
    tab: "Analyze",
    mode: "RIPPLES",
    headline: "Analyze: VolWatch.",
    body: "Persistence, EWMA, GARCH, XGBoost and LSTM benchmarked on NIFTY 50 volatility; XGBoost cut error by about 15% across 1,679 trading days.",
    linkLabel: "Read the VolWatch case study",
    href: "/work/volwatch",
  },
  {
    id: "deploy",
    tab: "Deploy",
    mode: "CONSTELLATION",
    headline: "Deploy: the churn pipeline.",
    body: "KS-test drift detection triggers retraining behind a Dockerized FastAPI service—0.84 ROC-AUC and 90.1% recall on churners.",
    linkLabel: "Read the pipeline case study",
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
    body: "Start from the problem and the data, then choose and compare model families for reasons that can be explained—and measured.",
    stack: [
      "Python",
      "Scikit-learn",
      "XGBoost",
      "LightGBM",
      "PyTorch",
      "TensorFlow",
      "CNN",
      "Transformers",
      "BERT",
      "Feature Engineering",
    ],
    steps: [
      "Understand the problem and data",
      "Engineer features and develop models",
      "Evaluate, optimize and interpret results",
    ],
  },
  {
    index: "02",
    domain: "Production ML & MLOps",
    title: "Engineer for reliability, not demos.",
    body: "Package models as reproducible, tracked and containerized services, then watch them for drift once they meet real data.",
    stack: [
      "FastAPI",
      "Flask",
      "Streamlit",
      "Docker",
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "MLflow",
      "Prefect",
      "Git",
      "Hugging Face",
    ],
    steps: [
      "Design reproducible data and training pipelines",
      "Deploy models and build APIs",
      "Monitor drift, evaluate performance and manage retraining",
    ],
  },
  {
    index: "03",
    domain: "Time Series & Quantitative Modelling",
    title: "Model time, uncertainty & signal.",
    body: "Treat sequences as processes, not tables—benchmarking classical and neural forecasters under evaluation that respects time.",
    stack: [
      "ARIMA / SARIMAX",
      "Prophet",
      "GARCH",
      "LSTM",
      "Temporal Fusion Transformer",
      "N-BEATS",
      "Chronos",
      "Parkinson Volatility",
    ],
    steps: [
      "Analyze temporal patterns and statistical properties",
      "Build and benchmark forecasting models",
      "Backtest, validate and optimize",
    ],
  },
];
