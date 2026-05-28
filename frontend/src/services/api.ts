import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const createGame = async (difficulty: string = 'Medium', fen?: string) => {
  const payload: any = { difficulty };
  if (fen) payload.fen = fen;
  const response = await api.post('/games/', payload);
  return response.data;
};

export const getGame = async (id: string) => {
  const response = await api.get(`/games/${id}/`);
  return response.data;
};

export const makeMove = async (
  id: string,
  move: string,
  whiteTime?: number,
  blackTime?: number
) => {
  const response = await api.post(`/games/${id}/move/`, {
    move,
    white_time: whiteTime,
    black_time: blackTime,
  });
  return response.data;
};

export const endGame = async (
  id: string,
  status: string,
  whiteTime: number,
  blackTime: number
) => {
  const response = await api.post(`/games/${id}/end_game/`, {
    status,
    white_time: whiteTime,
    black_time: blackTime,
  });
  return response.data;
};

export const getStudyExplorer = async (play: string, moves: number = 10) => {
  const response = await api.get('/study-explorer/', {
    params: { play, moves },
  });
  return response.data;
};

export default api;
