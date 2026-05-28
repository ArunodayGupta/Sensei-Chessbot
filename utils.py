import chess
import numpy as np
import torch
from config import INPUT_CHANNELS

def encode_state(board: chess.Board) -> torch.Tensor:
    """
    Encodes the board state into a tensor of shape (INPUT_CHANNELS, 8, 8).
    Default 14 channels:
    0-5: White pieces (P, N, B, R, Q, K)
    6-11: Black pieces (P, N, B, R, Q, K)
    12: Turn (1 for white, 0 for black)
    13: Castling rights & en passant (simplified: 1 if any rights exist, else 0)
    """
    state = np.zeros((INPUT_CHANNELS, 8, 8), dtype=np.float32)
    
    # Map pieces
    piece_idx = {
        chess.PAWN: 0,
        chess.KNIGHT: 1,
        chess.BISHOP: 2,
        chess.ROOK: 3,
        chess.QUEEN: 4,
        chess.KING: 5
    }
    
    for square in chess.SQUARES:
        piece = board.piece_at(square)
        if piece:
            channel = piece_idx[piece.piece_type]
            if piece.color == chess.BLACK:
                channel += 6
            row = chess.square_rank(square)
            col = chess.square_file(square)
            state[channel, row, col] = 1.0
            
    # Turn
    if board.turn == chess.WHITE:
        state[12, :, :] = 1.0
        
    # Castling / EP (Simplified)
    if board.castling_rights > 0 or board.has_legal_en_passant():
        state[13, :, :] = 1.0
        
    return torch.from_numpy(state)

def map_move_to_index(move: chess.Move) -> int:
    """
    Maps a python-chess Move to an index from 0 to 4671.
    For simplicity in this implementation, we use a basic mapping scheme:
    from_square (0-63) * 73 + action_plane (0-72)
    We will approximate the 73 planes.
    """
    from_sq = move.from_square
    to_sq = move.to_square
    
    # Calculate delta
    from_rank, from_file = chess.square_rank(from_sq), chess.square_file(from_sq)
    to_rank, to_file = chess.square_rank(to_sq), chess.square_file(to_sq)
    delta_rank = to_rank - from_rank
    delta_file = to_file - from_file
    
    # Determine plane (0-72)
    # Planes 0-55: Queen moves (8 directions * 7 distances)
    # Planes 56-63: Knight moves
    # Planes 64-72: Underpromotions
    
    plane = 0
    
    if move.promotion and move.promotion != chess.QUEEN:
        # Underpromotion
        # 3 types (N, B, R) * 3 directions (left diag, straight, right diag) = 9 planes
        promo_type = {chess.KNIGHT: 0, chess.BISHOP: 1, chess.ROOK: 2}[move.promotion]
        dir_idx = delta_file + 1 # -1 -> 0, 0 -> 1, 1 -> 2
        plane = 64 + promo_type * 3 + dir_idx
    elif abs(delta_rank) == 2 and abs(delta_file) == 1 or abs(delta_rank) == 1 and abs(delta_file) == 2:
        # Knight move
        # 8 possible knight moves
        knight_moves = [
            (2, 1), (1, 2), (-1, 2), (-2, 1),
            (-2, -1), (-1, -2), (1, -2), (2, -1)
        ]
        if (delta_rank, delta_file) in knight_moves:
            plane = 56 + knight_moves.index((delta_rank, delta_file))
    else:
        # Queen move (including pawn and king moves)
        # Directions: N, NE, E, SE, S, SW, W, NW (0-7)
        direction = 0
        if delta_rank > 0 and delta_file == 0: direction = 0 # N
        elif delta_rank > 0 and delta_file > 0: direction = 1 # NE
        elif delta_rank == 0 and delta_file > 0: direction = 2 # E
        elif delta_rank < 0 and delta_file > 0: direction = 3 # SE
        elif delta_rank < 0 and delta_file == 0: direction = 4 # S
        elif delta_rank < 0 and delta_file < 0: direction = 5 # SW
        elif delta_rank == 0 and delta_file < 0: direction = 6 # W
        elif delta_rank > 0 and delta_file < 0: direction = 7 # NW
        
        distance = max(abs(delta_rank), abs(delta_file)) - 1
        plane = direction * 7 + distance
        
    return from_sq * 73 + plane
