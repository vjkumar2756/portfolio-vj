import type { Project } from './types';

export const projects: Project[] = [
  {
    slug: 'vizan-ai',
    name: 'VIZAN AI',
    tagline: 'Autonomous Multi-Agent Research System',
    description:
      'A multi-agent AI research assistant that searches the live web, reads source pages, synthesizes a structured 7-section Markdown report, and audits the output with a Critic agent.',
    problem:
      'Single-turn LLM chats often rely on stale training data and return unverified answers. Manual research across dozens of browser tabs is slow and hard to synthesize consistently.',
    built: [
      'A sequential 4-agent pipeline (Search, Reader, Writer, Critic) where each stage passes verified context to the next.',
      'Live web search via Tavily and clean webpage extraction via BeautifulSoup, stripping navigation, scripts, and boilerplate.',
      'Structured 7-section report generation (Introduction, Main Concepts, Important Findings, Recent Developments, Challenges, Future Outlook, Conclusion).',
      'An independent Critic agent that reviews the generated report for factual reliability, missing information, structure, and clarity.',
      'Both a web dashboard (server.py) with an HTML/CSS/JS frontend and a terminal runner (pipeline.py), backed by Groq inference with automatic model fallbacks.',
    ],
    architecture: [
      { label: 'Search Agent', detail: 'Queries Tavily web_search for live URLs and snippets.' },
      { label: 'Reader Agent', detail: 'Selects relevant URLs and scrapes clean text via BeautifulSoup.' },
      { label: 'Writer Agent', detail: 'Synthesizes search snippets and scraped content into 7 sections.' },
      { label: 'Critic Agent', detail: 'Audits accuracy, completeness, and structure before output.' },
    ],
    approach: [
      'Query live web results using Tavily search tools.',
      'Extract clean article text up to 5,000 characters while removing ads, navbars, and scripts.',
      'Generate a structured Markdown report strictly grounded in gathered sources.',
      'Run an independent Critic evaluation pass across five quality criteria and surface feedback alongside the report.',
    ],
    decisions: [
      {
        title: 'Separate Reader and Writer agents',
        detail:
          'Splitting webpage scraping from report synthesis keeps raw HTML noise out of the Writer context and grounds claims in extracted text.',
      },
      {
        title: 'Model fallback chain on Groq',
        detail:
          'Configured automatic fallback across models so a single model rate limit or error does not abort a research run.',
      },
      {
        title: 'Dual execution modes',
        detail:
          'Exposed the same pipeline through both a Python web server and a CLI script for fast local testing and interactive use.',
      },
    ],
    tech: ['Python', 'LangChain', 'Multi-Agent Systems', 'Groq', 'Tavily', 'BeautifulSoup', 'HTML', 'CSS', 'JavaScript'],
    repoLinks: [{ label: 'GitHub', url: 'https://github.com/vjkumar2756/vizan-ai' }],
    status: 'Completed',
  },
  {
    slug: 'email-spam-detection',
    name: 'Email Spam Detection',
    tagline: 'NLP & Machine Learning Classifier',
    description:
      'An end-to-end NLP classification pipeline that preprocesses email text, extracts numerical features, trains multiple Scikit-learn models, and serves predictions through a Streamlit app.',
    problem:
      'Unwanted and phishing emails clutter inboxes and pose security risks, requiring automated text classification that separates spam from legitimate messages.',
    built: [
      'Data cleaning workflow removing null values and duplicate records from the dataset.',
      'NLP text preprocessing pipeline using NLTK for lowercasing, punctuation removal, and special character filtering.',
      'Feature extraction converting cleaned email text into numerical vectors for Scikit-learn classifiers.',
      'Model training, evaluation, and comparison scripts alongside an interactive Streamlit web interface (app.py).',
    ],
    dataset: {
      name: 'Spam Email Dataset',
      source: 'Kaggle (label: Ham/Spam, text: email message content)',
    },
    architecture: [
      { label: 'Data Cleaning', detail: 'Drop null and duplicate email records.' },
      { label: 'NLP Preprocessing', detail: 'Lowercase text and strip punctuation and special characters.' },
      { label: 'Feature Extraction', detail: 'Transform cleaned text into numerical feature vectors.' },
      { label: 'Model & App', detail: 'Train classifiers and serve predictions in Streamlit.' },
    ],
    approach: [
      'Clean raw email records and normalize target labels (0 for Ham, 1 for Spam).',
      'Tokenize and clean email bodies with NLTK text preprocessing.',
      'Vectorize text features and train Scikit-learn classification models.',
      'Compare models using standard classification metrics and expose inference via Streamlit.',
    ],
    decisions: [
      {
        title: 'Modular training and app separation',
        detail:
          'Kept notebook exploration, source modules, saved models, and the Streamlit app separate so trained artifacts can be reused without retraining.',
      },
      {
        title: 'Multi-model evaluation',
        detail:
          'Evaluated multiple classical ML classifiers on the same preprocessed feature pipeline before selecting the saved model.',
      },
    ],
    tech: ['Python', 'Scikit-learn', 'NLTK', 'Pandas', 'NumPy', 'Matplotlib', 'Streamlit'],
    repoLinks: [{ label: 'GitHub', url: 'https://github.com/vjkumar2756/Email-Spam-Detection-ML' }],
    status: 'Completed',
  },
  {
    slug: 'netflix-churn-prediction',
    name: 'Netflix Customer Churn Prediction',
    tagline: 'Tabular ML & Feature Engineering Pipeline',
    description:
      'A supervised machine learning workflow that cleans subscriber data, encodes categorical features, scales numerical inputs, and compares Logistic Regression and KNN models to predict customer churn.',
    problem:
      'Subscription platforms need early signals to identify customers at risk of leaving so retention efforts can focus on high-risk accounts.',
    built: [
      'Structured preprocessing pipeline covering data cleaning, one-hot encoding, and feature scaling.',
      'Exploratory data analysis notebooks and saved visualization outputs.',
      'Training and evaluation workflow comparing Logistic Regression and K-Nearest Neighbors (KNN).',
      'Reproducible CLI entry point (main.py) with serialized models.',
    ],
    architecture: [
      { label: 'Data Cleaning', detail: 'Handle missing or inconsistent customer records.' },
      { label: 'Encoding & Scaling', detail: 'Apply one-hot encoding and feature scaling.' },
      { label: 'Model Training', detail: 'Fit Logistic Regression and KNN classifiers.' },
      { label: 'Evaluation', detail: 'Compare test accuracy across models.' },
    ],
    approach: [
      'Clean and inspect customer attributes through exploratory data analysis.',
      'Apply one-hot encoding to categorical columns and scale numerical features for distance-based and linear models.',
      'Train Logistic Regression and K-Nearest Neighbors classifiers.',
      'Evaluate accuracy on the held-out evaluation split.',
    ],
    results: [
      {
        metric: 'Logistic Regression Accuracy',
        value: '89.2%',
        howMeasured: 'Measured on the evaluation split in the project workflow (main.py / notebooks).',
      },
      {
        metric: 'K-Nearest Neighbors (KNN) Accuracy',
        value: '73.5%',
        howMeasured: 'Measured on the same evaluation split after feature scaling.',
      },
    ],
    decisions: [
      {
        title: 'Feature scaling before KNN',
        detail:
          'Applied feature scaling consistently across the pipeline because distance-based models like KNN are sensitive to unscaled feature ranges.',
      },
      {
        title: 'Linear baseline vs. non-parametric model',
        detail:
          'Compared Logistic Regression against KNN on identical preprocessed features, where Logistic Regression achieved higher accuracy (89.2% vs. 73.5%).',
      },
    ],
    tech: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'Jupyter Notebook'],
    repoLinks: [
      { label: 'GitHub', url: 'https://github.com/vjkumar2756/Netflix_Customer_Churn_Prediction' },
    ],
    status: 'Completed',
  },
];
