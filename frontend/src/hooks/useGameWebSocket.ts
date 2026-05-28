import { useEffect, useRef, useState } from 'react';

export const useGameWebSocket = (gameId: string | undefined) => {
  const [gameData, setGameData] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!gameId) return;

    const wsUrl = `ws://127.0.0.1:8000/ws/game/${gameId}/`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.game) {
        setGameData(data.game);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    ws.onerror = (error) => {
      console.error('WebSocket Error:', error);
    };

    return () => {
      ws.close();
    };
  }, [gameId]);

  return { gameData, isConnected };
};
