/**
 * ASSISTANT KNOWLEDGE — facts the "Ask about Tushar" chatbot may use that are
 * NOT shown on the site pages. Supplied by Tushar (Dec 2026).
 *
 * Public site facts (bio, projects, results, links, recognition, skills) live in
 * profile.ts / projects.ts / site.ts and reach the chatbot automatically via
 * buildProfileMarkdown(). Put only *extra* detail here, and only what Tushar
 * confirmed. `null` / "not specified" tells the assistant to say so rather than guess.
 *
 * This file is server-only knowledge: it is rendered into the Gemini system
 * prompt (src/lib/chat/knowledge.ts) and never into /llms.txt or any page.
 */

// ----------------------------------------------------------------------------
// PERSONAL & EDUCATION
// ----------------------------------------------------------------------------
export const personal = {
  languages: ["English", "Hindi"],
  minorCgpa: "8.50/10",
  admissionYear: 2024,
  school: [
    { level: "Class 10 (CBSE)", school: "K.V. Convent Higher Secondary School, Haldwani", year: 2021, score: "95%" },
    { level: "Class 12 (CBSE)", school: "Maharishi Vidya Mandir, Haldwani", year: 2023, score: "93%" },
  ],
  clubs: [
    "SCC — Student Counselling Cell",
    "Rotaract Club",
    "ACM — Association for Computing Machinery",
    "EIC — Entrepreneurship and Incubation Cell (where he is most active)",
  ],
  hobbies: [
    "Playing chess",
    "Long drives",
    "Late-night food outings",
    "Exploring peaceful places",
    "Occasionally overthinking (a humorous self-description)",
  ],
};

/**
 * Shared only when a visitor explicitly asks for it (see rules in prompt.ts).
 * Tushar chose to make these available to the assistant. Remove a field to stop
 * the chatbot from ever sharing it.
 */
export const onRequestOnly: { phone?: string; dateOfBirth?: string } = {
  phone: "+91 9068004046",
  dateOfBirth: "26 February 2005",
};

// ----------------------------------------------------------------------------
// HOW HE GOT INTO ML — his own story; keep its meaning and tone.
// ----------------------------------------------------------------------------
export const mlOriginStory = [
  "His interest in Machine Learning started after his JEE exams. As a reward, his family gifted him a Netflix subscription, and he was fascinated by how well its recommendations worked — it almost felt as if Netflix knew his preferences better than he did. After he watched Wednesday, it recommended shows like Stranger Things and Locke & Key that matched his taste perfectly, and he became curious how a system could understand someone's preferences so accurately.",
  "Around the same time, Mahindra launched the XUV700, whose ADAS (Advanced Driver Assistance System) and other AI-powered features caught his attention and further sparked his curiosity about how AI and ML are used in real-world applications.",
  "His actual journey into ML began after he joined Punjab Engineering College, Chandigarh, where he started exploring the field seriously and turned that curiosity into a career goal.",
  "Do not invent a date for this, and do not claim he built a recommender right after watching Netflix (CineMate V2 came much later, in 2026).",
];

// ----------------------------------------------------------------------------
// AVAILABILITY & CAREER LOGISTICS
// ----------------------------------------------------------------------------
export const logistics = {
  summerInternship:
    "Available for a Summer 2027 internship starting 1 May 2027, for approximately 2–3 months. Roles: Machine Learning, Deep Learning, Data Science, Applied ML, ML Engineering.",
  remotePartTime: "Open to remote part-time internships at any time, including during the semester.",
  location: "Flexible on location and open to opportunities in different cities (and to remote/hybrid work). No preferred city.",
  fullTime: "Graduates in 2028; interested in full-time roles after graduation and open to pre-placement offers (PPOs).",
  experience:
    "No formal internship or professional employment yet. His practical experience comes from independent projects — never describe those as internships, jobs or formal research.",
  responseTime: "Not specified — do not promise a response time.",
  salary: "No compensation expectation has been shared — suggest discussing it directly with Tushar.",
  companyCulture: "Open to startups, larger technology companies and other suitable teams; no fixed preference.",
  domains:
    "Machine Learning, Deep Learning, Data Science, recommendation systems, time-series forecasting and quantitative modelling. No other domain preference (e.g. healthcare, fintech) has been stated.",
  careerGoal:
    "Become a Machine Learning Engineer or Data Scientist: build strong foundations as an ML Engineer, grow into a more experienced ML Engineer, and eventually take on Senior ML Engineer or Data Scientist responsibilities. No timelines are promised.",
  positioning:
    "Position him primarily for ML Engineering, Data Science, Applied ML, Deep Learning and research-oriented ML — not primarily as a Generative AI / Agentic AI engineer or a general SDE. He has explored GenAI and Agentic AI through courses and small side projects, but that is not his main focus.",
};

