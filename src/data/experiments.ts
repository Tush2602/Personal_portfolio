/**
 * EXPERIMENTS & EXPLORATIONS (Section 05 grid + /work archive).
 * From Tushar's questionnaire answers. `href: null` → the card links to his
 * GitHub profile until a project-specific URL is supplied (PENDING).
 */

export type ExperimentFilter = "All work" | "ML & NLP" | "Data & Quant";

export const experimentFilters: ExperimentFilter[] = ["All work", "ML & NLP", "Data & Quant"];

export type ExperimentVisual = "forecast" | "agents" | "chat" | "cnn" | "regression" | "clusters";

export interface Experiment {
  id: string;
  title: string;
  category: Exclude<ExperimentFilter, "All work">;
  meta: string;
  description: string;
  visual: ExperimentVisual;
  href: string | null;
  placeholder: boolean;
}

export const experiments: Experiment[] = [
  {
    id: "hostel-energy-ai-monitor",
    title: "Hostel Energy AI Monitor",
    category: "Data & Quant",
    meta: "TIME SERIES · RANDOM FOREST",
    description: "Energy analytics with time series forecasting and appliance detection using Random Forest.",
    visual: "forecast",
    href: null, // PENDING URL
    placeholder: false,
  },
  {
    id: "blog-generation-agentic-ai",
    title: "Blog Generation Agentic AI System",
    category: "ML & NLP",
    meta: "LANGGRAPH · MULTI-AGENT",
    description: "Multi-agent workflow for automated content generation, built with LangGraph, FastAPI and LLM integration.",
    visual: "agents",
    href: null, // PENDING URL
    placeholder: false,
  },
  {
    id: "agentic-chatbot",
    title: "AgenticChatbot",
    category: "ML & NLP",
    meta: "CONVERSATIONAL AI · LLM",
    description: "Conversational AI with LLM integration and agentic workflows.",
    visual: "chat",
    href: null, // PENDING URL
    placeholder: false,
  },
  {
    id: "dog-cat-person-classification",
    title: "Dog-Cat-Person Classification",
    category: "ML & NLP",
    meta: "CNN · COMPUTER VISION",
    description: "Image classification with a convolutional neural network in PyTorch.",
    visual: "cnn",
    href: null, // PENDING URL
    placeholder: false,
  },
  {
    id: "advanced-house-price-prediction",
    title: "Advanced House Price Prediction",
    category: "Data & Quant",
    meta: "KAGGLE · REGRESSION",
    description: "Kaggle regression with feature engineering, ensemble learning and model evaluation.",
    visual: "regression",
    href: null, // PENDING URL
    placeholder: false,
  },
  {
    id: "titanic-survival-prediction",
    title: "Titanic Survival Prediction",
    category: "Data & Quant",
    meta: "KAGGLE · CLASSIFICATION",
    description: "Kaggle binary classification with feature engineering and model evaluation.",
    visual: "clusters",
    href: null, // PENDING URL
    placeholder: false,
  },
];
