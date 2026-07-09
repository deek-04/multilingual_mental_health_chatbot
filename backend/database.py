import json
import os
import uuid
from datetime import datetime
from typing import List, Dict, Optional

DATA_DIR = os.path.join(os.path.dirname(__file__), "local_db")

class Database:

    def __init__(self, mongodb_uri: str, db_name: str):
        self.data_dir = DATA_DIR
        self._users = {}
        self._conversations = {}
        self._logs = {}

    def connect(self):
        print("📦 Using local file-based database...")
        os.makedirs(self.data_dir, exist_ok=True)
        self._users = self._load("users")
        self._conversations = self._load("conversations")
        self._logs = self._load("logs")
        print("✅ Local database ready!")

    def close(self):
        self._save("users", self._users)
        self._save("conversations", self._conversations)
        self._save("logs", self._logs)
        print("📦 Local database saved.")

    def _load(self, name: str) -> dict:
        path = os.path.join(self.data_dir, f"{name}.json")
        if os.path.exists(path):
            with open(path, "r") as f:
                return json.load(f)
        return {}

    def _save(self, name: str, data: dict):
        path = os.path.join(self.data_dir, f"{name}.json")
        with open(path, "w") as f:
            json.dump(data, f, default=str, indent=2)

    def _persist(self):
        self._save("users", self._users)
        self._save("conversations", self._conversations)
        self._save("logs", self._logs)

    def create_user(self, username: str, email: str, password: str, preferred_language: str = "en") -> str:
        user_id = str(uuid.uuid4())
        self._users[user_id] = {
            "_id": user_id,
            "username": username,
            "email": email,
            "password": password,
            "preferred_language": preferred_language,
            "created_at": str(datetime.utcnow())
        }
        self._persist()
        print(f"✅ User created: {user_id}")
        return user_id

    def get_user_by_email(self, email: str) -> Optional[Dict]:
        for user in self._users.values():
            if user["email"] == email:
                return user
        return None

    def get_user_by_id(self, user_id: str) -> Optional[Dict]:
        return self._users.get(user_id)

    def save_conversation(self, user_id: str, user_message: str, ai_response: str,
                          emotion: str, sentiment: str, language: str, crisis_detected: bool) -> str:
        conv_id = str(uuid.uuid4())
        self._conversations[conv_id] = {
            "_id": conv_id,
            "user_id": user_id,
            "user_message": user_message,
            "ai_response": ai_response,
            "emotion": emotion,
            "sentiment": sentiment,
            "language": language,
            "crisis_detected": crisis_detected,
            "timestamp": str(datetime.utcnow())
        }
        self._log_mental_health_data(user_id, emotion, sentiment, crisis_detected)
        self._persist()
        return conv_id

    def get_user_conversations(self, user_id: str, limit: int = 50) -> List[Dict]:
        convs = [c for c in self._conversations.values() if c["user_id"] == user_id]
        convs.sort(key=lambda x: x["timestamp"], reverse=True)
        return convs[:limit]

    def get_conversation_messages(self, conversation_id: str, user_id: str) -> Optional[Dict]:
        conv = self._conversations.get(conversation_id)
        if conv and conv["user_id"] == user_id:
            return conv
        return None

    def _log_mental_health_data(self, user_id: str, emotion: str, sentiment: str, crisis_detected: bool):
        log_id = str(uuid.uuid4())
        self._logs[log_id] = {
            "_id": log_id,
            "user_id": user_id,
            "emotion": emotion,
            "sentiment": sentiment,
            "crisis_detected": crisis_detected,
            "timestamp": str(datetime.utcnow())
        }

    def get_user_analytics(self, user_id: str) -> Dict:
        logs = [l for l in self._logs.values() if l["user_id"] == user_id]
        total_conversations = len([c for c in self._conversations.values() if c["user_id"] == user_id])

        emotion_dist = {}
        sentiment_dist = {}
        crisis_count = 0

        for log in logs:
            e = log.get("emotion", "neutral")
            emotion_dist[e] = emotion_dist.get(e, 0) + 1
            s = log.get("sentiment", "neutral")
            sentiment_dist[s] = sentiment_dist.get(s, 0) + 1
            if log.get("crisis_detected"):
                crisis_count += 1

        recent_logs = sorted(logs, key=lambda x: x["timestamp"], reverse=True)[:7]
        recent_emotions = [l.get("emotion", "neutral") for l in recent_logs]

        return {
            "total_conversations": total_conversations,
            "total_logs": len(logs),
            "emotion_distribution": emotion_dist,
            "sentiment_distribution": sentiment_dist,
            "crisis_alerts": crisis_count,
            "recent_emotions": recent_emotions,
            "most_common_emotion": max(emotion_dist, key=emotion_dist.get) if emotion_dist else "neutral"
        }
