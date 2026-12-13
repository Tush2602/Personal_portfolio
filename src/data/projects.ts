/**
 * CORE PROJECTS — from Tushar's questionnaire answers (Dec 2026).
 *
 * PENDING items are marked: screenshots (null → the built-in diagram is shown)
 * and SpiralNet's repository (goes public when the project is complete).
 */

export type ProjectCategory =
  | "Recommendation Systems"
  | "Time Series Forecasting & MLOps"
  | "Production ML & MLOps"
  | "Deep Learning"
  | "Deep Learning & NLP";

export type PreviewKind = "pipeline" | "recommender" | "volatility" | "spiral" | "transformer";

export interface ProjectLink {
  label: string;
  href: string | null; // null = URL not supplied yet → button hidden
}

export interface ProjectResult {
  value: string;
  label: string;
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
  /** One mono line of key evidence shown on cards */
  highlight?: string;
  /** Label on the browser-style preview frame */
  previewLabel: string;
  previewKind: PreviewKind;
  /** Path under /public. null → render the built-in SVG preview. */
  screenshot: string | null;
  stack: string[];
  problem: string;
  dataset?: string;
  /** Ordered steps — rendered as a numbered list */
  approach: string[];
  results: ProjectResult[];
  resultsNote?: string;
  role: string;
  period?: string;
  status?: string;
  links: ProjectLink[];
  /** Shown when there are no links yet */
  linkNote?: string;
}

