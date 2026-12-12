/**
 * CORE PROJECTS — 5 verified builds.
 *
 * Verified: titles, categories and one-line descriptions (from Tushar's profile).
 * EDITABLE PLACEHOLDER: `links`, `screenshot`, and anything flagged `VERIFY`.
 * The case-study paragraphs only restate the verified scope; expand them with
 * real specifics (datasets, metrics, decisions) — never invent numbers.
 */

export type ProjectCategory =
  | "MLOps & Monitoring"
  | "Recommendation Systems"
  | "Quantitative Finance"
  | "Computer Vision & ML"
  | "Data Analysis & Prediction";

export type PreviewKind = "pipeline" | "recommender" | "volatility" | "vision" | "ranking";

export interface ProjectLinks {
  github: string | null; // EDITABLE PLACEHOLDER
  demo: string | null; // EDITABLE PLACEHOLDER
}

export interface Project {
  slug: string;
  index: string;
  title: string;
  shortTitle: string;
  /** Uppercase eyebrow shown on cards */
  eyebrow: string;
  category: ProjectCategory;
  /** Archive filter group */
  group: "ML & NLP" | "Data & Quant" | "Systems";
  description: string;
  /** Browser-chrome label on the featured preview frame */
  previewLabel: string;
  previewKind: PreviewKind;
  /** Path under /public. null → render the built-in SVG/HTML preview. */
  screenshot: string | null; // EDITABLE PLACEHOLDER
  /** VERIFY: confirm the exact libraries used before publishing. */
  stack: string[];
  context: string[];
  approach: string[];
  practice: string[];
  links: ProjectLinks;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    slug: "production-ml-pipeline",
    index: "01",
    title: "Production ML Pipeline with Drift Monitoring & Auto-Retraining",
    shortTitle: "Production ML Pipeline",
    eyebrow: "Production ML & MLOps",
    category: "MLOps & Monitoring",
    group: "Systems",
    description:
      "End-to-end machine learning pipeline covering data preprocessing, systematic model experimentation, live drift detection, and automated retraining concepts.",
    previewLabel: "pipeline.mlflow.local",
    previewKind: "pipeline",
    screenshot: null, // EDITABLE PLACEHOLDER e.g. "/images/projects/pipeline.png"
    stack: ["Python", "Scikit-learn", "MLflow", "FastAPI", "Docker"], // VERIFY
    context: [
      "Most ML work stops at a notebook score. This project treats the model as one component of a system that has to keep working after the data starts to change.",
      "The goal was to build the full loop end to end: preprocessing, experimentation, serving, and the monitoring that decides when a model is no longer trustworthy.",
    ],
    approach: [
      "Data preprocessing is separated into reusable, versioned steps so training and inference apply exactly the same transformations.",
      "Model experimentation is run systematically, with runs and parameters tracked so candidates can be compared on equal terms.",
      "Live drift detection compares incoming data against the training distribution, and an automated retraining path is triggered when drift is flagged.",
    ],
    practice: [
      "Modular pipeline stages instead of a single script.",
      "Experiment tracking for reproducibility.",
      "Containerized serving so the same artifact runs locally and in deployment.",
    ],
    links: { github: null, demo: null }, // EDITABLE PLACEHOLDER
    featured: true,
  },
  {
    slug: "cinemate",
    index: "02",
    title: "CineMate — Movie Recommendation System",
    shortTitle: "CineMate",
    eyebrow: "Recommendation Systems",
    category: "Recommendation Systems",
    group: "ML & NLP",
    description:
      "Hybrid movie discovery engine combining MovieLens ratings data and TMDB API metadata with tailored recommendation logic.",
    previewLabel: "cinemate.app",
    previewKind: "recommender",
    screenshot: null, // EDITABLE PLACEHOLDER
    stack: ["Python", "Pandas", "Scikit-learn", "TMDB API", "Streamlit"], // VERIFY
    context: [
      "Ratings alone tell you what people liked; metadata tells you why two films are similar. CineMate combines both signals into a single discovery experience.",
    ],
    approach: [
      "User–item interactions come from the MovieLens ratings data.",
      "Film metadata is pulled from the TMDB API to enrich each title beyond its ID.",
      "Recommendation logic blends collaborative and content signals in a hybrid ranking.",
    ],
    practice: [
      "Separation between data ingestion, feature preparation and ranking logic.",
      "External API access isolated behind its own module.",
    ],
    links: { github: null, demo: null }, // EDITABLE PLACEHOLDER
  },
  {
    slug: "volwatch",
    index: "03",
    title: "VolWatch — Financial Volatility Analysis",
    shortTitle: "VolWatch",
    eyebrow: "Quantitative Finance",
    category: "Quantitative Finance",
    group: "Data & Quant",
    description:
      "Modular financial analytics system featuring market data ingestion, Parkinson volatility estimation, feature engineering, and automated testing.",
    previewLabel: "volwatch.local",
    previewKind: "volatility",
    screenshot: null, // EDITABLE PLACEHOLDER
    stack: ["Python", "Pandas", "NumPy", "pytest"], // VERIFY
    context: [
      "Volatility is the quantity most market models depend on and the one most often estimated carelessly. VolWatch is a modular system for measuring it properly.",
    ],
    approach: [
      "A market data ingestion layer fetches and normalizes price series.",
      "Volatility is estimated with the Parkinson range-based estimator, which uses each period's high and low rather than closes alone.",
      "Engineered features are built on top of the estimates for downstream analysis.",
    ],
    practice: [
      "Modular architecture: ingestion, estimation and features are independent components.",
      "Automated tests cover the analytical core.",
    ],
    links: { github: null, demo: null }, // EDITABLE PLACEHOLDER
  },
  {
    slug: "smart-traffic-system",
    index: "04",
    title: "Smart Traffic & Emergency System",
    shortTitle: "Smart Traffic",
    eyebrow: "Computer Vision & ML",
    category: "Computer Vision & ML",
    group: "ML & NLP",
    description:
      "Computer vision and machine learning system for traffic monitoring with emergency-aware handling.",
    previewLabel: "traffic.vision",
    previewKind: "vision",
    screenshot: null, // EDITABLE PLACEHOLDER
    stack: ["Python", "OpenCV", "PyTorch"], // VERIFY
    context: [
      "Applies computer vision and machine learning to road traffic, with dedicated handling for emergency situations.",
      // EDITABLE PLACEHOLDER — add the problem statement, data source and setting.
    ],
    approach: [
      "Vision models process traffic imagery; ML logic turns detections into decisions.",
      // EDITABLE PLACEHOLDER — describe the detection model, signal logic and evaluation.
    ],
    practice: [
      "Separation between perception (vision) and decision logic.",
    ],
    links: { github: null, demo: null }, // EDITABLE PLACEHOLDER
  },
  {
    slug: "josaa-predictor",
    index: "05",
    title: "JOSAA Predictor",
    shortTitle: "JOSAA Predictor",
    eyebrow: "Data Analysis & Prediction",
    category: "Data Analysis & Prediction",
    group: "Data & Quant",
    description:
      "Ranking and admission analysis tool that helps estimate likely JoSAA counselling outcomes from historical data.",
    previewLabel: "josaa.predict",
    previewKind: "ranking",
    screenshot: null, // EDITABLE PLACEHOLDER
    stack: ["Python", "Pandas", "NumPy"], // VERIFY
    context: [
      "JoSAA counselling decisions depend on how ranks have mapped to admissions in past rounds. This project analyses that relationship.",
    ],
    approach: [
      "Historical ranking and admission data is cleaned and analysed.",
      "Prediction logic estimates likely institute/branch outcomes for a given rank.",
      // EDITABLE PLACEHOLDER — add data years, method and interface details.
    ],
    practice: ["Reproducible data analysis with clear assumptions."],
    links: { github: null, demo: null }, // EDITABLE PLACEHOLDER
  },
];

export const featuredProject = projects[0];
export const secondaryProjects = projects.slice(1, 3);
export const listProjects = projects.slice(3, 5);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
