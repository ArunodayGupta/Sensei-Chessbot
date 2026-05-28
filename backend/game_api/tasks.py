import sys
import os
import logging
from celery import shared_task
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
import chess
import torch

from .models import Game

logger = logging.getLogger(__name__)

root_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../'))
if root_path not in sys.path:
    sys.path.append(root_path)

from MCTS import MCTS
from resnet_model import ResNet

# ── Model initialization ──────────────────────────────────────────────────────
WEIGHTS_PATH = os.path.join(root_path, 'sensei_weights.pt')
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

try:
    model = ResNet()
    if os.path.isfile(WEIGHTS_PATH):
        state_dict = torch.load(WEIGHTS_PATH, map_location=device)
        # Support both raw state_dict saves and checkpoint dicts
        if isinstance(state_dict, dict) and 'model_state_dict' in state_dict:
            state_dict = state_dict['model_state_dict']
        model.load_state_dict(state_dict)
        logger.info(f"Loaded pre-trained weights from {WEIGHTS_PATH} on {device}.")
    else:
        logger.warning(
            f"No weights file found at {WEIGHTS_PATH}. "
            "Running with random weights — place your .pt file there to enable the trained model."
        )
    model = model.to(device)
    model.eval()
except Exception as e:
    logger.error(f"Failed to initialize ResNet model: {e}")
    model = None

@shared_task
def generate_bot_move(game_id):
    try:
        game = Game.objects.get(id=game_id)
        if game.status != 'active':
            return
            
        board = chess.Board(game.fen)
        
        if model is None:
            # Fallback to random legal move
            move = list(board.legal_moves)[0]
        else:
            mcts = MCTS(model)
            
            # Map difficulty to num_iterations
            sim_count = 50
            if game.difficulty == 'Easy':
                sim_count = 10
            elif game.difficulty == 'Medium':
                sim_count = 50
            elif game.difficulty == 'Hard':
                sim_count = 200
                
            action_probs = mcts.get_action_probs(board, num_iterations=sim_count, temp=0.1)
            best_move = max(action_probs.items(), key=lambda item: item[1])[0]
            move = best_move

        board.push(move)

        # Append bot move to history
        game.append_move(move.uci())

        if board.is_checkmate():
            game.status = 'white_won' if board.turn == chess.BLACK else 'black_won'
        elif board.is_game_over():
            game.status = 'draw'
            
        game.fen = board.fen()
        game.save()

        # Send WebSocket notification
        channel_layer = get_channel_layer()
        if channel_layer:
            from .serializers import GameSerializer
            async_to_sync(channel_layer.group_send)(
                f"game_{game.id}",
                {
                    "type": "game_update",
                    "game": GameSerializer(game).data
                }
            )
            
    except Exception as e:
        logger.error(f"Error generating bot move: {e}")
