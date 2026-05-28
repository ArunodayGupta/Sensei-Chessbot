import uuid
from django.db import models

class Game(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('draw', 'Draw'),
        ('white_won', 'White Won'),
        ('black_won', 'Black Won'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    fen = models.CharField(max_length=100, default='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    difficulty = models.CharField(max_length=20, default='Medium')
    # Full move history as comma-separated UCI strings (e.g. "e2e4,e7e5,g1f3")
    moves = models.TextField(default='', blank=True)
    # Clock times in seconds (null = not yet started)
    white_time = models.FloatField(null=True, blank=True)
    black_time = models.FloatField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Game {self.id} - {self.status}"

    def get_move_list(self):
        """Return the list of UCI move strings."""
        if not self.moves:
            return []
        return self.moves.split(',')

    def append_move(self, uci_str):
        """Append a UCI move string to the history."""
        if self.moves:
            self.moves += ',' + uci_str
        else:
            self.moves = uci_str
