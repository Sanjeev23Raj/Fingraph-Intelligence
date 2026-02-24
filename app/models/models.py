from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"))
    receiver_id = Column(Integer, ForeignKey("users.id"))
    amount = Column(Float)
    currency = Column(String, default="USD")
    sender_ip = Column(String)
    device_id = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Risk Metadata
    risk_score = Column(Float, default=0.0)
    rule_score = Column(Float, default=0.0)
    ml_score = Column(Float, default=0.0)
    graph_score = Column(Float, default=0.0)
    status = Column(String, default="PENDING") # PENDING, APPROVED, FLAGGED
    
    sender = relationship("User", foreign_keys=[sender_id])
    receiver = relationship("User", foreign_keys=[receiver_id])

class RiskAlert(Base):
    __tablename__ = "risk_alerts"
    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(Integer, ForeignKey("transactions.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    risk_level = Column(String) # LOW, MEDIUM, HIGH
    reason = Column(String)
    detected_at = Column(DateTime, default=datetime.utcnow)
