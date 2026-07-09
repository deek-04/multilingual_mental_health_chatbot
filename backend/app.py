

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict
from datetime import datetime, timedelta
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv


load_dotenv()


from ai_config import AIConfig
from database import Database
from auth_utils import AuthUtils


config = AIConfig.get_config()
engine_module = AIConfig.get_engine_module(config['engine'])

if engine_module == 'ai_engine':
    from ai_engine import AIEngine
else:
    from ai_engine import AIEngine


MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("MONGODB_DB_NAME", "mental_health_chatbot")
JWT_SECRET = os.getenv("JWT_SECRET", "your-secret-key-change-in-production")



class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str
    preferred_language: str = "en"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ChatRequest(BaseModel):
    message: str
    language: Optional[str] = "en"
    conversation_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    emotion: str
    sentiment: str
    suggestions: List[str]
    crisis_detected: bool


db = Database(MONGODB_URI, DB_NAME)
auth = AuthUtils(JWT_SECRET)
ai_engine = None

security = HTTPBearer()



@asynccontextmanager
async def lifespan(app: FastAPI):
    global ai_engine
    print("🚀 Starting Mental Health Chatbot API...")
    
    AIConfig.print_config()
    
    db.connect()
    
    config = AIConfig.get_config()
    ai_engine = AIEngine()
    
    print("✅ All systems ready!")
    yield
    print("👋 Shutting down...")
    db.close()

app = FastAPI(
    title="Mental Health Chatbot API",
    description="AI-powered multilingual mental health support",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:5176"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    user_id = auth.verify_token(token)
    
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )
    
    user = db.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user



@app.get("/")
async def root():
    return {
        "message": "Mental Health Chatbot API",
        "status": "running",
        "version": "1.0.0"
    }