// ----------------------------------------------------------------------------
// PROJECT DEEP DIVES — extra detail on top of projects.ts (keyed by slug)
// ----------------------------------------------------------------------------
export interface ProjectNotes {
  architecture?: string[];
  challenges: string[];
  learnings: string[];
  future: string;
  caveats?: string[];
}

export const projectNotes: Record<string, ProjectNotes> = {
  cinemate: {
    architecture: [
      "Hybrid of collaborative filtering and content-based recommendation, built from four parts: Neural Collaborative Filtering (NCF), a collaborative tower, a content tower and a fusion tower.",
      "The collaborative side learns user–item preference patterns from ratings; DistilBERT embeddings give the content tower semantic information about each movie; the fusion tower combines both.",
      "Trained with Bayesian Personalized Ranking (BPR) loss and popularity-aware negative sampling; content-similar tail injection raises catalogue coverage.",
      "Benchmarked 5 approaches — Random, Popularity, SVD, NCF and Two-Tower — on NDCG, Precision and Recall@10.",
      "Long-tail catalogue coverage grew about 28x (0.63% → 17.92%) via tail-biased negative sampling and content-similarity injection.",
      "Deployed as a Dockerized 9-endpoint FastAPI service on Hugging Face Spaces for real-time inference, with a Streamlit front end and SQLite storage.",
    ],
    challenges: [
      "MovieLens 25M was large and hard to handle in a local VS Code environment.",
      "The data was highly skewed, with strong popularity bias.",
      "Hyperparameter tuning was hard because the NCF, collaborative, content and fusion towers each needed separate tuning.",
    ],
    learnings: [
      "Recommenders must balance relevance and diversity.",
      "Collaborative and content-based methods complement each other.",
      "Popularity bias affects recommendation quality.",
      "Large-scale datasets bring practical compute challenges.",
      "Different model components need careful experimentation and tuning.",
    ],
    future:
      "Move from a static model to a dynamic system that keeps updating with newly ingested movie and rating data.",
  },
  volwatch: {
    architecture: [
      "Forecasts market volatility (not prices) for NIFTY 50 using NIFTY 50 and India VIX data.",
      "Parkinson volatility estimation, lagged and rolling statistical features.",
      "Benchmarks a persistence baseline, EWMA, GARCH, XGBoost and LSTM.",
      "Production-style infrastructure: validated ingestion into PostgreSQL, MLflow experiment tracking and model registry, a nightly Prefect pipeline scheduled on GitHub Actions, a Dockerized FastAPI service, a Streamlit + Plotly dashboard and 94 automated pytest tests.",
      "Evaluation: a sealed 2020–2026 test set (1,679 trading days) with leakage-tested features and purged time splits. XGBoost cut RMSE by about 15% vs persistence and came within 1% RMSE of a rescaled India VIX benchmark.",
      "Retraining policy: he replayed 14 years of history to compare 6 retraining policies. Drift-triggered retraining did not improve accuracy, so he deployed performance-triggered retraining with a cooldown and a 2% promotion margin (a challenger replaces the champion only if it is clearly better).",
    ],
    challenges: [
      "Limited data: even with several years of history, daily data intake means relatively few volatility observations, which constrains model development and evaluation.",
    ],
    learnings: [
      "Financial time-series forecasting and statistical volatility estimation.",
      "Feature engineering and model benchmarking.",
      "Proper time-series evaluation.",
      "Building reliable data pipelines, experiment tracking and orchestration.",
    ],
    future: "Expand beyond NIFTY 50 to more financial instruments and market indices.",
    caveats: [
      "Do not claim XGBoost universally outperforms India VIX — relative performance depends on the evaluation metric.",
    ],
  },
  "production-ml-pipeline": {
    architecture: [
      "End-to-end churn prediction on the Telco Customer Churn dataset (~7,000 customers, about 27% churners): ingestion and preprocessing, feature transformation, model training, hyperparameter optimization and evaluation. The deployed model is a tuned Logistic Regression with a decision threshold of 0.35, chosen to favour recall on churners.",
      "Feature-drift monitoring with Kolmogorov–Smirnov tests (p < 0.05) that trigger retraining.",
      "The training module is kept separate from the stateless inference service.",
      "Inference via a FastAPI + Pydantic API, containerized with Docker and deployed on Render.",
    ],
    challenges: ["The dataset was relatively small and highly imbalanced, which made training, evaluation and learning meaningful patterns harder."],
    learnings: [
      "Production ML takes much more than training a model.",
      "Preprocessing and evaluation are critical.",
      "Drift monitoring keeps a model reliable over time.",
      "Retraining needs an appropriate trigger.",
      "Deployment and API validation are part of an end-to-end ML system.",
    ],
    future: "No specific next improvement has been confirmed — do not invent one.",
  },
  spiralnet: {
    architecture: [
      "Educational NumPy-only implementation, built to understand neural networks internally instead of relying on PyTorch/TensorFlow abstractions.",
      "Custom-generated two-class (0/1) spiral dataset that no linear decision boundary can separate.",
      "Forward propagation, backpropagation, full-batch gradient descent, ReLU and sigmoid, binary cross-entropy, numerical gradient checking and decision-boundary visualization.",
    ],
    challenges: [
      "Finding the right network capacity: too few neurons could not capture the nonlinear boundary, while too many caused overfitting.",
    ],
    learnings: [
      "Layered transformations let networks learn nonlinear relationships.",
      "Forward propagation computes predictions; backpropagation computes gradients; gradient descent updates parameters.",
      "Network capacity drives underfitting vs overfitting.",
      "Numerical gradient checking verifies a backprop implementation.",
    ],
    future: "No specific improvement is currently planned.",
    caveats: [
      "SpiralNet is still in progress, with completion expected by 31 December 2026. The network's final accuracy and loss aren't available yet — never state a number for them. (The ~52% figure is the logistic-regression baseline, not SpiralNet.)",
    ],
  },
  akharformer: {
    architecture: [
      "Transformer encoder–decoder written from scratch in PyTorch for English→Hindi neural machine translation (NOT handwriting recognition or OCR).",
      "Custom multi-head self-attention, encoder–decoder cross-attention, sinusoidal positional encoding and feed-forward layers.",
      "d_model 512, 6 encoder + 6 decoder layers, 8 heads, d_ff 2,048, dropout 0.1, Adam, label smoothing 0.1.",
      "Word-level tokenization with Hugging Face Tokenizers, greedy decoding, TensorBoard monitoring, checkpoint saving and training resumption.",
      "Data: cfilt/iitb-english-hindi on Hugging Face (~1.6M sentence pairs). Training used cloud GPUs because local hardware was insufficient.",
    ],
    challenges: [
      "The architecture is large: every encoder and decoder layer has several compute-heavy components, so full training needs substantial GPU resources.",
    ],
    learnings: [
      "Transformer architecture, multi-head attention, self- vs cross-attention and encoder–decoder communication.",
      "Sequence-to-sequence modelling and tokenization.",
      "Training and checkpoint management under practical GPU constraints.",
    ],
    future:
      "Explore alternative positional encodings such as RoPE (rotary position embeddings), further architecture improvements, SFT and other training approaches, and new advances in sequence modelling.",
    caveats: [
      "The architecture is implemented, but full training is deferred to the future: it hit practical limits — insufficient GPU and RAM, kernel crashes and very long training times. There is NO BLEU score or other translation metric, and the model is not fully trained — never claim otherwise.",
    ],
  },
};

