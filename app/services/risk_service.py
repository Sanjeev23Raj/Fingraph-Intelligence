from sqlalchemy.orm import Session
from ..models.models import Transaction
from ..risk_engine.engine import RiskEngine
from ..ml_engine.detector import MLEngine
from ..graph_engine.analyzer import GraphEngine
from ..config import settings

ml_detector = MLEngine() # Singleton-ish for in-memory model

async def evaluate_transaction_risk(db: Session, transaction: Transaction):
    # 1. Rule Score
    rule_engine = RiskEngine(db)
    rule_score = rule_engine.calculate_rule_score(transaction)
    
    # 2. ML Score
    # Train if needed (simple demo logic)
    if not ml_detector.is_trained:
        ml_detector.train_on_history(db)
    ml_score = ml_detector.predict_anomaly(transaction)
    
    # 3. Graph Score
    graph_engine = GraphEngine(db)
    graph_score = graph_engine.analyze_node(transaction.sender_id)
    
    # Hybrid Final Score
    # Weightage: 60% Rule/Graph blend, 40% ML
    final_score = (0.6 * max(rule_score, graph_score)) + (0.4 * ml_score)
    
    transaction.rule_score = rule_score
    transaction.ml_score = ml_score
    transaction.graph_score = graph_score
    transaction.risk_score = final_score
    
    if final_score > 70:
        transaction.status = "FLAGGED"
    elif final_score > 30:
        transaction.status = "REVIEW"
    else:
        transaction.status = "APPROVED"
        
    db.commit()
    return transaction
