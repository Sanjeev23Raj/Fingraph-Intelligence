import networkx as nx
from sqlalchemy.orm import Session
from ..models.models import Transaction

class GraphEngine:
    def __init__(self, db: Session):
        self.db = db
        self.graph = nx.DiGraph()

    def build_graph(self):
        transactions = self.db.query(Transaction).all()
        for tx in transactions:
            self.graph.add_edge(tx.sender_id, tx.receiver_id, amount=tx.amount, id=tx.id)

    def analyze_node(self, user_id: int) -> float:
        self.build_graph()
        if user_id not in self.graph:
            return 0.0
        
        score = 0
        
        # 1. Degree Centrality (Mules act as hubs)
        centrality = nx.degree_centrality(self.graph)
        node_centrality = centrality.get(user_id, 0)
        if node_centrality > 0.5:
            score += 40
            
        # 2. Circular Loops (Circular money flow)
        try:
            cycles = list(nx.simple_cycles(self.graph))
            for cycle in cycles:
                if user_id in cycle:
                    score += 60 # High risk for circularity
                    break
        except:
            pass

        return min(score, 100)

    def get_graph_data(self):
        self.build_graph()
        nodes = []
        # Distinct user IDs from edges
        user_ids = set()
        for u, v in self.graph.edges():
            user_ids.add(u)
            user_ids.add(v)
            
        nodes = [{"id": uid, "label": f"User {uid}"} for uid in user_ids]
        links = [{"source": u, "target": v, "amount": self.graph[u][v]['amount']} for u, v in self.graph.edges()]
        
        return {"nodes": nodes, "links": links}
