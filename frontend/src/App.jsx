/**
 * MENTAL HEALTH CHATBOT - FRONTEND
 * =================================
 * Complete React application with:
 * 1. User Authentication (Login/Register)
 * 2. Chat Interface with AI
 * 3. Emotion visualization
 * 4. Conversation history
 * 5. Analytics dashboard
 * 6. Multilingual support
 * 
 * Technologies: React, Axios, Zustand (state management)
 */

import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { 
  MessageCircle, Send, User, LogOut, BarChart3, 
  Globe, AlertCircle, Heart, Brain, TrendingUp,
  Menu, X, Home, History, Mic, MicOff, Wind, BookOpen, Calendar
} from 'lucide-react';

// ============================================================================
// API CONFIGURATION
// ============================================================================

const API_URL = 'http://localhost:8002/api';

// Configure axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

export default function App() {
  // Authentication state
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Check if user is logged in on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      loadUser();
    } else {
      setIsLoading(false);
    }
  }, []);
  
  const loadUser = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      localStorage.removeItem('token');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    setUser(userData);
  };
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };
  
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  // Show auth screen if not logged in
  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }
  
  // Show main app if logged in
  return <MainApp user={user} onLogout={handleLogout} />;
}


// ============================================================================
// LOADING SCREEN
// ============================================================================

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    </div>
  );
}

// ============================================================================
// AUTHENTICATION SCREEN (Login/Register)
// ============================================================================

