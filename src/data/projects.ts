export interface Project {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  longDescription: string;
  tech: string[];
  color: string;
  accentColor: string;
  icon: string;
  github: string;
  demo: string;
  category: string;
  year: string;
  visualType: 'code-stream' | 'waveform' | 'scanner' | 'pulse' | 'graph' | 'hash';
  features: string[];
}

export const projects: Project[] = [
  {
    id: 'autodev',
    title: 'AutoDev',
    subtitle: 'Autonomous AI Debugging Agent',
    description: 'Self-healing code pipeline powered by LLMs. Detects, diagnoses, and repairs bugs autonomously.',
    longDescription: 'AutoDev is an autonomous AI debugging pipeline that uses large language models to observe, plan, act, and reflect on code issues. It implements an Observe-Plan-Act-Reflect cycle to fix bugs without human intervention, featuring patch validation, retry logic, and multi-file context awareness.',
    tech: ['Python', 'LangChain', 'GPT-4', 'AST', 'Tree-sitter', 'FAISS', 'Docker'],
    color: '#00f5ff',
    accentColor: '#0066ff',
    icon: '🤖',
    github: 'https://github.com/harshitdave2/AutoDev',
    demo: '#',
    category: 'AI/ML',
    year: '2026',
    visualType: 'code-stream',
    features: ['Autonomous bug detection', 'AST-level analysis', 'Self-healing patches', 'Multi-file context', 'Retry orchestration'],
  },
  {
    id: 'genesis',
    title: 'Genesis',
    subtitle: 'Live Desktop AI Assistant',
    description: 'Real-time desktop AI companion with voice recognition, vision, and natural language control.',
    longDescription: 'Genesis is a live desktop AI assistant that listens, sees, and responds in real-time. Built with local LLM inference, voice recognition, and computer vision, it understands natural language commands and automates desktop workflows without any cloud dependency.',
    tech: ['Python', 'Whisper', 'LLaMA', 'OpenCV', 'PyAutoGUI', 'TTS', 'Transformers'],
    color: '#8b00ff',
    accentColor: '#ff006e',
    icon: '🎙️',
    github: 'https://github.com/harshitdave2/genesis-ai-assistant',
    demo: '#',
    category: 'AI/ML',
    year: '2025',
    visualType: 'waveform',
    features: ['Real-time voice recognition', 'Local LLM inference', 'Desktop automation', 'Vision understanding', 'Zero cloud dependency'],
  },
  {
    id: 'medical-chatbot',
    title: 'Medical Chatbot',
    subtitle: 'AI-Powered Clinical Assistant',
    description: 'RAG-powered medical QA system trained on clinical literature for symptom analysis.',
    longDescription: 'A retrieval-augmented generation system fine-tuned on medical literature. Enables patients and clinicians to query symptoms, drugs, and conditions with high accuracy. Uses vector embeddings and semantic search to retrieve relevant medical knowledge.',
    tech: ['Python', 'LangChain', 'Pinecone', 'OpenAI', 'FAISS', 'Streamlit', 'HuggingFace'],
    color: '#00ff88',
    accentColor: '#00f5ff',
    icon: '🏥',
    github: 'https://github.com/harshitdave2',
    demo: '#',
    category: 'AI/ML',
    year: '2025',
    visualType: 'pulse',
    features: ['RAG architecture', 'Medical NLP', 'Semantic search', 'Clinical literature corpus', 'Multi-turn dialogue'],
  },
  {
    id: 'face-mask',
    title: 'Face Mask Detection',
    subtitle: 'Real-Time Computer Vision System',
    description: 'Live video stream face mask classifier using CNN with 98%+ accuracy.',
    longDescription: 'A real-time computer vision system that detects face mask compliance in video streams. Trained on a custom dataset using a CNN architecture with transfer learning from MobileNetV2. Processes 30+ FPS on standard hardware with high precision.',
    tech: ['Python', 'TensorFlow', 'OpenCV', 'MobileNetV2', 'Keras', 'NumPy', 'Flask'],
    color: '#ffd700',
    accentColor: '#ff6600',
    icon: '😷',
    github: 'https://github.com/harshitdave2',
    demo: '#',
    category: 'Computer Vision',
    year: '2025',
    visualType: 'scanner',
    features: ['Real-time detection', 'Transfer learning', '98%+ accuracy', '30+ FPS processing', 'Multi-face tracking'],
  },
  {
    id: 'movie-recommender',
    title: 'Movie Recommender',
    subtitle: 'AI Recommendation Engine',
    description: 'Hybrid collaborative-content filtering recommendation system with explainable AI.',
    longDescription: 'A sophisticated movie recommendation engine combining collaborative filtering and content-based approaches. Features explainable recommendations, user preference modeling, and a graph-based similarity engine that creates constellations of related content.',
    tech: ['Python', 'Scikit-learn', 'Pandas', 'Streamlit', 'TMDB API', 'Cosine Similarity', 'React'],
    color: '#ff006e',
    accentColor: '#8b00ff',
    icon: '🎬',
    github: 'https://github.com/harshitdave2',
    demo: '#',
    category: 'ML',
    year: '2025',
    visualType: 'graph',
    features: ['Hybrid filtering', 'Explainable AI', 'Content embeddings', 'User profiling', 'Graph similarity'],
  },
  {
    id: 'image-traceability',
    title: 'AI Image Traceability',
    subtitle: 'Provenance & Authentication System',
    description: 'Cryptographic watermarking system to detect and trace AI-generated image origins.',
    longDescription: 'A forensic AI system that embeds invisible cryptographic signatures into images at generation time, enabling provenance tracking and authenticity verification. Uses steganography and perceptual hashing to detect AI-generated content and trace its origin model.',
    tech: ['Python', 'PyTorch', 'Stable Diffusion', 'Steganography', 'SHA-256', 'FastAPI', 'React'],
    color: '#00f5ff',
    accentColor: '#ffd700',
    icon: '🔍',
    github: 'https://github.com/harshitdave2',
    demo: '#',
    category: 'AI Security',
    year: '2026',
    visualType: 'hash',
    features: ['Cryptographic watermarking', 'Provenance tracking', 'Steganography', 'Perceptual hashing', 'Origin detection'],
  },
];
