import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    PROJECT_NAME: str = "Money Mule Detection Platform"
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./fraud_detection.db")
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-secret-key-here")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7 # 1 week
    
    # ML & Risk Engine
    RULE_WEIGHT: float = 0.6
    ML_WEIGHT: float = 0.4
    
    # Graph Engine
    CENTRALITY_THRESHOLD: float = 0.3
    
    class Config:
        case_sensitive = True

settings = Settings()
