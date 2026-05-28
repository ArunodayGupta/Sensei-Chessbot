import torch
import torch.nn.functional as F
from torch.utils.data import DataLoader, TensorDataset
import numpy as np
import chess
from MCTS import MCTS

class AlphaZero:
    def __init__(self, model, optimizer, loss_fn=None):
        self.model = model
        self.optimizer = optimizer
        self.loss_fn = loss_fn
        self.device = next(self.model.parameters()).device

    def self_play(self, num_games=1, mcts_simulations=100):
        """
        Generates self-play data by playing games against itself using MCTS.
        Returns a list of (encoded_state, policy_target, value_target) tuples.
        """
        self.model.eval()  # Put model in evaluation mode for MCTS
        training_data = []

        for game_idx in range(num_games):
            board = chess.Board()
            mcts = MCTS(self.model)
            game_history = []
            
            while not board.is_game_over():
                # For the first 30 moves, use temperature=1.0 for exploration.
                # Afterwards, use a small temperature to play more greedily.
                temp = 1.0 if board.fullmove_number <= 30 else 0.1
                
                # Get action probabilities from MCTS
                action_probs_dict = mcts.get_action_probs(board, num_iterations=mcts_simulations, temp=temp)
                
                # Build the target policy vector of size 4672
                policy_target = np.zeros(4672, dtype=np.float32)
                for move, prob in action_probs_dict.items():
                    idx = mcts._map_move_to_index(move)
                    if idx is not None:
                        policy_target[idx] = prob
                
                # Save the current state, target policy, and player turn
                game_history.append({
                    "state": board.copy(),
                    "policy_target": policy_target,
                    "turn": board.turn
                })
                
                # Sample the next move based on MCTS probabilities
                moves = list(action_probs_dict.keys())
                probs = list(action_probs_dict.values())
                action = np.random.choice(moves, p=probs)
                
                # Apply the move
                board.push(action)
                
            # Game has ended, determine the winner
            result = board.result()
            if result == '1-0':
                winner = chess.WHITE
            elif result == '0-1':
                winner = chess.BLACK
            else:
                winner = None  # Draw
                
            # Assign rewards to the historical states
            for step in game_history:
                # Value is +1 if the player whose turn it was won, -1 if they lost, 0 for draw
                if winner is None:
                    value_target = 0.0
                else:
                    value_target = 1.0 if step["turn"] == winner else -1.0
                    
                # Store the encoded state
                device = next(self.model.parameters()).device
                encoded_state = mcts._encode_state(step["state"]).to(device)
                
                training_data.append((
                    encoded_state, 
                    torch.tensor(step["policy_target"]).to(self.device), 
                    torch.tensor([value_target], dtype=torch.float32).to(self.device)
                ))
                
        return training_data

    def train(self, training_data, batch_size=64, epochs=1):
        """
        Trains the neural network using the self-play data.
        """
        if not training_data:
            return 0.0

        self.model.train()
        
        # Unpack the training data
        states, policy_targets, value_targets = zip(*training_data)
        
        # Convert lists of tensors into a single tensor
        states_tensor = torch.stack(states)
        policy_targets_tensor = torch.stack(policy_targets)
        value_targets_tensor = torch.stack(value_targets)
        
        device = next(self.model.parameters()).device
        states_tensor = states_tensor.to(device)
        policy_targets_tensor = policy_targets_tensor.to(device)
        value_targets_tensor = value_targets_tensor.to(device)
        
        # Create a PyTorch DataLoader
        dataset = TensorDataset(states_tensor, policy_targets_tensor, value_targets_tensor)
        dataloader = DataLoader(dataset, batch_size=batch_size, shuffle=True)
        
        total_loss = 0.0
        
        for epoch in range(epochs):
            for batch_states, batch_policy_targets, batch_value_targets in dataloader:
                self.optimizer.zero_grad()
                
                # Forward pass
                policy_logits, value_preds = self.model(batch_states)
                
                # Calculate losses
                # Cross entropy loss for policy head (using logits and target probabilities)
                policy_loss = F.cross_entropy(policy_logits, batch_policy_targets)
                
                # MSE loss for value head
                value_loss = F.mse_loss(value_preds, batch_value_targets)
                
                # Total loss
                loss = policy_loss + value_loss
                
                # Backward pass and optimization
                loss.backward()
                self.optimizer.step()
                
                total_loss += loss.item()
                
        # Return average loss
        return total_loss / (epochs * len(dataloader))
