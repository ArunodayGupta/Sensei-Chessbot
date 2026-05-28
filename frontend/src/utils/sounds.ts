const moveAudio = new Audio('https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/move-self.mp3');
const captureAudio = new Audio('https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/capture.mp3');
const checkAudio = new Audio('https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/move-check.mp3');
const gameEndAudio = new Audio('https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/game-end.mp3');

export const playMoveSound = () => {
  moveAudio.currentTime = 0;
  moveAudio.play().catch(e => console.log('Audio play failed', e));
};

export const playCaptureSound = () => {
  captureAudio.currentTime = 0;
  captureAudio.play().catch(e => console.log('Audio play failed', e));
};

export const playCheckSound = () => {
  checkAudio.currentTime = 0;
  checkAudio.play().catch(e => console.log('Audio play failed', e));
};

export const playGameEndSound = () => {
  gameEndAudio.currentTime = 0;
  gameEndAudio.play().catch(e => console.log('Audio play failed', e));
};
