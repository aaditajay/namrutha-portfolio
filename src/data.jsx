export const projects = [
  {
    id: '01',
    title: 'Unified Predictive Maintenance Intelligence Stack',
    image: '/Images/Projects/pmis.webp',
    imageBase: '/Images/Projects/pmis',
    tags: ['Predictive Maintenance', 'ConvLSTM', 'Time-Series'],
    description: 'A unified predictive maintenance framework designed to standardize predictive maintenance workflows across aircraft, automotive, and industrial machinery. The project focuses on predicting equipment health, identifying failures, and estimating Remaining Useful Life (RUL) using machine learning and deep learning techniques. A hybrid ConvLSTM-FDPM architecture combines CNN-based feature extraction with LSTM-based temporal modelling to capture both patterns in sensor data and their evolution over time.',
    features: [
      'Remaining Useful Life prediction',
      'Fault diagnosis',
      'Multivariate time-series analysis',
      'CNN + LSTM / ConvLSTM modelling',
      'Cross-domain predictive maintenance',
      'Quantitative and qualitative performance analysis',
      'Model evaluation using RMSE and MSE'
    ],
    dataset: 'NASA C-MAPSS Turbofan Engine Degradation Dataset',
    results: (
      <>
        <table className="results-table">
          <thead>
            <tr><th>Dataset</th><th>Average RMSE</th></tr>
          </thead>
          <tbody>
            <tr><td>FD001</td><td>10.05</td></tr>
            <tr><td>FD002</td><td>15.41</td></tr>
            <tr><td>FD003</td><td>9.58</td></tr>
            <tr><td>FD004</td><td>12.24</td></tr>
          </tbody>
        </table>
        <p style={{ marginTop: '0.5rem' }}>Fault diagnosis performance: <strong>92.4% accuracy</strong></p>
      </>
    ),
    technologies: 'Python · PyTorch · TensorFlow · CNN · LSTM · ConvLSTM · Pandas · NumPy · Scikit-learn',
  },
  {
    id: '02',
    title: 'PrecisionRAG',
    image: '/Images/Projects/precision-rag.webp',
    imageBase: '/Images/Projects/precision-rag',
    tags: ['RAG', 'Hybrid Retrieval', 'Vector Search'],
    description: 'A production-oriented Retrieval-Augmented Generation system designed to solve a common weakness in conventional RAG systems: semantic search can struggle with exact identifiers. PrecisionRAG combines dense vector retrieval with lexical retrieval so the system can handle both natural-language questions and exact structured identifiers such as article numbers, invoice IDs, and product codes.',
    architecture: 'User Query → Hybrid Retrieval → Candidate Documents → Context → LLM → Response',
    features: [
      'Dense vector retrieval',
      'BM25-style lexical retrieval',
      'Hybrid retrieval strategy',
      'Gemini embeddings',
      'Qdrant vector database',
      'Structured identifier handling',
      'FastAPI backend',
      'React frontend',
      'Cloud deployment',
      'Vector-dimension validation',
      'Production-oriented retrieval pipeline'
    ],
    technologies: 'Python · FastAPI · React · Qdrant Cloud · Gemini API · PostgreSQL · Vector Search',
    deployment: (
      <>
        <p><strong>Frontend:</strong> Vercel</p>
        <p><strong>Backend:</strong> Railway</p>
        <p><strong>Vector Database:</strong> Qdrant Cloud</p>
      </>
    ),
    link: 'rag-sable-five.vercel.app',
    github: 'github.com/namruthabhasi/Rag'
  },
  {
    id: '03',
    title: 'VitaeAI',
    image: '/Images/Projects/viteai.webp',
    imageBase: '/Images/Projects/viteai',
    tags: ['AI App', 'Resume Analyzer', 'FastAPI', 'Next.js'],
    description: "An AI-powered career platform designed to help candidates understand the quality of their resumes, identify skill gaps, improve ATS compatibility, and prepare for interviews. VitaeAI analyzes uploaded resumes and generates structured insights based on the candidate's skills, projects, experience, and target career path.",
    architecture: 'Next.js Frontend → FastAPI API → PostgreSQL → AI/RAG Layer',
    features: [
      'Resume parsing and overall scoring',
      'Skill extraction and gap detection',
      'ATS keyword analysis',
      'Grammar, wording, and action-word suggestions',
      'Mock interview simulation with role-specific questioning',
      'AI-generated feedback'
    ],
    technologies: 'Next.js · TypeScript · Tailwind CSS · FastAPI · PostgreSQL · SQLAlchemy · pgvector · Gemini · LangChain',
  },
  {
    id: '04',
    title: "Early Detection of Parkinson's Disease Using Spiral Images",
    image: '/Images/Projects/parkinsons.webp',
    imageBase: '/Images/Projects/parkinsons',
    tags: ['Computer Vision', 'Deep Learning', 'Medical Imaging'],
    description: "A machine learning/computer vision project focused on early detection of Parkinson's disease using spiral drawing patterns. The system analyses spiral images and attempts to identify patterns associated with motor abnormalities.",
    features: [
      'Image preprocessing',
      'Feature extraction',
      'Image classification',
      'Computer vision',
      'Deep learning',
      'Medical image analysis'
    ],
    technologies: 'Python · OpenCV · NumPy · Pandas · Scikit-learn · Deep Learning'
  },
  {
    id: '05',
    title: 'ResQ',
    image: '/Images/Projects/resq.webp',
    imageBase: '/Images/Projects/resq',
    tags: ['Offline-First', 'Disaster Response', 'AI Assistant'],
    description: 'An AI-assisted disaster-response concept designed to provide useful information when internet connectivity is unavailable or unreliable. The project focuses on making essential disaster-response information accessible through an offline-first architecture.',
    features: [
      'Offline information access',
      'Disaster-response assistance',
      'Emergency guidance',
      'Local knowledge retrieval',
      'AI-assisted interaction',
      'Low-connectivity usability'
    ],
    technologies: 'AI · Disaster Management · Offline Systems · Information Retrieval'
  },
  {
    id: '06',
    title: 'YOLOv8 Object Detection System',
    image: '/Images/Projects/yolov8.webp',
    imageBase: '/Images/Projects/yolov8',
    tags: ['YOLOv8', 'Object Detection', 'Computer Vision'],
    description: 'A computer vision implementation using YOLOv8 for detecting and localizing objects within images and video. The project involved experimenting with object detection workflows using the Ultralytics framework.',
    features: [
      'Object detection',
      'Bounding-box prediction',
      'Image/video inference',
      'Model training and evaluation',
      'Computer vision pipeline'
    ],
    technologies: 'Python · YOLOv8 · Ultralytics · OpenCV · PyTorch · Google Colab'
  }
];

