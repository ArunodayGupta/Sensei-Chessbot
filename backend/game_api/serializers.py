from rest_framework import serializers
from .models import Game

class GameSerializer(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = ['id', 'fen', 'status', 'difficulty', 'moves', 'white_time', 'black_time', 'created_at', 'updated_at']