// ----------------------------------------------------------------------------
// SKILLS, LEARNING & ACHIEVEMENT DETAIL
// ----------------------------------------------------------------------------
export const skillNotes = {
  strongest: ["Python and practical ML implementation", "Machine Learning and model development", "Deep Learning and neural-network fundamentals"],
  currentlyStrengthening: [
    "Deep Learning and PyTorch",
    "Neural-network fundamentals",
    "Data Structures and Algorithms",
    "Production ML and deployment practices",
    "Operating Systems",
    "Database Management Systems",
    "Object-Oriented Programming",
  ],
  proficiencyNotes: [
    "LLMs / RAG: entry-level understanding.",
    "Linux and cloud (AWS/GCP): proficiency not specified.",
    "Listed tools are project and learning experience, not claims of expertise. When asked about proficiency, point to the projects where he actually used the tool.",
  ],
  weaknessAnswer:
    "No specific weakness has been stated. If asked, say he is actively strengthening Deep Learning, PyTorch, DSA and production ML skills.",
};

export const learning = {
  courses: [
    "NPTEL Introduction to Machine Learning — Silver Elite certificate, reported top 5% nationwide",
    "Krish Naik's Machine Learning course",
    "Complete Computer Vision Bootcamp with PyTorch and TensorFlow",
    "Master Time Series Analysis and Forecasting with Python",
    "Generative AI and Agentic AI courses",
  ],
  papers:
    "He has studied or shown interest in: Attention Is All You Need, RNNs, LSTMs, GPT-1, BERT, and Gemini / modern language models. He did not author or contribute to any of these.",
  reinforcementLearning:
    "Currently learning RL from the O'Reilly book \"Reinforcement Learning: Industrial Applications of Intelligent Agents\" by Phil Winder. Ongoing — no RL projects or advanced RL expertise.",
  openSource: "He has attempted open-source contributions but has no merged external contribution yet.",
};

