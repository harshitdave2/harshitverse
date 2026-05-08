export interface SkillNode {
  id: string;
  name: string;
  category: string;
  level: number; // 0-100
  color: string;
  connections: string[];
}

export const skills: SkillNode[] = [
  // Languages
  { id: 'python', name: 'Python', category: 'Languages', level: 95, color: '#00f5ff', connections: ['tensorflow', 'pytorch', 'langchain', 'fastapi'] },
  { id: 'typescript', name: 'TypeScript', category: 'Languages', level: 80, color: '#0066ff', connections: ['react', 'nextjs'] },
  { id: 'java', name: 'Java', category: 'Languages', level: 75, color: '#ffd700', connections: ['spring'] },
  { id: 'cpp', name: 'C++', category: 'Languages', level: 70, color: '#ff6600', connections: [] },
  { id: 'sql', name: 'SQL', category: 'Languages', level: 80, color: '#00ff88', connections: ['postgresql'] },

  // AI/ML
  { id: 'tensorflow', name: 'TensorFlow', category: 'AI/ML', level: 88, color: '#ff6600', connections: ['keras', 'python'] },
  { id: 'pytorch', name: 'PyTorch', category: 'AI/ML', level: 85, color: '#ee4c2c', connections: ['python', 'transformers'] },
  { id: 'langchain', name: 'LangChain', category: 'AI/ML', level: 90, color: '#00f5ff', connections: ['python', 'openai', 'faiss'] },
  { id: 'transformers', name: 'Transformers', category: 'AI/ML', level: 82, color: '#8b00ff', connections: ['pytorch', 'huggingface'] },
  { id: 'openai', name: 'OpenAI API', category: 'AI/ML', level: 92, color: '#00ff88', connections: ['langchain', 'python'] },
  { id: 'keras', name: 'Keras', category: 'AI/ML', level: 85, color: '#ff006e', connections: ['tensorflow'] },
  { id: 'huggingface', name: 'HuggingFace', category: 'AI/ML', level: 80, color: '#ffd700', connections: ['transformers', 'pytorch'] },

  // Frameworks
  { id: 'react', name: 'React', category: 'Frameworks', level: 82, color: '#00d8ff', connections: ['nextjs', 'typescript'] },
  { id: 'nextjs', name: 'Next.js', category: 'Frameworks', level: 80, color: '#ffffff', connections: ['react', 'typescript'] },
  { id: 'fastapi', name: 'FastAPI', category: 'Frameworks', level: 85, color: '#009688', connections: ['python'] },
  { id: 'spring', name: 'Spring Boot', category: 'Frameworks', level: 65, color: '#6db33f', connections: ['java'] },
  { id: 'flask', name: 'Flask', category: 'Frameworks', level: 88, color: '#ffffff', connections: ['python'] },

  // Tools
  { id: 'git', name: 'Git', category: 'Tools', level: 90, color: '#f05032', connections: ['docker'] },
  { id: 'docker', name: 'Docker', category: 'Tools', level: 78, color: '#0db7ed', connections: ['git'] },
  { id: 'faiss', name: 'FAISS', category: 'Tools', level: 82, color: '#00f5ff', connections: ['langchain'] },
  { id: 'postgresql', name: 'PostgreSQL', category: 'Tools', level: 78, color: '#336791', connections: ['sql'] },
  { id: 'opencv', name: 'OpenCV', category: 'Tools', level: 85, color: '#5c9fe4', connections: ['python', 'tensorflow'] },
];

export const skillCategories = [
  { name: 'Languages', color: '#00f5ff' },
  { name: 'AI/ML', color: '#8b00ff' },
  { name: 'Frameworks', color: '#00ff88' },
  { name: 'Tools', color: '#ffd700' },
];
