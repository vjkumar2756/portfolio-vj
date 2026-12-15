import type { SkillGroup } from './types';

export const skillGroups: SkillGroup[] = [
  {
    title: 'Programming Languages',
    items: [
      { name: 'Python', usedIn: ['vizan-ai', 'email-spam-detection', 'netflix-churn-prediction', 'aossie'] },
      { name: 'Go', usedIn: ['kubescape', 'kubeflow'] },
      { name: 'C++' },
      { name: 'JavaScript', usedIn: ['vizan-ai', 'kubescape'] },
      { name: 'TypeScript', usedIn: ['apicurio', 'kubeflow'] },
    ],
  },
  {
    title: 'AI & Machine Learning',
    items: [
      { name: 'Machine Learning', usedIn: ['email-spam-detection', 'netflix-churn-prediction'] },
      { name: 'Deep Learning' },
      { name: 'NLP', usedIn: ['email-spam-detection'] },
      { name: 'Generative AI', usedIn: ['vizan-ai'] },
      { name: 'Scikit-learn', usedIn: ['email-spam-detection', 'netflix-churn-prediction'] },
      { name: 'TensorFlow' },
    ],
  },
  {
    title: 'AI Frameworks & Agents',
    items: [
      { name: 'LangChain', usedIn: ['vizan-ai'] },
      { name: 'LangGraph' },
      { name: 'Multi-Agent Systems', usedIn: ['vizan-ai'] },
      { name: 'Model Context Protocol (MCP)', usedIn: ['kubescape', 'apicurio'] },
    ],
  },
  {
    title: 'Backend & Databases',
    items: [
      { name: 'FastAPI', usedIn: ['aossie'] },
      { name: 'Flask' },
      { name: 'Django' },
      { name: 'REST APIs', usedIn: ['apicurio', 'kubeflow', 'aossie'] },
      { name: 'PostgreSQL' },
    ],
  },
  {
    title: 'Frontend',
    items: [
      { name: 'HTML', usedIn: ['vizan-ai', 'kubescape'] },
      { name: 'CSS', usedIn: ['vizan-ai', 'kubescape'] },
      { name: 'React.js', usedIn: ['kubeflow', 'apicurio'] },
      { name: 'Next.js' },
      { name: 'Tailwind CSS' },
    ],
  },
  {
    title: 'Cloud, Security & Developer Tools',
    items: [
      { name: 'Kubernetes', usedIn: ['kubescape', 'kubeflow'] },
      { name: 'Docker', usedIn: ['kubescape'] },
      { name: 'AWS' },
      { name: 'Git & GitHub', usedIn: ['kubescape', 'aossie', 'apicurio', 'kubeflow'] },
      { name: 'Linux', usedIn: ['kubescape'] },
      { name: 'Jupyter Notebook', usedIn: ['email-spam-detection', 'netflix-churn-prediction'] },
      { name: 'VS Code' },
      { name: 'Postman' },
    ],
  },
];