function AuthScreen({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    preferred_language: 'en'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin 
        ? { email: formData.email, password: formData.password }
        : formData;
      
      const response = await api.post(endpoint, payload);
      onLogin(response.data.user, response.data.access_token);
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Mental Health Support
          </h1>
          <p className="text-gray-600">
            AI-powered multilingual mental health chatbot
          </p>
        </div>
        
        {/* Auth Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 rounded-md transition-colors ${
                isLogin ? 'bg-white shadow-sm' : 'text-gray-600'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 rounded-md transition-colors ${
                !isLogin ? 'bg-white shadow-sm' : 'text-gray-600'
              }`}
            >
              Register
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <input
                type="text"
                placeholder="Username"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            )}
            
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            
            {!isLogin && (
              <select
                value={formData.preferred_language}
                onChange={(e) => setFormData({...formData, preferred_language: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="zh-CN">Chinese</option>
                <option value="hi">Hindi</option>
                <option value="ar">Arabic</option>
              </select>
            )}
            
            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 font-medium"
            >
              {loading ? 'Please wait...' : (isLogin ? 'Login' : 'Register')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}


// ============================================================================
// MAIN APP (After Login)
// ============================================================================

function MainApp({ user, onLogout }) {
  const [currentView, setCurrentView] = useState('chat'); // 'chat', 'history', 'analytics', 'breathing', 'journal', 'translator'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar 
        user={user}
        currentView={currentView}
        setCurrentView={setCurrentView}
        onLogout={onLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b px-4 py-3 flex items-center justify-between">
          <button onClick={() => setIsSidebarOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="font-semibold">Mental Health Support</h1>
          <div className="w-6"></div>
        </div>
        
        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          {currentView === 'chat' && <ChatView user={user} />}
          {currentView === 'history' && <HistoryView user={user} />}
          {currentView === 'analytics' && <AnalyticsView user={user} />}
          {currentView === 'breathing' && <BreathingExercise />}
          {currentView === 'translator' && <TranslatorView />}
          {currentView === 'journal' && <JournalView user={user} />}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SIDEBAR NAVIGATION
// ============================================================================

function Sidebar({ user, currentView, setCurrentView, onLogout, isOpen, setIsOpen }) {
  const menuItems = [
    { id: 'chat', icon: MessageCircle, label: 'Chat' },
    { id: 'breathing', icon: Wind, label: 'Breathing' },
    { id: 'translator', icon: Globe, label: 'Translator' },
    { id: 'journal', icon: BookOpen, label: 'Journal' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
  ];
  
  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-64 bg-white border-r border-gray-200
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-6 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">{user.username}</h2>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="lg:hidden">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          {/* Menu Items */}
          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  currentView === item.id
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
          
          {/* Logout Button */}
          <div className="p-4 border-t">
            <button
              onClick={onLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}


// ============================================================================
// CHAT VIEW (Main Chat Interface)
// ============================================================================

function ChatView({ user }) {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = user.preferred_language || 'en-US';
      
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
      };
      
      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [user.preferred_language]);
  
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser');
      return;
    }
    
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };
  
  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;
    
    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    // Add user message to chat
    setMessages(prev => [...prev, {
      role: 'user',
      content: userMessage,
      timestamp: new Date()
    }]);
    
    setIsLoading(true);
    
    try {
      const response = await api.post('/chat', {
        message: userMessage,
        language: user.preferred_language
      });
      
      // Add AI response to chat
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.data.response,
        emotion: response.data.emotion,
        sentiment: response.data.sentiment,
        suggestions: response.data.suggestions,
        crisis_detected: response.data.crisis_detected,
        timestamp: new Date()
      }]);
      
      setCurrentEmotion(response.data.emotion);
      
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };
  
  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Chat Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Mental Health Support Chat</h2>
            <p className="text-sm text-gray-500">AI-powered empathetic conversation</p>
          </div>
          {currentEmotion && (
            <div className="flex items-center space-x-2 px-4 py-2 bg-blue-50 rounded-lg">
              <Heart className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-900 capitalize">{currentEmotion}</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Welcome to Mental Health Support</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              I'm here to listen and support you. Feel free to share what's on your mind. 
              Your conversations are private and secure.
            </p>
          </div>
        )}
        
        {messages.map((message, index) => (
          <MessageBubble key={index} message={message} />
        ))}
        
        {isLoading && (
          <div className="flex items-center space-x-2 text-gray-500">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            </div>
            <span className="text-sm">AI is thinking...</span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input Area */}
      <div className="bg-white border-t px-6 py-4">
        <div className="flex items-end space-x-3">
          <textarea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={isListening ? "Listening..." : "Type or speak your message..."}
            rows="2"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
          <button
            onClick={toggleListening}
            className={`px-4 py-3 rounded-lg transition-colors ${
              isListening 
                ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <button
            onClick={sendMessage}
            disabled={!inputMessage.trim() || isLoading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Message Bubble Component
function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-2xl ${isUser ? 'order-2' : 'order-1'}`}>
        <div className={`px-4 py-3 rounded-2xl ${
          isUser 
            ? 'bg-blue-600 text-white' 
            : 'bg-white border border-gray-200 text-gray-900'
        }`}>
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        
        {/* Show suggestions for AI messages */}
        {!isUser && message.suggestions && message.suggestions.length > 0 && (
          <div className="mt-2 space-y-1">
            <p className="text-xs text-gray-500 px-2">Suggestions:</p>
            {message.suggestions.map((suggestion, idx) => (
              <div key={idx} className="text-sm text-gray-600 px-2 py-1 bg-gray-50 rounded">
                • {suggestion}
              </div>
            ))}
          </div>
        )}
        
        {/* Crisis alert */}
        {message.crisis_detected && (
          <div className="mt-2 flex items-center space-x-2 text-red-600 text-sm px-2">
            <AlertCircle className="w-4 h-4" />
            <span>Crisis support information provided</span>
          </div>
        )}
      </div>
    </div>
  );
}


// ============================================================================
// HISTORY VIEW (Conversation History)
// ============================================================================

