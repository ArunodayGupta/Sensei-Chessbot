import math
import torch
import numpy as np
import chess
from utils import encode_state, map_move_to_index

class Node:
    def __init__(self, state, parent=None, action_taken=None, prior_prob=0.0):   
        self.parent = parent
        self.action_taken = action_taken
        self.children = []
        self.Q = 0.0
        self.N = 0
        self.P = prior_prob
        self.state = state
        
        # Check terminal state
        self.is_terminal = state.is_game_over()
        self.winner = None
        if self.is_terminal:
            result = state.result()
            if result == '1-0':
                self.winner = chess.WHITE
            elif result == '0-1':
                self.winner = chess.BLACK
            else:
                self.winner = None # Draw

class MCTS:
    def __init__(self, model, c=2.0):
        self.model = model
        # AlphaZero uses c_puct (represented here as c) for exploration
        self.c = c

    @torch.no_grad()
    def search(self, state, num_iterations):
        root = Node(state=state)
        
        # 1. Expand the root node first
        if not root.is_terminal:
            encoded_state = self._encode_state(root.state).unsqueeze(0)
            policy_logits, value_tensor = self.model(encoded_state)
            policy_probs = torch.softmax(policy_logits, dim=1).squeeze(0).cpu().numpy()
            self._expand(root, policy_probs)
            
            # 2. Add Dirichlet noise to the root node's children for exploration
            dirichlet_alpha = 0.3
            dirichlet_epsilon = 0.25
            noise = np.random.dirichlet([dirichlet_alpha] * len(root.children))
            for i, child in enumerate(root.children):
                child.P = (1 - dirichlet_epsilon) * child.P + dirichlet_epsilon * noise[i]
        
        for _ in range(num_iterations):
            node = self._select(root)
            
            if node.is_terminal:
                # Value is 1 if current player won, -1 if opponent, 0 if draw
                if node.winner is None:
                    value = 0.0
                else:
                    value = 1.0 if node.state.turn == node.winner else -1.0
                self._backpropagate(node, value)
            else:
                # 1. Encode the state for the neural network
                encoded_state = self._encode_state(node.state).unsqueeze(0)
                
                # 2. Get policy (action probabilities) and value from the model
                policy_logits, value_tensor = self.model(encoded_state)
                policy_probs = torch.softmax(policy_logits, dim=1).squeeze(0).cpu().numpy()
                value = value_tensor.item()
                
                # 3. Expand the node and backpropagate the value
                self._expand(node, policy_probs)
                self._backpropagate(node, value)
                
        return root

    def get_action_probs(self, state, num_iterations=100, temp=1.0):
        """ Runs MCTS and returns the action probabilities based on visit counts. """
        root = self.search(state, num_iterations)
        
        action_probs = {}
        for child in root.children:
            action_probs[child.action_taken] = child.N
            
        total_N = sum(action_probs.values())
        if total_N == 0:
            # Fallback (shouldn't happen if iterations > 0)
            return {move: 1.0/len(list(state.legal_moves)) for move in state.legal_moves}
            
        for action in action_probs:
            if temp == 0:
                # Deterministic (greedy) play
                action_probs[action] = 1.0 if action_probs[action] == max(action_probs.values()) else 0.0
            else:
                # Temperature scaling
                action_probs[action] = (action_probs[action] / total_N) ** (1 / temp)
                
        # Normalize
        total = sum(action_probs.values())
        for action in action_probs:
            action_probs[action] /= total
            
        return action_probs

    def _select(self, node):
        while not node.is_terminal and len(node.children) > 0:
            node = max(node.children, key=lambda x: self._puct(x))
        return node

    def _puct(self, node):
        parent_N = node.parent.N if node.parent else 0
        # In alternate turns, we negate Q because the child's value is from the opponent's perspective
        q_value = -node.Q / node.N if node.N > 0 else 0.0
        u_value = self.c * node.P * math.sqrt(parent_N) / (1 + node.N)
        return q_value + u_value

    def _expand(self, node, policy_probs):
        legal_moves = list(node.state.legal_moves)
        for move in legal_moves:
            next_state = node.state.copy()
            next_state.push(move)
            
            # Extract the probability for this move from the model's policy vector
            idx = self._map_move_to_index(move)
            prob = policy_probs[idx] if idx is not None else 1.0 / len(legal_moves)
            
            child_node = Node(state=next_state, parent=node, action_taken=move, prior_prob=prob)
            node.children.append(child_node)

    def _backpropagate(self, node, value):
        while node is not None:
            node.N += 1
            node.Q += value
            # Negate value for the previous player's turn in zero-sum alternating games
            value = -value
            node = node.parent

    # --- Helper methods specific to the representation ---
    def _encode_state(self, board):
        return encode_state(board)

    def _map_move_to_index(self, move):
        return map_move_to_index(move)