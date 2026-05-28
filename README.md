<p align="center">
  <h1 align="center">♟️ Sensei AlphaZero</h1>
  <p align="center">
    A full-stack chess engine powered by a custom AlphaZero-style deep neural network, Monte Carlo Tree Search, and real-time Django WebSockets.
  </p>
</p>

<p align="center">
  <img src="docs/screenshot.png" alt="Sensei AlphaZero UI" width="720" />
</p>

---

## ✨ Features

| Category | Details |
|---|---|
| **AI Engine** | Custom ResNet (6 residual blocks, 128 filters) with dual policy + value heads |
| **Search** | AlphaZero-style MCTS with Dirichlet noise exploration and PUCT selection |
| **Self-Play Training** | Fully automated self-play → training loop (AlphaZero pipeline) |
| **Difficulty Levels** | Easy (10 sims), Medium (50 sims), Hard (200 sims) |
| **Time Controls** | Bullet (1 min), Blitz (5 min), Rapid (10 min) |
| **Real-Time Play** | Async bot move generation via Celery + WebSocket push updates |
| **Opening Study** | Browse ECO-classified openings with interactive board and Lichess Explorer |
| **Endgame Study** | Curated endgame positions with step-by-step solutions from tablebases |
| **Modern UI** | Dark glassmorphism theme, animated showcase board, responsive design |

---

## 🏗️ Tech Stack

### Backend
- **Python 3.10+** — Core AI & API
- **PyTorch** — Neural network (ResNet with policy + value heads)
- **Django 6 + Django REST Framework** — REST API
- **Django Channels + Daphne** — WebSocket support
- **Celery + Redis** — Async task queue for bot move generation
- **PostgreSQL** — Game persistence

### Frontend
- **React 19** (TypeScript) — UI framework
- **Vite** — Dev server & bundler
- **react-chessboard** + **chess.js** — Board rendering & move logic
- **Lucide React** — Icons
- **React Router v7** — Client-side routing
- **Axios** — HTTP client

### Infrastructure
- **Docker Compose** — PostgreSQL + Redis containers
- **python-chess** — Board representation, FEN, legal move generation

---

## 📐 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React + Vite)                  │
│  Home • GameView • Study (Openings / Endgames)                  │
│  ┌──────────────────────┐  ┌──────────────────────────────────┐ │
│  │  REST API (axios)    │  │  WebSocket (game updates)        │ │
│  └──────────┬───────────┘  └──────────────┬───────────────────┘ │
└─────────────┼─────────────────────────────┼─────────────────────┘
              │                             │
┌─────────────▼─────────────────────────────▼─────────────────────┐
│                   Backend (Django + Channels)                    │
│  ┌────────────┐  ┌──────────────┐  ┌──────────────────────────┐ │
│  │  REST API  │  │  WebSocket   │  │  Celery Task Worker      │ │
│  │  (DRF)     │  │  Consumer    │  │  generate_bot_move()     │ │
│  └────────────┘  └──────────────┘  └────────────┬─────────────┘ │
└─────────────────────────────────────────────────┼───────────────┘
                                                  │
┌─────────────────────────────────────────────────▼───────────────┐
│                     AI Engine (PyTorch)                          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────────┐  │
│  │  ResNet      │  │    MCTS      │  │  AlphaZero            │  │
│  │  (model)     │──│  (search)    │  │  (self-play + train)  │  │
│  └──────────────┘  └──────────────┘  └───────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
              │                    │
    ┌─────────▼────────┐  ┌───────▼────────┐
    │   PostgreSQL     │  │     Redis      │
    │   (game state)   │  │  (Celery +     │
    │                  │  │   Channels)    │
    └──────────────────┘  └────────────────┘
```

---

## 🚀 How to Run Locally

### Prerequisites

- Python 3.10+
- Node.js 18+ & npm
- Docker & Docker Compose (for PostgreSQL + Redis)
- (Optional) NVIDIA GPU with CUDA for faster AI inference

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/sensei_chessbot.git
cd sensei_chessbot
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
# Edit .env and fill in your own DJANGO_SECRET_KEY and POSTGRES_PASSWORD
```

### 3. Start Infrastructure (PostgreSQL + Redis)

```bash
docker-compose up -d
```

### 4. Set Up the Python Backend

```bash
# Create and activate virtual environment
python -m venv myenv
# Windows:
myenv\Scripts\activate
# macOS/Linux:
# source myenv/bin/activate

# Install dependencies
pip install -r requirements.txt
pip install django djangorestframework django-cors-headers channels channels-redis daphne celery psycopg2-binary requests

# Run migrations
cd backend
python manage.py migrate

# Start the Django dev server (with Daphne for WebSocket support)
daphne -b 0.0.0.0 -p 8000 backend.asgi:application
```

