import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sqlalchemy.orm import Session
from ..models.models import Transaction

class MLEngine:
    def __init__(self):
        self.model = IsolationForest(contamination=0.1, random_state=42)
        self.is_trained = False

    def train_on_history(self, db: Session):
        transactions = db.query(Transaction).all()
        if len(transactions) < 10:
            return # Not enough data to train
        
        data = []
        for tx in transactions:
            data.append([tx.amount, tx.timestamp.hour, tx.timestamp.weekday()])
        
        df = pd.DataFrame(data, columns=['amount', 'hour', 'weekday'])
        self.model.fit(df)
        self.is_trained = True

    def predict_anomaly(self, transaction: Transaction) -> float:
        if not self.is_trained:
            return 0.0
        
        features = np.array([[transaction.amount, transaction.timestamp.hour, transaction.timestamp.weekday()]])
        # IsolationForest returns -1 for decoys (anomalies) and 1 for inliers
        score = self.model.decision_function(features)
        # Transform score to 0-100 range (lower decision_function means more anomalous)
        normalized_score = max(0, min(100, (1 - score[0]) * 50))
        return normalized_score
