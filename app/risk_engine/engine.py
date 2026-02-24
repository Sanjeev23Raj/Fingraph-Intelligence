from sqlalchemy.orm import Session
from ..models.models import Transaction, User
from datetime import datetime, timedelta

class RiskEngine:
    def __init__(self, db: Session):
        self.db = db

    def calculate_rule_score(self, transaction: Transaction) -> float:
        score = 0
        
        # Rule 1: > 5 transactions in 1 hour (+20)
        hour_ago = datetime.utcnow() - timedelta(hours=1)
        recent_tx_count = self.db.query(Transaction).filter(
            Transaction.sender_id == transaction.sender_id,
            Transaction.timestamp >= hour_ago
        ).count()
        if recent_tx_count > 5:
            score += 20
            
        # Rule 2: Same IP used by multiple accounts (+40)
        distinct_users = self.db.query(Transaction.sender_id).filter(
            Transaction.sender_ip == transaction.sender_ip
        ).distinct().count()
        if distinct_users > 1:
            score += 40
            
        # Rule 3: High incoming-outgoing imbalance (+25)
        # Checking if sender just received a large sum and is now clearing it
        total_received = self.db.query(Transaction).filter(
            Transaction.receiver_id == transaction.sender_id
        ).count()
        if total_received > 0 and transaction.amount > 1000:
             score += 25

        # Rule 4: Large transaction spike (+30)
        avg_amount = self.db.query(Transaction).filter(
            Transaction.sender_id == transaction.sender_id
        ).all()
        if avg_amount:
            avg = sum([t.amount for t in avg_amount]) / len(avg_amount)
            if transaction.amount > avg * 3:
                score += 30

        return min(score, 100)