### 5. Start the Celery Worker (new terminal)

```bash
cd backend
celery -A backend worker -l info
```

### 6. Set Up the Frontend

```bash
cd frontend
npm install
npm run dev
```

### 7. Open the App

Navigate to **http://localhost:5173** in your browser.

---

## 🧠 Training the AI Model

The training pipeline follows the AlphaZero approach: **self-play → collect data → train network → repeat**.

### Quick Start

```python
import torch
from resnet_model import ResNet
from sensei import AlphaZero

# Initialize model
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
model = ResNet().to(device)
optimizer = torch.optim.Adam(model.parameters(), lr=0.001, weight_decay=1e-4)

# Create trainer
trainer = AlphaZero(model, optimizer)

# Training loop
num_iterations = 50  # Number of training iterations
for iteration in range(num_iterations):
    print(f"\n=== Iteration {iteration + 1}/{num_iterations} ===")

    # 1. Generate self-play games
    training_data = trainer.self_play(num_games=5, mcts_simulations=100)
    print(f"  Generated {len(training_data)} training samples")

    # 2. Train on the collected data
    avg_loss = trainer.train(training_data, batch_size=64, epochs=4)
    print(f"  Average loss: {avg_loss:.4f}")

    # 3. Save checkpoint periodically
    if (iteration + 1) % 10 == 0:
        torch.save(model.state_dict(), f"model_iter_{iteration + 1}.pt")
        print(f"  Saved checkpoint: model_iter_{iteration + 1}.pt")

# Save final weights for the backend to use
torch.save(model.state_dict(), "sensei_weights.pt")
print("Training complete! Saved sensei_weights.pt")
```

### Training Parameters

| Parameter | Default | Description |
|---|---|---|
| `num_games` | 5 | Self-play games per iteration |
| `mcts_simulations` | 100 | MCTS iterations per move |
| `batch_size` | 64 | Training batch size |
| `epochs` | 4 | Training epochs per iteration |
| `lr` | 0.001 | Learning rate |
| `temperature` | 1.0 → 0.1 | Exploration (first 30 moves) → exploitation |
| `c_puct` | 2.0 | PUCT exploration constant |
| `dirichlet_alpha` | 0.3 | Root noise for exploration |

### Using Trained Weights

Place your trained `.pt` file at the project root as `sensei_weights.pt`. The Celery worker automatically loads it on startup. If no weights file is found, the bot runs with random (untrained) weights.

---

## 📁 Project Structure

```
sensei_chessbot/
├── backend/                    # Django project
│   ├── backend/                # Django settings, URLs, ASGI/WSGI
│   │   ├── settings.py         # Env-based configuration
│   │   ├── celery.py           # Celery app config
│   │   ├── asgi.py             # ASGI entrypoint (Daphne)
│   │   └── urls.py             # Root URL routing
│   └── game_api/               # Django app
│       ├── models.py           # Game model (UUID, FEN, moves, clock)
│       ├── views.py            # REST endpoints + Lichess proxy
│       ├── consumers.py        # WebSocket consumer
│       ├── tasks.py            # Celery task (bot move generation)
│       ├── serializers.py      # DRF serializers
│       └── routing.py          # WebSocket URL routing
├── frontend/                   # React + Vite (TypeScript)
│   └── src/
│       ├── pages/              # Home, GameView, Study, Openings, Endgames
│       ├── components/         # Navbar, OpeningExplorer, SettingsModal
│       ├── context/            # SettingsContext (difficulty, time control)
│       ├── data/               # Static opening/endgame data
│       ├── hooks/              # Custom React hooks
│       ├── services/           # API client (axios)
│       └── utils/              # Evaluation helpers
├── resnet_model.py             # ResNet architecture (policy + value heads)
├── MCTS.py                     # Monte Carlo Tree Search implementation
├── sensei.py                   # AlphaZero self-play & training loop
├── utils.py                    # Board encoding & move mapping
├── config.py                   # Model hyperparameters
├── gameplay.py                 # Game runner (agent vs agent)
├── requirements.txt            # Python dependencies
├── docker-compose.yml          # PostgreSQL + Redis containers
├── .env.example                # Environment variable template
└── .gitignore                  # Git ignore rules
```

---

## 📜 License

This project is for educational and personal use. Feel free to fork and build upon it.