export const roles = [
  {
    id: '01',
    title: 'AI / ML Engineer',
    subtitle: 'Placeholder · Edit in src/data.jsx',
    description: 'Designing, training, and evaluating machine learning and deep learning models — from time-series forecasting and computer vision to production inference pipelines.',
    highlights: ['Predictive Modeling', 'Deep Learning', 'Model Evaluation']
  },
  {
    id: '02',
    title: 'Generative AI Builder',
    subtitle: 'Placeholder · Edit in src/data.jsx',
    description: 'Building practical LLM applications, hybrid RAG pipelines, and semantic search tools powered by vector databases and modern embedding workflows.',
    highlights: ['RAG Systems', 'LLM Apps', 'Vector Search']
  },
  {
    id: '03',
    title: 'Data Analyst',
    subtitle: 'Placeholder · Edit in src/data.jsx',
    description: 'Cleaning, exploring, and visualizing data to uncover patterns, communicate clear stories, and support better product and business decisions.',
    highlights: ['Data Cleaning', 'Insights & KPIs', 'Dashboards']
  },
  {
    id: '04',
    title: 'Operations & Creative Coordinator',
    subtitle: 'Placeholder · Edit in src/data.jsx',
    description: 'Bridging technology with people — coordinating teams, organizing programs, shaping communication, and keeping fast-moving projects structured.',
    highlights: ['Team Coordination', 'Program Ops', 'Communication']
  }
];