export const projects: Project[] = [
  {
    slug: "cinemate",
    index: "01",
    title: "CineMate V2 — Hybrid Movie Recommendation System",
    shortTitle: "CineMate V2",
    eyebrow: "Recommendation Systems",
    category: "Recommendation Systems",
    group: "ML & NLP",
    description:
      "Hybrid movie recommendation engine combining Two-Tower Neural Collaborative Filtering with DistilBERT content embeddings to deliver personalized recommendations while addressing popularity bias.",
    highlight: "NDCG@10 0.1203 · +79.9% vs SVD · coverage 0.63% → 17.92%",
    previewLabel: "cinemate-v2 · two-tower",
    previewKind: "recommender",
    screenshot: "/images/projects/cinemate.svg", // illustration — swap for a real screenshot when available
    stack: ["Python", "PyTorch", "DistilBERT", "Hugging Face Transformers", "FastAPI", "Streamlit", "SQLite", "Docker"],
    problem:
      "Traditional recommendation systems often over-recommend popular titles and provide limited exposure to less-discovered movies.",
    dataset: "MovieLens 25M — 173,134 users, 27,766 movies and approximately 25.9 million training ratings.",
    approach: [
      "Process MovieLens ratings and movie metadata.",
      "Build collaborative-filtering and content towers.",
      "Generate DistilBERT embeddings.",
      "Fuse the learned representations using a Two-Tower architecture.",
      "Train with BPR loss and popularity-aware negative sampling.",
      "Evaluate recommendation quality and catalogue coverage.",
    ],
    results: [
      { value: "0.1203", label: "NDCG@10" },
      { value: "+79.9%", label: "vs SVD baseline" },
      { value: "17.92%", label: "Catalogue coverage, up from 0.63% with content-similar tail injection" },
    ],
    role: "Individual project — model development, experimentation and deployment.",
    period: "March 2026 – May 2026",
    status: "Deployed",
    links: [
      { label: "GitHub repository", href: "https://github.com/Tush2602/CineMate-V2" },
      { label: "Live demo", href: "https://huggingface.co/spaces/Tush2602/cinemate" },
    ],
  },
  {
    slug: "volwatch",
    index: "02",
    title: "VolWatch — Self-Monitoring NIFTY 50 Volatility Forecasting Pipeline",
    shortTitle: "VolWatch",
    eyebrow: "Time Series Forecasting & MLOps",
    category: "Time Series Forecasting & MLOps",
    group: "Data & Quant",
    description:
      "End-to-end volatility forecasting system for NIFTY 50, combining financial data ingestion, model benchmarking, experiment tracking, performance monitoring and automated model retraining decisions.",
    highlight: "RMSE 6.473 vs 7.632 baseline · 1,679 trading days · 94 tests",
    previewLabel: "volwatch · nifty 50",
    previewKind: "volatility",
    screenshot: "/images/projects/volwatch.svg", // illustration — swap for a real screenshot when available
    stack: [
      "Python",
      "Pandas",
      "NumPy",
      "SciPy",
      "XGBoost",
      "PyTorch",
      "MLflow",
      "Prefect",
      "FastAPI",
      "Docker",
      "PostgreSQL",
      "Streamlit",
      "Plotly",
      "pytest",
    ],
    problem:
      "Forecast next-session market volatility reliably while maintaining data quality, preventing leakage and avoiding unnecessary model retraining.",
    dataset: "Yahoo Finance — NIFTY 50 and India VIX historical market data.",
    approach: [
      "Ingest and validate NIFTY 50 and India VIX data.",
      "Estimate Parkinson volatility and engineer lagged and rolling features.",
      "Benchmark persistence, EWMA, GARCH, XGBoost and LSTM.",
      "Track experiments and model versions using MLflow.",
      "Orchestrate the nightly pipeline using Prefect.",
      "Monitor model performance and promote challengers only when they outperform the champion.",
    ],
    results: [
      { value: "6.473", label: "XGBoost RMSE, vs 7.632 for the persistence baseline" },
      { value: "~15%", label: "Lower error than the persistence baseline" },
      { value: "1,679", label: "Trading days tested" },
      { value: "94", label: "Automated tests" },
    ],
    role: "Individual project — end-to-end system development.",
    period: "October 2026 – November 2026",
    status: "Deployed API and dashboard; nightly orchestration currently runs locally.",
    links: [
      { label: "GitHub repository", href: "https://github.com/Tush2602/VolWatch" },
      { label: "Dashboard", href: "https://hbuetb5899qmcggnj9srpe.streamlit.app/" },
      { label: "API documentation", href: "https://volwatch-api.onrender.com/docs" },
    ],
  },
  {
    slug: "production-ml-pipeline",
    index: "03",
    title: "Production ML Pipeline with Drift Monitoring & Auto-Retraining",
    shortTitle: "Production ML Pipeline",
    eyebrow: "Production ML & MLOps",
    category: "Production ML & MLOps",
    group: "Systems",
    description:
      "End-to-end customer churn prediction system integrating model training, statistical drift detection, automated retraining and Dockerized FastAPI deployment.",
    highlight: "ROC-AUC 0.84 · 90.1% recall · KS-test drift detection",
    previewLabel: "churn-pipeline · fastapi",
    previewKind: "pipeline",
    screenshot: "/images/projects/production-ml-pipeline.svg", // illustration — swap for a real screenshot when available
    stack: ["Python", "Scikit-learn", "Pandas", "NumPy", "SciPy", "FastAPI", "Pydantic", "Docker", "Render"],
    problem:
      "Predict customer churn and identify changes in incoming data that may affect model reliability.",
    dataset: "Telco Customer Churn dataset — approximately 7,000 customer records.",
    approach: [
      "Data ingestion and validation.",
      "Numerical scaling and categorical encoding.",
      "Logistic Regression training and evaluation.",
      "KS-test-based feature drift detection.",
      "Retraining trigger and model replacement workflow.",
      "Stateless FastAPI inference service.",
    ],
    results: [
      { value: "0.84", label: "ROC-AUC" },
      { value: "90.1%", label: "Recall on churners" },
      { value: "~27%", label: "Churn prevalence in the data" },
    ],
    role: "Individual project — end-to-end development.",
    period: "December 2025 – February 2026",
    status: "Deployed",
    links: [
      {
        label: "GitHub repository",
        href: "https://github.com/Tush2602/Production-ML-Pipeline-with-Drift-Monitoring-Auto-Retraining-Scalable-Deployment",
      },
      { label: "Live API documentation", href: "https://production-ml-pipeline-with-drift-txr3.onrender.com/docs" },
    ],
  },
  {
    slug: "spiralnet",
    index: "04",
    title: "SpiralNet — Neural Network from Scratch",
    shortTitle: "SpiralNet",
    eyebrow: "Deep Learning",
    category: "Deep Learning",
    group: "ML & NLP",
    description:
      "A neural network implemented from scratch using NumPy, including forward propagation, backpropagation and gradient descent for non-linearly separable classification.",
    highlight: "NumPy only · gradient-checked backprop",
    previewLabel: "spiralnet · numpy",
    previewKind: "spiral",
    screenshot: "/images/projects/spiralnet.svg", // illustration — swap for a real screenshot when available
    stack: ["Python", "NumPy", "Matplotlib"],
    problem:
      "Demonstrate why linear models struggle with non-linearly separable data and how neural networks learn complex decision boundaries.",
    dataset: "Synthetic non-linearly separable spiral dataset.",
    approach: [
      "Implement forward propagation.",
      "Apply ReLU and sigmoid activations.",
      "Calculate binary cross-entropy loss.",
      "Implement backpropagation and full-batch gradient descent.",
      "Verify gradients using numerical gradient checking.",
      "Compare logistic regression and neural network decision boundaries.",
    ],
    results: [{ value: "~52%", label: "Logistic regression test accuracy — the linear baseline the network is built to beat" }],
    resultsNote: "The deep network performs substantially better on the same split.",
    role: "Individual project.",
    status: "In progress — expected completion by 31 December 2026",
    links: [],
    linkNote: "Repository goes public once the project is complete.",
  },
  {
    slug: "akharformer",
    index: "05",
    title: "AkharFormer — English-to-Hindi Neural Machine Translation",
    shortTitle: "AkharFormer",
    eyebrow: "Deep Learning & NLP",
    category: "Deep Learning & NLP",
    group: "ML & NLP",
    description:
      "Transformer encoder-decoder architecture implemented from scratch in PyTorch for English-to-Hindi translation, without using the pre-built nn.Transformer module.",
    highlight: "From scratch · 6 layers · 8 heads · d_model 512",
    previewLabel: "akharformer · en → hi",
    previewKind: "transformer",
    screenshot: "/images/projects/akharformer.svg", // illustration — swap for a real screenshot when available
    stack: ["Python", "PyTorch", "Hugging Face Datasets", "Tokenizers", "TensorBoard", "tqdm"],
    problem:
      "Explore neural machine translation by implementing and training the core Transformer architecture rather than relying on pre-built implementations.",
    dataset: "IIT Bombay English–Hindi Parallel Corpus (cfilt/iitb-english-hindi) — approximately 1.6 million sentence pairs.",
    approach: [
      "Build custom input embeddings and sinusoidal positional encoding.",
      "Implement multi-head self-attention and cross-attention.",
      "Construct the encoder and decoder stacks.",
      "Train custom word-level tokenizers.",
      "Train with Adam and cross-entropy with label smoothing.",
      "Validate using greedy decoding and checkpointing.",
    ],
    results: [
      { value: "6", label: "Encoder / decoder layers" },
      { value: "8", label: "Attention heads" },
      { value: "512", label: "d_model (d_ff 2048)" },
      { value: "~1.6M", label: "Training sentence pairs" },
    ],
    role: "Individual project.",
    period: "August 2026",
    status: "Architecture implemented; full training deferred to the future (GPU, RAM, kernel-crash and training-time limits)",
    links: [{ label: "GitHub repository", href: "https://github.com/Tush2602/AkharFormer" }],
  },
];

export const featuredProject = projects[0];
export const secondaryProjects = projects.slice(1, 3);
export const listProjects = projects.slice(3, 5);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
