import portraitPhoto from '../assets/vijay-portrait.jpg';
import type { Profile } from './types';

export const profile: Profile = {
  name: 'Vijay Fulwariya',
  shortName: 'Vijay',
  initials: 'VF',
  photo: {
    src: portraitPhoto,
    alt: 'Portrait of Vijay Fulwariya',
  },
  headline: 'AI/ML Engineer · Backend & Go Developer · Open-Source Contributor',
  location: 'Jaipur, Rajasthan, India',
  intro:
    'I am a B.Tech undergraduate in Artificial Intelligence and Data Science at IIIT Kota. I build AI-powered applications with Python, FastAPI, and multi-agent frameworks, and contribute to open-source cloud-native and security tooling in Go and Python.',
  aboutParagraphs: [
    'Hi, I am Vijay. I am pursuing my B.Tech in Artificial Intelligence and Data Science at the Indian Institute of Information Technology, Kota (2025 to 2029).',
    'My work sits at the intersection of machine learning, backend engineering, and open-source software. On the AI side, I have built projects like VIZAN AI, a multi-agent research system, alongside NLP and predictive modeling work such as Email Spam Detection and Netflix Customer Churn Prediction.',
    'In open source, I contribute regularly to Kubescape in Go, working on Kubernetes security scanning, Model Context Protocol (MCP) tooling, memory and performance optimizations, and CLI reliability. I have also contributed to AOSSIE projects (Resonate and PictoPy), Apicurio Registry, and Kubeflow.',
    'I am looking for internships, research opportunities, and open-source collaborations in AI/ML engineering, backend systems, and cloud-native infrastructure.',
  ],
  metaDescription:
    'Vijay Fulwariya is a B.Tech Artificial Intelligence and Data Science student at IIIT Kota building AI/ML systems, backend services, and open-source Kubernetes security tooling.',
  currentFocus: [
    'Contributing Go, MCP, and security scanning improvements to Kubescape.',
    'Building multi-agent LLM workflows and applied machine learning pipelines in Python.',
    'Studying core computer science and AI coursework at IIIT Kota.',
  ],
  github: 'https://github.com/vjkumar2756',
  githubUsername: 'vjkumar2756',
  linkedin: 'https://www.linkedin.com/in/vijay-fulwariya-080573390',
  email: 'vjkumar2756@gmail.com',
  resumePath: '/resume/Vijay_Fulwariya_Resume_VJ.pdf',
  education: [
    {
      institution: 'Indian Institute of Information Technology, Kota',
      shortName: 'IIIT Kota',
      degree: 'B.Tech in Artificial Intelligence and Data Science',
      period: '2025 to 2029',
      location: 'Kota, Rajasthan, India',
    },
  ],
  coursework: [
    { name: 'Data Structures and Algorithms' },
    { name: 'Object-Oriented Programming' },
    { name: 'Database Management Systems' },
    { name: 'Operating Systems' },
    { name: 'Computer Networks' },
    { name: 'Software Engineering' },
    { name: 'Artificial Intelligence' },
    { name: 'Machine Learning' },
    { name: 'Probability and Statistics' },
  ],
  interests: [
    'Multi-Agent AI Systems & LLM Workflows',
    'Natural Language Processing',
    'Kubernetes Security & Cloud-Native Tooling',
    'Open-Source Software Engineering',
  ],
  codeCard: {
    filename: 'vijay.py',
    variable: 'work',
    entries: [
      {
        key: 'kubernetes',
        items: [
          { label: 'Kubescape', url: '/open-source#kubescape' },
          { label: 'Kubeflow', url: '/open-source#kubeflow' },
        ],
      },
      {
        key: 'ai_agents',
        items: [{ label: 'VIZAN AI', url: '/projects/vizan-ai' }],
      },
      {
        key: 'machine_learning',
        items: [
          { label: 'Spam Detection', url: '/projects/email-spam-detection' },
          { label: 'Churn Prediction', url: '/projects/netflix-churn-prediction' },
        ],
      },
      {
        key: 'apis_registries',
        items: [{ label: 'Apicurio Registry', url: '/open-source#apicurio' }],
      },
      {
        key: 'open_source',
        items: [
          { label: 'Resonate', url: '/open-source#aossie' },
          { label: 'PictoPy', url: '/open-source#aossie' },
        ],
      },
    ],
  },
};
