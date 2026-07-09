

import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
import uuid
import os
from typing import List, Dict, Any, Optional, Tuple
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class VectorDatabase:
    
    def __init__(self, 
                 persist_directory: str = "./chroma_db",
                 collection_name: str = "mental_health_knowledge",
                 embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"):
        print("🗄️ Initializing Vector Database...")
        
        self.persist_directory = persist_directory
        self.collection_name = collection_name
        self.embedding_model_name = embedding_model
        
        self._initialize_embedding_model()
        
        self._initialize_chromadb()
        
        print("✅ Vector Database ready!")
    
    def _initialize_embedding_model(self):
        """Initialize the sentence transformer model"""
        try:
            print(f"   Loading embedding model: {self.embedding_model_name}")
            self.embedding_model = SentenceTransformer(self.embedding_model_name)
            print("   ✅ Embedding model loaded successfully")
        except Exception as e:
            logger.error(f"Failed to load embedding model: {e}")
            raise
    
    def _initialize_chromadb(self):
        """Initialize ChromaDB client and collection"""
        try:
            print(f"   Initializing ChromaDB at: {self.persist_directory}")
            
            # Create persistent ChromaDB client
            self.client = chromadb.PersistentClient(
                path=self.persist_directory,
                settings=Settings(
                    anonymized_telemetry=False,
                    allow_reset=True
                )
            )
            
            # Get or create collection
            self.collection = self.client.get_or_create_collection(
                name=self.collection_name,
                metadata={"hnsw:space": "cosine"}  # Use cosine similarity
            )
            
            print(f"   ✅ ChromaDB collection '{self.collection_name}' ready")
            print(f"   📊 Current collection size: {self.collection.count()} documents")
            
        except Exception as e:
            logger.error(f"Failed to initialize ChromaDB: {e}")
            raise
    
    def _generate_embeddings(self, texts: List[str]) -> List[List[float]]:
        """
        Generate embeddings for a list of texts
        
        Args:
            texts: List of text strings
            
        Returns:
            List of embedding vectors
        """
        try:
            embeddings = self.embedding_model.encode(texts, convert_to_tensor=False)
            return embeddings.tolist()
        except Exception as e:
            logger.error(f"Failed to generate embeddings: {e}")
            raise
    
    def add_documents(self, 
                     texts: List[str], 
                     metadatas: Optional[List[Dict[str, Any]]] = None,
                     ids: Optional[List[str]] = None) -> List[str]:
        """
        Add documents to the vector database
        
        Args:
            texts: List of text documents to add
            metadatas: Optional list of metadata dictionaries for each document
            ids: Optional list of document IDs (auto-generated if not provided)
            
        Returns:
            List of document IDs that were added
        """
        try:
            # Generate IDs if not provided
            if ids is None:
                ids = [str(uuid.uuid4()) for _ in texts]
            
            # Generate default metadata if not provided
            if metadatas is None:
                metadatas = [{"source": "manual", "type": "knowledge"} for _ in texts]
            
            # Generate embeddings
            print(f"   🔄 Generating embeddings for {len(texts)} documents...")
            embeddings = self._generate_embeddings(texts)
            
            # Add to collection
            self.collection.add(
                embeddings=embeddings,
                documents=texts,
                metadatas=metadatas,
                ids=ids
            )
            
            print(f"   ✅ Added {len(texts)} documents to vector database")
            return ids
            
        except Exception as e:
            logger.error(f"Failed to add documents: {e}")
            raise
    
    def retrieve_similar(self, 
                        query: str, 
                        top_k: int = 5,
                        where: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Retrieve similar documents based on semantic similarity
        
        Args:
            query: Query text to search for
            top_k: Number of similar documents to retrieve
            where: Optional metadata filter
            
        Returns:
            List of dictionaries containing:
            - id: Document ID
            - document: Document text
            - metadata: Document metadata
            - distance: Similarity distance (lower = more similar)
        """
        try:
            # Generate query embedding
            query_embedding = self._generate_embeddings([query])[0]
            
            # Search for similar documents
            results = self.collection.query(
                query_embeddings=[query_embedding],
                n_results=top_k,
                where=where,
                include=["documents", "metadatas", "distances"]
            )
            
            # Format results
            formatted_results = []
            if results['documents'] and len(results['documents']) > 0:
                for i in range(len(results['documents'][0])):
                    formatted_results.append({
                        'id': results['ids'][0][i],
                        'document': results['documents'][0][i],
                        'metadata': results['metadatas'][0][i] if results['metadatas'][0] else {},
                        'distance': results['distances'][0][i] if results['distances'][0] else 0.0
                    })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to retrieve similar documents: {e}")
            return []
    
    def get_collection_stats(self) -> Dict[str, Any]:
        """
        Get statistics about the collection
        
        Returns:
            Dictionary with collection statistics
        """
        try:
            count = self.collection.count()
            return {
                "collection_name": self.collection_name,
                "document_count": count,
                "embedding_model": self.embedding_model_name,
                "persist_directory": self.persist_directory
            }
        except Exception as e:
            logger.error(f"Failed to get collection stats: {e}")
            return {}
    
    def delete_documents(self, ids: List[str]) -> bool:
        """
        Delete documents by IDs
        
        Args:
            ids: List of document IDs to delete
            
        Returns:
            True if successful, False otherwise
        """
        try:
            self.collection.delete(ids=ids)
            print(f"   ✅ Deleted {len(ids)} documents from vector database")
            return True
        except Exception as e:
            logger.error(f"Failed to delete documents: {e}")
            return False
    
    def reset_collection(self) -> bool:
        """
        Reset (clear) the entire collection
        
        Returns:
            True if successful, False otherwise
        """
        try:
            # Delete the collection and recreate it
            self.client.delete_collection(self.collection_name)
            self.collection = self.client.get_or_create_collection(
                name=self.collection_name,
                metadata={"hnsw:space": "cosine"}
            )
            print(f"   ✅ Reset collection '{self.collection_name}'")
            return True
        except Exception as e:
            logger.error(f"Failed to reset collection: {e}")
            return False
    
    def search_by_metadata(self, 
                          where: Dict[str, Any], 
                          limit: int = 10) -> List[Dict[str, Any]]:
        """
        Search documents by metadata filters
        
        Args:
            where: Metadata filter dictionary
            limit: Maximum number of results
            
        Returns:
            List of matching documents
        """
        try:
            results = self.collection.get(
                where=where,
                limit=limit,
                include=["documents", "metadatas"]
            )
            
            formatted_results = []
            if results['documents']:
                for i in range(len(results['documents'])):
                    formatted_results.append({
                        'id': results['ids'][i],
                        'document': results['documents'][i],
                        'metadata': results['metadatas'][i] if results['metadatas'] else {}
                    })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to search by metadata: {e}")
            return []

def initialize_mental_health_knowledge_base(vector_db: VectorDatabase) -> bool:
    """
    Initialize the vector database with mental health knowledge base
    
    Args:
        vector_db: VectorDatabase instance
        
    Returns:
        True if successful, False otherwise
    """
    try:
        # Check if knowledge base is already initialized
        stats = vector_db.get_collection_stats()
        if stats.get('document_count', 0) > 0:
            print(f"   ℹ️ Knowledge base already contains {stats['document_count']} documents")
            return True
        
        print("   🔄 Initializing mental health knowledge base...")
        
        # Mental health knowledge documents with metadata
        knowledge_data = [
            {
                "text": "Deep breathing exercises help reduce anxiety. Breathe in for 4 counts, hold for 4, exhale for 4. This activates the parasympathetic nervous system and calms your body.",
                "metadata": {"category": "anxiety", "technique": "breathing", "type": "coping_strategy"}
            },
            {
                "text": "Depression can make you feel isolated, but you're not alone. Reaching out to friends, family, or a mental health professional provides crucial support. Small steps matter.",
                "metadata": {"category": "depression", "type": "support", "focus": "connection"}
            },
            {
                "text": "During panic attacks, use the 5-4-3-2-1 grounding technique: Name 5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste. This brings you back to the present.",
                "metadata": {"category": "panic", "technique": "grounding", "type": "coping_strategy"}
            },
            {
                "text": "Physical exercise releases endorphins that naturally improve mood. Even a 15-minute walk can significantly impact how you feel. Movement is medicine for the mind.",
                "metadata": {"category": "mood", "technique": "exercise", "type": "lifestyle"}
            },
            {
                "text": "Journaling helps process emotions. Write freely for 10-15 minutes daily without judgment. This creates clarity and reduces stress by externalizing thoughts.",
                "metadata": {"category": "emotional_processing", "technique": "journaling", "type": "self_care"}
            },
            {
                "text": "Quality sleep is essential for mental health. Maintain consistent sleep schedules, avoid screens before bed, and create a relaxing bedtime routine.",
                "metadata": {"category": "sleep", "type": "lifestyle", "focus": "hygiene"}
            },
            {
                "text": "Mindfulness meditation keeps you present. Start with 5 minutes daily, focusing on breath. When your mind wanders, gently redirect attention without judgment.",
                "metadata": {"category": "mindfulness", "technique": "meditation", "type": "practice"}
            },
            {
                "text": "If you have thoughts of self-harm or suicide, reach out immediately. Call 988 (US Suicide Prevention Lifeline) or go to the nearest emergency room. Your life matters.",
                "metadata": {"category": "crisis", "type": "emergency", "priority": "high"}
            },
            {
                "text": "Cognitive Behavioral Therapy challenges negative thoughts. Ask: Is this thought fact-based? What evidence supports or contradicts it? This creates healthier thinking patterns.",
                "metadata": {"category": "cognitive", "technique": "CBT", "type": "therapy"}
            },
            {
                "text": "Practice self-compassion by treating yourself as you would a good friend. Everyone struggles sometimes. Be kind to yourself during difficult times.",
                "metadata": {"category": "self_compassion", "type": "mindset", "focus": "kindness"}
            },
            {
                "text": "Social connections are vital for mental health. Even brief interactions can boost mood. Reach out to someone you trust when feeling down.",
                "metadata": {"category": "social", "type": "connection", "focus": "support"}
            },
            {
                "text": "Seeking professional help is a sign of strength, not weakness. Therapists provide tools and support for managing mental health challenges effectively.",
                "metadata": {"category": "professional_help", "type": "therapy", "focus": "support"}
            },
            {
                "text": "Progressive muscle relaxation involves tensing and releasing muscle groups. Start with your toes and work up to your head. This reduces physical tension and anxiety.",
                "metadata": {"category": "anxiety", "technique": "relaxation", "type": "coping_strategy"}
            },
            {
                "text": "Gratitude practice can shift focus from negative to positive. Write down three things you're grateful for each day. This rewires the brain for positivity.",
                "metadata": {"category": "mood", "technique": "gratitude", "type": "practice"}
            },
            {
                "text": "Setting boundaries is crucial for mental health. It's okay to say no to requests that overwhelm you. Protecting your energy is self-care, not selfishness.",
                "metadata": {"category": "boundaries", "type": "self_care", "focus": "protection"}
            }
        ]
        
        # Extract texts and metadata
        texts = [item["text"] for item in knowledge_data]
        metadatas = [item["metadata"] for item in knowledge_data]
        
        # Add to vector database
        ids = vector_db.add_documents(texts, metadatas)
        
        print(f"   ✅ Initialized knowledge base with {len(ids)} documents")
        return True
        
    except Exception as e:
        logger.error(f"Failed to initialize knowledge base: {e}")
        return False