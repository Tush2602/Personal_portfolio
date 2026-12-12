/**
 * EXPERIMENTS & EXPLORATIONS (Section 05 grid + /work archive).
 *
 * Cards 1–3: verified additional experience.
 * Cards 4–6: // EDITABLE PLACEHOLDER showcase slots — replace title/description
 * with real work and set `href`, or delete them.
 */

export type ExperimentFilter = "All work" | "ML & NLP" | "Data & Quant";

export const experimentFilters: ExperimentFilter[] = ["All work", "ML & NLP", "Data & Quant"];

export type ExperimentVisual = "text" | "clusters" | "regression" | "forecast" | "embeddings" | "market";

export interface Experiment {
  id: string;
  title: string;
  category: Exclude<ExperimentFilter, "All work">;
  meta: string;
  description: string;
  visual: ExperimentVisual;
  href: string | null; // EDITABLE PLACEHOLDER — repo / notebook URL
  placeholder: boolean;
}

export const experiments: Experiment[] = [
  {
    id: "fake-news-detection",
    title: "Fake News Detection",
    category: "ML & NLP",
    meta: "NLP · CLASSIFICATION",
    description:
      "Text classification pipeline using NLP preprocessing, vectorization, and supervised classifiers.",
    visual: "text",
    href: null, // EDITABLE PLACEHOLDER
    placeholder: false,
  },
  {
    id: "customer-segmentation",
    title: "Customer Segmentation",
    category: "ML & NLP",
    meta: "UNSUPERVISED · PCA",
    description:
      "Unsupervised clustering and PCA analysis to uncover behavioral customer segments.",
    visual: "clusters",
    href: null, // EDITABLE PLACEHOLDER
    placeholder: false,
  },
  {
    id: "electricity-bill-prediction",
    title: "Electricity Bill Prediction",
    category: "Data & Quant",
    meta: "REGRESSION · FEATURES",
    description:
      "Regression modelling and feature engineering for utility consumption forecasting.",
    visual: "regression",
    href: null, // EDITABLE PLACEHOLDER
    placeholder: false,
  },

  // --------------------------------------------------------------------------
  // EDITABLE PLACEHOLDER SLOTS (4–6)
  // --------------------------------------------------------------------------
  {
    id: "ts-forecasting-benchmark",
    title: "Time Series Forecasting Benchmark",
    category: "Data & Quant",
    meta: "BENCHMARK · FORECASTING",
    description:
      "Comparative study across ARIMA/SARIMAX, Prophet, LSTM, N-BEATS, and Chronos. [Placeholder — update with repo/notebook]",
    visual: "forecast",
    href: null, // EDITABLE PLACEHOLDER
    placeholder: true,
  },
  {
    id: "transformer-embedding-notes",
    title: "Transformer & Embedding Notes",
    category: "ML & NLP",
    meta: "REPRESENTATIONS · NOTES",
    description:
      "Applied experiments with Word2Vec, BERT embeddings, and neural representation learning. [Placeholder — update with notebook]",
    visual: "embeddings",
    href: null, // EDITABLE PLACEHOLDER
    placeholder: true,
  },
  {
    id: "quant-modelling-sandbox",
    title: "Quantitative Modelling Sandbox",
    category: "Data & Quant",
    meta: "MARKETS · ESTIMATORS",
    description:
      "Exploratory market data pipelines, volatility estimators, and statistical evaluation notes. [Placeholder — update with repo]",
    visual: "market",
    href: null, // EDITABLE PLACEHOLDER
    placeholder: true,
  },
];