export const tools = [
  { name: 'Notion', category: 'Docs & Planning' },
  { name: 'Figma', category: 'UI / UX Design' },
  { name: 'Canva', category: 'Graphics & Decks' },
  { name: 'Slack', category: 'Team Communication' },
  { name: 'Google Workspace', category: 'Docs, Sheets & Slides' },
  { name: 'GitHub', category: 'Version Control' },
  { name: 'VS Code', category: 'Code Editor' },
  { name: 'Google Colab', category: 'Notebooks & GPUs' },
  { name: 'Discord', category: 'Community' },
  { name: 'Zoom', category: 'Meetings' },
  { name: 'Postman', category: 'API Testing' },
  { name: 'Jupyter', category: 'Data & Experiments' }
];

export const skills = {
  'PROGRAMMING': ['Python', 'SQL', 'Java', 'C', 'C++'],
  'MACHINE LEARNING': ['Scikit-learn', 'Pandas', 'NumPy', 'Feature Engineering', 'Model Evaluation', 'Time-Series ML'],
  'DEEP LEARNING': ['PyTorch', 'TensorFlow', 'CNN', 'LSTM', 'ConvLSTM', 'ResNet', 'VGG', 'YOLOv8'],
  'GENERATIVE AI': ['LLMs', 'RAG', 'Embeddings', 'Vector Search', 'LangChain', 'LlamaIndex', 'Hugging Face', 'Prompt Engineering'],
  'COMPUTER VISION': ['OpenCV', 'YOLOv8', 'Image Classification', 'Object Detection'],
  'BACKEND': ['FastAPI', 'Django', 'REST APIs', 'SQLAlchemy'],
  'FRONTEND': ['Next.js', 'React.js', 'TypeScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Bootstrap'],
  'DATABASES': ['PostgreSQL', 'MySQL', 'Qdrant', 'pgvector', 'NoSQL'],
  'CLOUD & DEVOPS': ['AWS', 'Vercel', 'Railway', 'GitHub Actions', 'Jenkins', 'Docker', 'CI/CD'],
  'DATA & MONITORING': ['Pandas', 'NumPy', 'Power BI', 'CloudWatch', 'Prometheus', 'Grafana']
};

export const experiences = [
  {
    company: 'GTech',
    logo: '/Images/GTech.webp',
    roles: [
      {
        title: 'Administrative Intern',
        date: 'Nov 2026 – Present',
        description: 'Supporting administrative operations, team coordination, and day-to-day organizational workflows at GTech.',
        tags: ['Administration', 'Operations', 'Coordination']
      }
    ]
  },
  {
    company: 'Assistrend AI',
    logo: '/Images/assistrend.webp',
    roles: [
      {
        title: 'Human Resources Intern',
        date: 'Jul 2026 – Oct 2026',
        description: 'Working at the intersection of people, processes, and a growing startup environment — supporting HR operations, coordinating with people, and getting a closer look at how teams and organizations work.',
        tags: ['People', 'Operations', 'Coordination']
      }
    ]
  },
  {
    company: 'µLearn SBC',
    logo: '/Images/musbc.webp',
    roles: [
      {
        title: 'Marketing Lead',
        date: 'Jan 2025 – Mar 2026',
        description: 'Led marketing and communication initiatives, worked on event promotions, created content, and helped shape how µLearn SBC connected with its community.',
        tags: ['Marketing', 'Content', 'Community', 'Events']
      },
      {
        title: 'Program Coordinator',
        date: 'Dec 2023 – Dec 2024',
        description: 'Started by helping coordinate programs and community activities, working with teams, planning initiatives, and learning how to turn a good idea into something that actually happens.',
        tags: ['Program Management', 'Community Building', 'Team Coordination']
      }
    ]
  }
];
