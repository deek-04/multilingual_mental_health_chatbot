

import os
from typing import Dict, Any

class AIConfig:
    
    ENGINES = {
        'simple': 'ai_engine',
        'llm': 'ai_engine',
    }
    
    LLM_MODELS = {
        'openai': 'openai',
        'local': 'local',
    }
    
    @classmethod
    def get_config(cls) -> Dict[str, Any]:
        config = {
            'engine': 'simple',
            'use_llm': False,
            'llm_model': 'google/flan-t5-base',
            'use_vector_db': True,
            'max_length': 150,
            'temperature': 0.7,
            'top_p': 0.9,
        }
        
        engine_type = os.getenv('AI_ENGINE', 'simple').lower()
        if engine_type in cls.ENGINES:
            config['engine'] = engine_type
        
        if engine_type == 'llm':
            config['use_llm'] = os.getenv('USE_LLM', 'true').lower() == 'true'
            config['use_vector_db'] = os.getenv('USE_VECTOR_DB', 'true').lower() == 'true'
            
            model_key = os.getenv('LLM_MODEL', 'local').lower()
            if model_key in cls.LLM_MODELS:
                config['llm_model'] = cls.LLM_MODELS[model_key]
            else:
                config['llm_model'] = os.getenv('LLM_MODEL', 'local')
            
            config['max_length'] = int(os.getenv('LLM_MAX_LENGTH', '150'))
            config['temperature'] = float(os.getenv('LLM_TEMPERATURE', '0.7'))
            config['top_p'] = float(os.getenv('LLM_TOP_P', '0.9'))
        
        return config
    
    @classmethod
    def get_engine_module(cls, engine_type: str = None) -> str:
        if engine_type is None:
            engine_type = cls.get_config()['engine']
        
        return cls.ENGINES.get(engine_type, cls.ENGINES['simple'])
    
    @classmethod
    def print_config(cls):
        config = cls.get_config()
        print("🔧 AI Engine Configuration:")
        print(f"   Engine: {config['engine']}")
        if config['engine'] == 'llm':
            print(f"   Use LLM: {config['use_llm']}")
            print(f"   LLM Model: {config['llm_model']}")
            print(f"   Use Vector DB: {config['use_vector_db']}")
            print(f"   Max Length: {config['max_length']}")
            print(f"   Temperature: {config['temperature']}")
            print(f"   Top P: {config['top_p']}")