@app.post("/api/auth/register")
async def register(user_data: UserRegister):
    try:
        existing_user = db.get_user_by_email(user_data.email)
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        existing_username = any(u["username"] == user_data.username for u in db._users.values())
        if existing_username:
            raise HTTPException(status_code=400, detail="Username already taken")
        
        if len(user_data.password) < 6:
            raise HTTPException(status_code=400, detail="Password must be at least 6 characters long")
        
        user_id = db.create_user(
            username=user_data.username,
            email=user_data.email,
            password=auth.hash_password(user_data.password),
            preferred_language=user_data.preferred_language
        )
        
        token = auth.create_token(user_id)
        
        print(f"✅ User registered successfully: {user_data.email}")
        
        return {
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": user_id,
                "username": user_data.username,
                "email": user_data.email,
                "preferred_language": user_data.preferred_language
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Registration error: {e}")
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

@app.post("/api/auth/login")
async def login(credentials: UserLogin):
    """
    Login existing user
    - Verifies credentials
    - Returns JWT token
    """
    try:
        user = db.get_user_by_email(credentials.email)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        if not auth.verify_password(credentials.password, user["password"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        token = auth.create_token(user["_id"])
        
        print(f"✅ User logged in successfully: {credentials.email}")
        
        return {
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": user["_id"],
                "username": user["username"],
                "email": user["email"],
                "preferred_language": user.get("preferred_language", "en")
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Login error: {e}")
        raise HTTPException(status_code=500, detail="Login failed")

@app.get("/api/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get current user profile"""
    return {
        "id": current_user["_id"],
        "username": current_user["username"],
        "email": current_user["email"],
        "preferred_language": current_user.get("preferred_language", "en")
    }

# ----------------------------------------------------------------------------
# CHAT ENDPOINTS
# ----------------------------------------------------------------------------

@app.post("/api/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    current_user: dict = Depends(get_current_user)
):
    """
    Main chat endpoint - processes user message and returns AI response
    
    Steps:
    1. Detect language of user message
    2. Translate to English for AI processing
    3. Detect emotion and sentiment
    4. Generate AI response using RAG
    5. Translate response back to user's language
    6. Save conversation to database
    7. Return response with emotion analysis
    """
    
    # Step 1 & 2: Detect language and translate to English
    english_message, detected_lang = ai_engine.translate_to_english(
        request.message, 
        request.language
    )
    
    # Step 3: Analyze emotion and sentiment
    emotion, emotion_confidence = ai_engine.detect_emotion(english_message)
    sentiment, sentiment_confidence = ai_engine.analyze_sentiment(english_message)
    
    # Check for crisis situation
    crisis_detected = sentiment == "crisis"
    
    # Step 4: Generate AI response using RAG (Retrieval Augmented Generation)
    ai_response = ai_engine.generate_response(
        message=english_message,
        emotion=emotion,
        sentiment=sentiment
    )
    
    # Step 5: Translate response back to user's language
    translated_response = ai_engine.translate_from_english(
        ai_response,
        detected_lang
    )
    
    # Step 6: Save to database
    db.save_conversation(
        user_id=current_user["_id"],
        user_message=request.message,
        ai_response=translated_response,
        emotion=emotion,
        sentiment=sentiment,
        language=detected_lang,
        crisis_detected=crisis_detected
    )
    
    # Step 7: Generate helpful suggestions
    suggestions = ai_engine.get_suggestions(emotion, sentiment)
    
    return ChatResponse(
        response=translated_response,
        emotion=emotion,
        sentiment=sentiment,
        suggestions=suggestions,
        crisis_detected=crisis_detected
    )

# ----------------------------------------------------------------------------
# CONVERSATION HISTORY ENDPOINTS
# ----------------------------------------------------------------------------

@app.get("/api/conversations")
async def get_conversations(current_user: dict = Depends(get_current_user)):
    """Get all conversations for current user"""
    conversations = db.get_user_conversations(current_user["_id"])
    return conversations

@app.get("/api/conversations/{conversation_id}")
async def get_conversation_messages(
    conversation_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get all messages in a specific conversation"""
    messages = db.get_conversation_messages(conversation_id, current_user["_id"])
    return messages

# ----------------------------------------------------------------------------
# ANALYTICS ENDPOINTS
# ----------------------------------------------------------------------------

@app.get("/api/analytics")
async def get_analytics(current_user: dict = Depends(get_current_user)):
    """
    Get mental health analytics for user
    - Emotion distribution over time
    - Sentiment trends
    - Crisis alerts count
    - Total conversations
    """
    analytics = db.get_user_analytics(current_user["_id"])
    return analytics

@app.get("/api/languages")
async def get_supported_languages():
    """Get list of supported languages"""
    return ai_engine.get_supported_languages()

@app.post("/api/ai/toggle-llm")
async def toggle_llm_usage(
    use_llm: bool,
    current_user: dict = Depends(get_current_user)
):
    """Toggle LLM usage on/off (admin feature)"""
    if hasattr(ai_engine, 'toggle_llm'):
        ai_engine.toggle_llm(use_llm)
        return {
            "message": f"LLM usage {'enabled' if use_llm else 'disabled'}",
            "use_llm": use_llm
        }
    else:
        return {
            "message": "Current AI engine does not support LLM toggling",
            "use_llm": False
        }

@app.get("/api/ai/status")
async def get_ai_status():
    """Get current AI engine status"""
    config = AIConfig.get_config()
    status = {
        "engine": config['engine'],
        "use_llm": getattr(ai_engine, 'use_llm', False),
        "model_name": getattr(ai_engine, 'model_name', 'N/A'),
        "device": getattr(ai_engine, 'device', 'N/A'),
        "use_vector_db": getattr(ai_engine, 'use_vector_db', False),
        "vector_db_stats": getattr(ai_engine, 'get_vector_db_stats', lambda: {})()
    }
    return status

@app.post("/api/vector/add-documents")
async def add_documents_to_vector_db(
    documents: List[str],
    metadatas: List[Dict] = None,
    current_user: dict = Depends(get_current_user)
):
    """Add documents to the vector database"""
    if not hasattr(ai_engine, 'add_documents'):
        raise HTTPException(status_code=400, detail="Vector database not available")
    
    try:
        ids = ai_engine.add_documents(documents, metadatas)
        return {
            "message": f"Added {len(ids)} documents to vector database",
            "document_ids": ids
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to add documents: {str(e)}")

@app.post("/api/vector/search")
async def search_vector_db(
    query: str,
    top_k: int = 5,
    current_user: dict = Depends(get_current_user)
):
    """Search the vector database for similar documents"""
    if not hasattr(ai_engine, 'retrieve_similar'):
        raise HTTPException(status_code=400, detail="Vector database not available")
    
    try:
        results = ai_engine.retrieve_similar(query, top_k)
        return {
            "query": query,
            "results": results,
            "count": len(results)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

@app.get("/api/vector/stats")
async def get_vector_db_stats():
    """Get vector database statistics"""
    if not hasattr(ai_engine, 'get_vector_db_stats'):
        return {"status": "not_available"}
    
    return ai_engine.get_vector_db_stats()

# ============================================================================
# RUN SERVER
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
