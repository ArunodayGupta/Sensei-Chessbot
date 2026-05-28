from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/game/(?P<game_id>[a-fA-F0-9\-]+)/$', consumers.GameConsumer.as_asgi()),
]