export const achievementNotes = [
  "Kaggle: has worked on Kaggle competitions and challenges; e.g. \"Predict Introverts vs Extroverts\" with a best LightGBM score of 0.9759.",
  "Amazon ML Challenge 2026: rank approximately 1,800 of 32,000+ teams. The exact official final rank, team name, his individual role and the approach have not been confirmed — do not invent them.",
  "Smart India Hackathon 2025: internal (college-level) hackathon; Team Leader of team \"Minor Inconvenience\"; project on Alumni Data Management. No win and no national-finale qualification has been reported: never claim he won or qualified, and equally don't state that he lost or was eliminated — say a win or further progression hasn't been reported. No further detail on individual responsibilities.",
  "Reliance Foundation Undergraduate Scholarship for 2024–2025 — a merit scholarship for academic excellence.",
  "His résumé (PDF) can be downloaded from the site; point recruiters to it when they ask for a CV.",
  "HackerRank Advanced SQL certification.",
];

export const recruiterNotes = {
  whyHire:
    "He combines an engineering background with hands-on ML and Deep Learning projects — recommendation systems, volatility forecasting, neural networks from scratch, Transformer-based translation and production ML pipelines. He cares about understanding how models work, evaluating them rigorously and building practical systems, not just experiments. (Keep this confident but realistic; no professional experience implied.)",
  teamwork:
    "Confirmed example: Team Leader of team Minor Inconvenience at the Smart India Hackathon 2025 internal round (Alumni Data Management). Also Team Leader on an entrepreneurship project in the Wadhwani Foundation programme. Do not invent specific responsibilities or stories.",
  proudestProject:
    "No single favourite has been named. CineMate V2 and VolWatch are strong examples of applied ML and quantitative modelling; the Production ML Pipeline shows production-oriented ML engineering.",
  projectMap: [
    "Recommendation systems → CineMate V2",
    "Quantitative modelling / time series → VolWatch",
    "Production ML engineering / MLOps → Production ML Pipeline",
    "Neural-network fundamentals → SpiralNet",
    "Transformer architecture / NLP → AkharFormer",
  ],
};
