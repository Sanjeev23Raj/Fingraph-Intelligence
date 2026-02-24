from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    is_admin: bool
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TransactionCreate(BaseModel):
    receiver_id: int
    amount: float
    currency: Optional[str] = "USD"
    sender_ip: Optional[str] = "127.0.0.1"
    device_id: Optional[str] = "web-client"

class TransactionResponse(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    amount: float
    timestamp: datetime
    risk_score: float
    status: str
    class Config:
        from_attributes = True

class AnalyticsSummary(BaseModel):
    total_transactions: int
    flagged_count: int
    average_risk: float
    risk_distribution: dict
