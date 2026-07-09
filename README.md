# Mental Health Chatbot

AI-powered multilingual mental health support chatbot with emotion detection, RAG (Retrieval Augmented Generation), and crisis support.

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- MongoDB (local or Atlas)

### 1. Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Linux/Mac
pip install -r requirements.txt
copy .env.example .env         # Windows
# cp .env.example .env         # Linux/Mac
```

Edit `.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/
JWT_SECRET=your-secret-key-change-in-production
```

Start backend:
```bash
python app.py
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. Access Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8002
- **API Docs**: http://localhost:8002/docs

## 🏗️ How the RAG Chatbot Works

### Architecture Overview
```
User Message → Language Detection → Translation → Emotion/Sentiment Analysis → 
RAG Knowledge Retrieval → Response Generation → Translation Back → Crisis Check → Response
```

### 1. **Input Processing**
```python
# User sends: "I'm feeling anxious about my presentation"
english_message, detected_lang = ai_engine.translate_to_english(message, language)
# Result: "I'm feeling anxious about my presentation", "en"
```

### 2. **Emotion & Sentiment Detection**
```python
# AI models analyze the message
emotion, confidence = ai_engine.detect_emotion(english_message)
# Result: "anxious", 0.89

sentiment, confidence = ai_engine.analyze_sentiment(english_message)  
# Result: "negative", 0.76
```

**Models Used:**
- **Emotion**: `j-hartmann/emotion-english-distilroberta-base`
- **Sentiment**: `distilbert-base-uncased-finetuned-sst-2-english`

### 3. **RAG (Retrieval Augmented Generation)**

#### What is RAG?
RAG combines retrieval of relevant information with response generation to provide contextual, accurate answers.

#### How Our RAG Works:

**Step 1: Vector Database (ChromaDB)**
```python
# Mental health knowledge stored as vectors
knowledge_docs = [
    "Deep breathing exercises help reduce anxiety. Breathe in for 4 counts...",
    "During panic attacks, use the 5-4-3-2-1 grounding technique...",
    "Physical exercise releases endorphins that improve mood..."
]

# Convert to 768-dimensional vectors using sentence-transformers
embeddings = embedding_model.encode(knowledge_docs)
# Store in ChromaDB for fast similarity search
```

**Step 2: Semantic Search**
```python
# Convert user query to vector
query_embedding = embedding_model.encode(["I'm feeling anxious"])

# Find similar knowledge using cosine similarity
results = collection.query(
    query_embeddings=[query_embedding],
    n_results=3  # Get top 3 most relevant documents
)

# Results: Documents about anxiety, breathing, grounding techniques
```

**Step 3: Context-Aware Response**
```python
# Combine retrieved knowledge with empathetic response
relevant_context = "Deep breathing exercises help reduce anxiety..."
response = f"I understand you're feeling anxious. {relevant_context} What's worrying you?"
```

### 4. **Crisis Detection System**
```python
# Always check for crisis keywords first
crisis_keywords = ['suicide', 'kill myself', 'self harm', 'want to die']

if any(keyword in message.lower() for keyword in crisis_keywords):
    return immediate_crisis_response()  # Override all other responses
```

### 5. **Multilingual Support**
```python
# Translate response back to user's language
if detected_lang != 'en':
    translated_response = translator.translate(response, target=detected_lang)
```

## 🧠 AI Models & Technologies

### Core AI Stack
- **FastAPI**: Async web framework for high-performance API
- **Transformers**: Hugging Face models for emotion/sentiment
- **ChromaDB**: Vector database for semantic search
- **Sentence-Transformers**: Text-to-vector embeddings
- **PyTorch**: Deep learning framework
- **Deep-Translator**: Google Translate integration

### Vector Database (ChromaDB)
```
chroma_db/
├── chroma.sqlite3              # Metadata & document text
└── collection-uuid/
    ├── data_level0.bin        # 768D vector embeddings
    ├── header.bin             # Index structure
    ├── length.bin             # Vector dimensions  
    └── link_lists.bin         # HNSW graph for fast search
```

