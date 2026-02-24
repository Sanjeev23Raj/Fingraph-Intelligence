# MONEY MULE DETECTION & FRAUD ANALYTICS PLATFORM

A production-style banking fraud detection system that identifies suspicious "mule" accounts using a hybrid approach combining Rule-Based Scoring, ML Anomaly Detection, and Graph Relationship Analysis.

## 🚀 Key Features

- **Hybrid Risk Scoring**: Combines deterministic rules, probabilistic ML, and structural graph centrality metrics.
- **ML Anomaly Detection**: Uses Scikit-learn's `Isolation Forest` to detect unusual transaction patterns in multidimensional space (amount, time, frequency).
- **Graph Engine**: Utilizes `NetworkX` to detect circular flows (money laundering loops) and high-degree nodes (mule hubs).
- **Interactive Dashboard**: Modern dark-themed UI built with `React`, `Recharts`, and `D3.js`.
- **Production Security**: JWT Auth, password hashing, and input validation.

## 🛠 Tech Stack

- **Backend**: FastAPI (Python), SQLAlchemy, Pydantic, NetworkX, Scikit-learn.
- **Frontend**: React (Vite), D3.js, Recharts, Tailwind CSS.
- **Database**: SQLite (default for demo, PostgreSQL compatible).

## 🚦 Getting Started

### 1. Backend Setup
```bash
# Install dependencies
pip install -r requirements.txt

# Run synthetic data generator (Seeding)
python seed_data.py

# Start the server
uvicorn app.main:app --reload
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 🧠 Detection Logic (Hybrid Engine)
The final risk score ($S_{final}$) is calculated as:
$$S_{final} = 0.6 \times \max(S_{rule}, S_{graph}) + 0.4 \times S_{ml}$$

- **Rule Engine**: Checks for IP reuse, frequency spikes, and sudden large transfers.
- **ML Engine**: Learns user behavior patterns and flags deviations.
- **Graph Engine**: Detects the structural footprint of a money mule (high central node or circular path).

## 🛡 Security Decisions
- **Bcrypt Hashing**: Passwords are never stored in plaintext.
- **JWT tokens**: Secure session management with expiration.
- **Input Validation**: Strict typing with Pydantic to prevent injection and malformed data.
