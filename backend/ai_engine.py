

import random
from deep_translator import GoogleTranslator
from langdetect import detect, LangDetectException
from typing import Tuple, List, Dict

class AIEngine:
    
    def __init__(self):
        print("🤖 Initializing AI Engine...")
        
        print("   Using simplified AI models for faster startup...")
        
        self.supported_languages = {
            'en': 'English', 'es': 'Spanish', 'fr': 'French', 'de': 'German',
            'zh-CN': 'Chinese', 'hi': 'Hindi', 'ar': 'Arabic', 'pt': 'Portuguese',
            'ru': 'Russian', 'ja': 'Japanese', 'ko': 'Korean', 'it': 'Italian',
            'nl': 'Dutch', 'tr': 'Turkish', 'pl': 'Polish', 'vi': 'Vietnamese'
        }
        
        self.knowledge_base = [
            "Deep breathing exercises help reduce anxiety. Breathe in for 4 counts, hold for 4, exhale for 4.",
            "Depression can make you feel isolated, but you're not alone. Reaching out to friends, family, or a mental health professional provides crucial support.",
            "During panic attacks, use the 5-4-3-2-1 grounding technique: Name 5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste.",
            "Physical exercise releases endorphins that naturally improve mood. Even a 15-minute walk can significantly impact how you feel.",
            "Journaling helps process emotions. Write freely for 10-15 minutes daily without judgment.",
            "Quality sleep is essential for mental health. Maintain consistent sleep schedules and create a relaxing bedtime routine.",
            "Mindfulness meditation keeps you present. Start with 5 minutes daily, focusing on breath.",
            "If you have thoughts of self-harm or suicide, reach out immediately. Call 988 (US) or go to the nearest emergency room.",
            "Practice self-compassion by treating yourself as you would a good friend.",
            "Social connections are vital for mental health. Reach out to someone you trust when feeling down.",
            "Seeking professional help is a sign of strength, not weakness."
        ]
        
        print("✅ AI Engine ready!")

    
    def detect_emotion(self, text: str) -> Tuple[str, float]:
        text_lower = text.lower()
        
        # Simple keyword-based emotion detection
        if any(word in text_lower for word in ['happy', 'joy', 'great', 'wonderful', 'amazing', 'excited', 'love']):
            return 'happy', 0.8
        elif any(word in text_lower for word in ['sad', 'depressed', 'down', 'upset', 'cry', 'hurt', 'lonely']):
            return 'sad', 0.8
        elif any(word in text_lower for word in ['angry', 'mad', 'furious', 'hate', 'annoyed', 'frustrated']):
            return 'angry', 0.8
        elif any(word in text_lower for word in ['anxious', 'worried', 'nervous', 'scared', 'afraid', 'panic', 'stress']):
            return 'anxious', 0.8
        else:
            return 'neutral', 0.6
    
    def analyze_sentiment(self, text: str) -> Tuple[str, float]:
        crisis_keywords = [
            'suicide', 'kill myself', 'end my life', 'want to die',
            'self harm', 'hurt myself', 'no reason to live', 'better off dead'
        ]
        
        text_lower = text.lower()
        if any(keyword in text_lower for keyword in crisis_keywords):
            return "crisis", 1.0
        
        # Simple sentiment analysis
        positive_words = ['good', 'great', 'happy', 'love', 'wonderful', 'amazing', 'excellent', 'fantastic']
        negative_words = ['bad', 'terrible', 'awful', 'hate', 'horrible', 'sad', 'angry', 'frustrated']
        
        pos_count = sum(1 for word in positive_words if word in text_lower)
        neg_count = sum(1 for word in negative_words if word in text_lower)
        
        if pos_count > neg_count:
            return "positive", 0.7
        elif neg_count > pos_count:
            return "negative", 0.7
        else:
            return "neutral", 0.6
    
    def get_relevant_context(self, query: str, n_results: int = 3) -> List[str]:
        # Simple keyword matching for context retrieval
        query_lower = query.lower()
        relevant_docs = []
        
        for doc in self.knowledge_base:
            doc_lower = doc.lower()
            # Check if any words from query appear in the document
            query_words = query_lower.split()
            if any(word in doc_lower for word in query_words if len(word) > 3):
                relevant_docs.append(doc)
        
        return relevant_docs[:n_results] if relevant_docs else self.knowledge_base[:2]
    
    def generate_response(self, message: str, emotion: str, sentiment: str) -> str:
        if sentiment == "crisis":
            return self._generate_crisis_response()
        
        relevant_knowledge = self.get_relevant_context(message, n_results=2)
        context = " ".join(relevant_knowledge)[:150] if relevant_knowledge else ""
        
        response = self._generate_empathetic_response(emotion, sentiment, context)
        
        return response
    
    def _generate_crisis_response(self) -> str:
        return (
            "I'm really concerned about what you're sharing. Your safety is the most important thing right now. "
            "Please reach out for immediate help:\n\n"
            "🆘 **US**: Call or text 988 (Suicide & Crisis Lifeline)\n"
            "🆘 **US**: Text HOME to 741741 (Crisis Text Line)\n"
            "🆘 **International**: Visit findahelpline.com\n\n"
            "You don't have to face this alone. Professional help is available 24/7, and people care about you."
        )
    

    def _generate_empathetic_response(self, emotion: str, sentiment: str, context: str) -> str:
        short_context = context[:150] if context else ''
        ctx = short_context or ''
        
        responses = {
            'sad': [
                f"I hear you. {ctx or 'Your feelings matter.'} What's on your mind?",
                f"That sounds tough. {ctx or 'I am here to listen.'} Want to talk about it?",
                f"I understand. {ctx or 'It is okay to feel this way.'} How can I support you?",
                f"Thank you for sharing. {ctx or 'You are not alone.'} What is troubling you?"
            ],
            'anxious': [
                f"Anxiety is hard. {ctx or 'Take a deep breath.'} What is worrying you?",
                f"I get it. {ctx or 'You are doing your best.'} Want to talk through it?",
                f"That sounds stressful. {ctx or 'One step at a time.'} What is on your mind?",
                f"I am here. {ctx or 'It is okay to feel anxious.'} How can I help?"
            ],
            'angry': [
                f"I hear your frustration. {ctx or 'Your feelings are valid.'} What happened?",
                f"That sounds frustrating. {ctx or 'It is okay to be upset.'} Want to vent?",
                f"I understand. {ctx or 'Anger is natural.'} What is bothering you?",
                f"That must be tough. {ctx or 'I am listening.'} Tell me more?"
            ],
            'happy': [
                f"That is great! {ctx or 'Keep that positive energy!'} What made your day?",
                f"Love to hear it! {ctx or 'Celebrate the wins!'} What is going well?",
                f"Wonderful! {ctx or 'You deserve happiness.'} What is bringing you joy?",
                f"That is awesome! {ctx or 'Enjoy the moment!'} Tell me more!"
            ],
            'neutral': [
                f"I am listening. {ctx or 'Take your time.'} What is on your mind?",
                f"I am here for you. {ctx or 'No pressure.'} How are you feeling?",
                f"Thanks for reaching out. {ctx or 'I am here to help.'} What is up?",
                f"I am here. {ctx or 'Feel free to share.'} How can I support you?"
            ]
        }
        
        emotion_responses = responses.get(emotion, responses['neutral'])
        return random.choice(emotion_responses)
    
    def get_suggestions(self, emotion: str, sentiment: str) -> List[str]:
        suggestions_map = {
            'sad': [
                "Try talking to a friend or loved one",
                "Consider journaling your thoughts",
                "Engage in a favorite hobby or activity",
                "Take a short walk outside"
            ],
            'anxious': [
                "Practice deep breathing (4-4-4 technique)",
                "Try the 5-4-3-2-1 grounding technique",
                "Take a short walk to clear your mind",
                "Listen to calming music"
            ],
            'angry': [
                "Take a few deep breaths before responding",
                "Try physical exercise to release tension",
                "Write down what's bothering you",
                "Step away from the situation temporarily"
            ],
            'happy': [
                "Share your joy with others",
                "Write down what made you happy",
                "Continue doing what brings you joy",
                "Practice gratitude for good moments"
            ]
        }
        
        return suggestions_map.get(emotion, [
            "Take care of yourself",
            "Reach out if you need support",
            "Remember that it's okay to ask for help"
        ])
    
    def detect_language(self, text: str) -> str:
        try:
            lang = detect(text)
            if lang in ['zh-cn', 'zh']:
                return 'zh-CN'
            return lang if lang in self.supported_languages else 'en'
        except LangDetectException:
            return 'en'
    
    def translate_to_english(self, text: str, source_lang: str = None) -> Tuple[str, str]:
        if source_lang is None:
            source_lang = self.detect_language(text)
        
        if source_lang == 'en':
            return text, source_lang
        
        try:
            translator = GoogleTranslator(source=source_lang, target='en')
            translated = translator.translate(text)
            return translated, source_lang
        except Exception as e:
            print(f"Translation error: {e}")
            return text, source_lang
    
    def translate_from_english(self, text: str, target_lang: str) -> str:
        if target_lang == 'en':
            return text
        
        try:
            translator = GoogleTranslator(source='en', target=target_lang)
            translated = translator.translate(text)
            return translated
        except Exception as e:
            print(f"Translation error: {e}")
            return text
    
    def get_supported_languages(self) -> Dict[str, str]:
        return self.supported_languages