**Knowledge Base**: 12 mental health documents covering:
- Anxiety management techniques
- Depression support strategies  
- Panic attack interventions
- Mindfulness and meditation
- Crisis support resources
- Professional help guidance

## 🌍 Features

### Core Features
- **AI Chat**: Emotion-aware conversations with empathetic responses
- **Multilingual**: 16+ languages with automatic translation
- **Crisis Detection**: Immediate safety responses for self-harm keywords
- **RAG System**: Contextual responses using mental health knowledge
- **Speech-to-Text**: Voice input support
- **Analytics**: Emotion tracking and mental health insights

### Additional Features  
- **Breathing Exercises**: 4-4-4 breathing technique with visual guidance
- **Daily Journal**: Mood tracking with writing prompts
- **Language Translator**: Real-time translation between 16+ languages
- **Conversation History**: Secure storage of chat sessions
- **Mental Health Analytics**: Emotion distribution and trends

## 🔐 Security & Privacy

### Authentication
- **JWT Tokens**: Secure session management
- **bcrypt Hashing**: Password encryption
- **Token Expiration**: 7-day automatic logout

### Data Privacy
- **Local AI Processing**: Emotion detection runs on your server
- **Encrypted Storage**: MongoDB with authentication
- **No External Logging**: Conversations stay private
- **Crisis Priority**: Safety responses override all other features

## 📊 Database Schema

### MongoDB Collections

**Users:**
```javascript
{
  "_id": "uuid",
  "username": "string", 
  "email": "string",
  "password": "bcrypt_hash",
  "preferred_language": "en",
  "created_at": "datetime"
}
```

**Conversations:**
```javascript
{
  "_id": "uuid",
  "user_id": "uuid",
  "user_message": "I'm feeling anxious",
  "ai_response": "I understand. Take a deep breath...",
  "emotion": "anxious",
  "sentiment": "negative", 
  "language": "en",
  "crisis_detected": false,
  "timestamp": "datetime"
}
```

## 🚀 Deployment

### Development
```bash
# Start both servers
./start.bat    # Windows
./start.sh     # Linux/Mac
```

### Production
```bash
# Backend with Gunicorn
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker app:app

# Frontend build
npm run build
# Deploy dist/ folder to Vercel/Netlify
```

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Chat & AI
- `POST /api/chat` - Send message to AI chatbot
- `GET /api/conversations` - Get conversation history
- `GET /api/analytics` - Get mental health analytics
- `GET /api/languages` - Get supported languages

### System
- `GET /api/ai/status` - Check AI engine status
- `GET /docs` - Interactive API documentation

## 🔧 Configuration

### Environment Variables
```env
# Database
MONGODB_URI=mongodb://localhost:27017/
MONGODB_DB_NAME=mental_health_chatbot

# Authentication  
JWT_SECRET=your-secret-key-change-in-production

# AI Configuration
AI_ENGINE=simple
USE_LLM=false
USE_VECTOR_DB=true
```

## 📈 Performance

### Response Times
- **Emotion Detection**: ~500ms
- **RAG Search**: ~200ms  
- **Translation**: ~300ms
- **Total Response**: ~1-2 seconds

### Scalability
- **Async Processing**: Handle 100+ concurrent users
- **Vector Search**: Sub-second similarity search
- **Database Indexing**: Optimized MongoDB queries
- **Caching**: AI models loaded once in memory

## 🆘 Crisis Support

The chatbot includes comprehensive crisis detection:

**Trigger Keywords**: suicide, self-harm, kill myself, want to die, etc.

**Immediate Response**:
```
🆘 US: Call or text 988 (Suicide & Crisis Lifeline)
🆘 US: Text HOME to 741741 (Crisis Text Line)  
🆘 International: Visit findahelpline.com

You don't have to face this alone. Professional help is available 24/7.
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Hugging Face** for pre-trained AI models
- **ChromaDB** for vector database technology
- **FastAPI** for the high-performance web framework
- **Mental Health Organizations** for crisis support resources

---

**Built with ❤️ for mental health support**