function HistoryView({ user }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadConversations();
  }, []);
  
  const loadConversations = async () => {
    try {
      const response = await api.get('/conversations');
      setConversations(response.data);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>;
  }
  
  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Conversation History</h2>
        
        {conversations.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No conversations yet. Start chatting to see your history here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {conversations.map((conv) => (
              <div key={conv._id} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      conv.emotion === 'happy' ? 'bg-green-500' :
                      conv.emotion === 'sad' ? 'bg-blue-500' :
                      conv.emotion === 'anxious' ? 'bg-yellow-500' :
                      conv.emotion === 'angry' ? 'bg-red-500' :
                      'bg-gray-500'
                    }`}></div>
                    <span className="text-sm font-medium text-gray-900 capitalize">{conv.emotion}</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(conv.timestamp).toLocaleDateString()}
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">You:</p>
                    <p className="text-gray-900">{conv.user_message}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">AI:</p>
                    <p className="text-gray-700">{conv.ai_response.substring(0, 150)}...</p>
                  </div>
                </div>
                
                {conv.crisis_detected && (
                  <div className="mt-3 flex items-center space-x-2 text-red-600 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    <span>Crisis support was provided</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// ANALYTICS VIEW (Mental Health Analytics)
// ============================================================================

function AnalyticsView({ user }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadAnalytics();
  }, []);
  
  const loadAnalytics = async () => {
    try {
      const response = await api.get('/analytics');
      setAnalytics(response.data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>;
  }
  
  if (!analytics) {
    return <div className="flex items-center justify-center h-full">
      <p className="text-gray-500">Failed to load analytics</p>
    </div>;
  }
  
  const emotionColors = {
    happy: 'bg-green-500',
    sad: 'bg-blue-500',
    anxious: 'bg-yellow-500',
    angry: 'bg-red-500',
    neutral: 'bg-gray-500'
  };
  
  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Mental Health Analytics</h2>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Conversations</p>
                <p className="text-3xl font-bold text-gray-900">{analytics.total_conversations}</p>
              </div>
              <MessageCircle className="w-12 h-12 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Most Common Emotion</p>
                <p className="text-3xl font-bold text-gray-900 capitalize">{analytics.most_common_emotion}</p>
              </div>
              <Heart className="w-12 h-12 text-pink-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Crisis Alerts</p>
                <p className="text-3xl font-bold text-gray-900">{analytics.crisis_alerts}</p>
              </div>
              <AlertCircle className="w-12 h-12 text-red-500" />
            </div>
          </div>
        </div>
        
        {/* Emotion Distribution */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Emotion Distribution</h3>
          <div className="space-y-3">
            {Object.entries(analytics.emotion_distribution).map(([emotion, count]) => {
              const total = Object.values(analytics.emotion_distribution).reduce((a, b) => a + b, 0);
              const percentage = ((count / total) * 100).toFixed(1);
              
              return (
                <div key={emotion}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700 capitalize">{emotion}</span>
                    <span className="text-sm text-gray-500">{count} ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${emotionColors[emotion] || 'bg-gray-500'}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Recent Emotions Trend */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Emotions Trend</h3>
          <div className="flex items-center space-x-2">
            {analytics.recent_emotions.reverse().map((emotion, idx) => (
              <div 
                key={idx}
                className={`w-12 h-12 rounded-full ${emotionColors[emotion] || 'bg-gray-500'} flex items-center justify-center text-white text-xs font-medium`}
                title={emotion}
              >
                {idx + 1}
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Showing your last {analytics.recent_emotions.length} emotional states
          </p>
        </div>
      </div>
    </div>
  );
}


// ============================================================================
// BREATHING EXERCISE (New Feature)
// ============================================================================

function BreathingExercise() {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState('inhale'); // 'inhale', 'hold', 'exhale'
  const [count, setCount] = useState(4);
  const [cycles, setCycles] = useState(0);
  
  useEffect(() => {
    if (!isActive) return;
    
    const timer = setInterval(() => {
      setCount(prev => {
        if (prev > 1) return prev - 1;
        
        // Move to next phase
        if (phase === 'inhale') {
          setPhase('hold');
          return 4;
        } else if (phase === 'hold') {
          setPhase('exhale');
          return 4;
        } else {
          setPhase('inhale');
          setCycles(c => c + 1);
          return 4;
        }
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [isActive, phase]);
  
  const startExercise = () => {
    setIsActive(true);
    setPhase('inhale');
    setCount(4);
    setCycles(0);
  };
  
  const stopExercise = () => {
    setIsActive(false);
    setPhase('inhale');
    setCount(4);
  };
  
  const phaseColors = {
    inhale: 'from-blue-400 to-blue-600',
    hold: 'from-purple-400 to-purple-600',
    exhale: 'from-green-400 to-green-600'
  };
  
  const phaseText = {
    inhale: 'Breathe In',
    hold: 'Hold',
    exhale: 'Breathe Out'
  };
  
  return (
    <div className="h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <Wind className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Breathing Exercise</h2>
          <p className="text-gray-600">4-4-4 breathing technique to reduce anxiety and stress</p>
        </div>
        
        <div className={`bg-gradient-to-br ${phaseColors[phase]} rounded-3xl p-12 mb-8 transition-all duration-1000 transform ${isActive ? 'scale-105' : 'scale-100'}`}>
          <div className="text-center text-white">
            <div className="text-6xl font-bold mb-4">{count}</div>
            <div className="text-3xl font-semibold mb-2">{phaseText[phase]}</div>
            {isActive && <div className="text-lg opacity-90">Cycle {cycles + 1}</div>}
          </div>
        </div>
        
        <div className="text-center space-y-4">
          {!isActive ? (
            <button
              onClick={startExercise}
              className="px-8 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-lg font-semibold"
            >
              Start Breathing Exercise
            </button>
          ) : (
            <button
              onClick={stopExercise}
              className="px-8 py-4 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors text-lg font-semibold"
            >
              Stop Exercise
            </button>
          )}
          
          <div className="bg-white rounded-lg p-6 text-left">
            <h3 className="font-semibold text-gray-900 mb-3">How it works:</h3>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">•</span>
                <span><strong>Inhale</strong> slowly through your nose for 4 seconds</span>
              </li>
              <li className="flex items-start">
                <span className="text-purple-600 mr-2">•</span>
                <span><strong>Hold</strong> your breath for 4 seconds</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">•</span>
                <span><strong>Exhale</strong> slowly through your mouth for 4 seconds</span>
              </li>
              <li className="flex items-start">
                <span className="text-gray-600 mr-2">•</span>
                <span>Repeat for 5-10 cycles or until you feel calmer</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// JOURNAL VIEW (New Feature)
// ============================================================================

function JournalView({ user }) {
  const [entries, setEntries] = useState([]);
  const [newEntry, setNewEntry] = useState('');
  const [showPrompts, setShowPrompts] = useState(true);
  
  const journalPrompts = [
    "What am I grateful for today?",
    "What's one thing that made me smile?",
    "What challenge did I overcome?",
    "How am I feeling right now?",
    "What do I need to let go of?",
    "What's one positive thing about myself?",
    "What would make tomorrow better?",
    "Who or what inspired me today?"
  ];
  
  const saveEntry = () => {
    if (!newEntry.trim()) return;
    
    const entry = {
      id: Date.now(),
      content: newEntry,
      date: new Date().toISOString(),
      mood: 'neutral'
    };
    
    setEntries([entry, ...entries]);
    setNewEntry('');
    
    // Save to localStorage
    const saved = JSON.parse(localStorage.getItem('journal_entries') || '[]');
    localStorage.setItem('journal_entries', JSON.stringify([entry, ...saved]));
  };
  
  useEffect(() => {
    // Load from localStorage
    const saved = JSON.parse(localStorage.getItem('journal_entries') || '[]');
    setEntries(saved);
  }, []);
  
  return (
    <div className="h-full overflow-y-auto p-6 bg-gradient-to-br from-amber-50 to-orange-50">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 flex items-center">
                <BookOpen className="w-8 h-8 mr-3 text-amber-600" />
                Daily Journal
              </h2>
              <p className="text-gray-600 mt-1">Express your thoughts and feelings</p>
            </div>
            <button
              onClick={() => setShowPrompts(!showPrompts)}
              className="px-4 py-2 bg-amber-100 text-amber-800 rounded-lg hover:bg-amber-200 transition-colors text-sm"
            >
              {showPrompts ? 'Hide' : 'Show'} Prompts
            </button>
          </div>
          
          {showPrompts && (
            <div className="bg-white rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Journal Prompts:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {journalPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => setNewEntry(prompt + '\n\n')}
                    className="text-left px-4 py-2 bg-amber-50 hover:bg-amber-100 rounded-lg text-sm text-gray-700 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <textarea
              value={newEntry}
              onChange={(e) => setNewEntry(e.target.value)}
              placeholder="Start writing your thoughts..."
              rows="6"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-none"
            />
            <div className="mt-4 flex justify-between items-center">
              <span className="text-sm text-gray-500">{newEntry.length} characters</span>
              <button
                onClick={saveEntry}
                disabled={!newEntry.trim()}
                className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Entry
              </button>
            </div>
          </div>
        </div>
        
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-gray-900">Previous Entries</h3>
          {entries.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No journal entries yet. Start writing!</p>
            </div>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-white rounded-lg p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-500">
                    {new Date(entry.date).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </span>
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{entry.content}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}


// ============================================================================
// TRANSLATOR VIEW (New Feature)
// ============================================================================

function TranslatorView() {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');
  const [isTranslating, setIsTranslating] = useState(false);
  
  const languages = {
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'zh-CN': 'Chinese',
    'hi': 'Hindi',
    'ar': 'Arabic',
    'pt': 'Portuguese',
    'ru': 'Russian',
    'ja': 'Japanese',
    'ko': 'Korean',
    'it': 'Italian',
    'nl': 'Dutch',
    'tr': 'Turkish',
    'pl': 'Polish',
    'vi': 'Vietnamese'
  };
  
  const translate = async () => {
    if (!inputText.trim()) return;
    
    setIsTranslating(true);
    
    try {
      // Use Google Translate API via backend
      const response = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(inputText)}`);
      const data = await response.json();
      
      // Extract translated text
      const translated = data[0].map(item => item[0]).join('');
      setOutputText(translated);
    } catch (error) {
      console.error('Translation error:', error);
      setOutputText('Translation failed. Please try again.');
    } finally {
      setIsTranslating(false);
    }
  };
  
  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(outputText);
    setOutputText(inputText);
  };
  
  return (
    <div className="h-full overflow-y-auto p-6 bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Globe className="w-8 h-8 mr-3 text-purple-600" />
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Language Translator</h2>
              <p className="text-gray-600 mt-1">Translate text between 16+ languages</p>
            </div>
          </div>
        </div>
        
        {/* Language Selection */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From</label>
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {Object.entries(languages).map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
            </div>
            
            <div className="flex justify-center">
              <button
                onClick={swapLanguages}
                className="p-3 bg-purple-100 hover:bg-purple-200 rounded-full transition-colors"
                title="Swap languages"
              >
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </button>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To</label>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {Object.entries(languages).map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        
        {/* Translation Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Input */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3">Original Text</h3>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter text to translate..."
              rows="10"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            />
            <div className="mt-4 flex justify-between items-center">
              <span className="text-sm text-gray-500">{inputText.length} characters</span>
              <button
                onClick={translate}
                disabled={!inputText.trim() || isTranslating}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {isTranslating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Translating...</span>
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4" />
                    <span>Translate</span>
                  </>
                )}
              </button>
            </div>
          </div>
          
          {/* Output */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3">Translated Text</h3>
            <div className="w-full h-[240px] px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 overflow-y-auto">
              {outputText ? (
                <p className="text-gray-900 whitespace-pre-wrap">{outputText}</p>
              ) : (
                <p className="text-gray-400 italic">Translation will appear here...</p>
              )}
            </div>
            <div className="mt-4 flex justify-end">
              {outputText && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(outputText);
                    alert('Copied to clipboard!');
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span>Copy</span>
                </button>
              )}
            </div>
          </div>
        </div>
        
        {/* Quick Phrases */}
        <div className="mt-8 bg-white rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Quick Mental Health Phrases</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              "I'm feeling anxious",
              "I need help",
              "Can we talk?",
              "I'm feeling better today",
              "Thank you for listening",
              "I'm having a hard time"
            ].map((phrase, idx) => (
              <button
                key={idx}
                onClick={() => setInputText(phrase)}
                className="text-left px-4 py-3 bg-purple-50 hover:bg-purple-100 rounded-lg text-sm text-gray-700 transition-colors"
              >
                {phrase}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
