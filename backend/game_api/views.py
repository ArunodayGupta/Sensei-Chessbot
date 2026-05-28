from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from .models import Game
from .serializers import GameSerializer
from .tasks import generate_bot_move
import chess
import requests as http_requests

class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all().order_by('-created_at')
    serializer_class = GameSerializer

    @action(detail=True, methods=['post'])
    def move(self, request, pk=None):
        game = self.get_object()
        if game.status != 'active':
            return Response({'error': 'Game is already over'}, status=status.HTTP_400_BAD_REQUEST)

        uci_move = request.data.get('move')
        if not uci_move:
            return Response({'error': 'No move provided'}, status=status.HTTP_400_BAD_REQUEST)

        board = chess.Board(game.fen)
        try:
            move = chess.Move.from_uci(uci_move)
            if move not in board.legal_moves:
                return Response({'error': 'Illegal move'}, status=status.HTTP_400_BAD_REQUEST)
        except ValueError:
            return Response({'error': 'Invalid UCI format'}, status=status.HTTP_400_BAD_REQUEST)

        # Apply move
        board.push(move)

        # Append to move history
        game.append_move(uci_move)

        # Save clock times from the frontend
        white_time = request.data.get('white_time')
        black_time = request.data.get('black_time')
        if white_time is not None:
            game.white_time = float(white_time)
        if black_time is not None:
            game.black_time = float(black_time)

        # Check game status
        if board.is_checkmate():
            game.status = 'white_won' if board.turn == chess.BLACK else 'black_won'
        elif board.is_game_over():
            game.status = 'draw'
            
        game.fen = board.fen()
        game.save()

        # If game is still active, trigger bot move asynchronously
        if game.status == 'active':
            generate_bot_move.delay(str(game.id))

        return Response(GameSerializer(game).data)

    @action(detail=True, methods=['post'])
    def end_game(self, request, pk=None):
        """Persist final clock times and status when the frontend detects a timeout."""
        game = self.get_object()
        new_status = request.data.get('status')
        white_time = request.data.get('white_time')
        black_time = request.data.get('black_time')

        valid_statuses = {'white_won', 'black_won', 'draw'}
        if new_status in valid_statuses:
            game.status = new_status
        if white_time is not None:
            game.white_time = float(white_time)
        if black_time is not None:
            game.black_time = float(black_time)
        game.save()
        return Response(GameSerializer(game).data)


@api_view(['GET'])
def study_explorer(request):
    """
    Server-side proxy for the Lichess opening explorer used in the Study section.
    Uses the /lichess endpoint with speed and rating filters for broad coverage.
    """
    play = request.GET.get('play', '')
    move_count = request.GET.get('moves', '10')

    params = {
        'play': play,
        'moves': move_count,
        'speeds': 'rapid,classical,blitz',
        'ratings': '1600,1800,2000,2200',
        'topGames': '0',
        'recentGames': '0',
    }

    try:
        resp = http_requests.get(
            'https://explorer.lichess.ovh/lichess',
            params=params,
            headers={'User-Agent': 'SenseiChessbot/1.0 (local dev)'},
            timeout=8,
        )
        return Response(resp.json(), status=resp.status_code)
    except Exception as e:
        return Response({'error': str(e)}, status=500)
