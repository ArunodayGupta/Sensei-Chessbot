import chess

class Chess:
    def __init__(self, agent1, agent2):
        self.board = chess.Board()
        self.agent1 = agent1
        self.agent2 = agent2

    def play(self):
        while not self.board.is_game_over():
            if self.board.turn == chess.WHITE:
                move = self.agent1.select_move(self.board)
            else:
                move = self.agent2.select_move(self.board)
            self.board.push(move)

        return self.board.result()