import { useState, useEffect, useRef, useCallback } from 'react';

export const useChessClock = (
  initialMinutes: number,
  isActive: boolean,
  turn: 'w' | 'b',
  onTimeout: (color: 'w' | 'b', wt: number, bt: number) => void
) => {
  const [whiteTime, setWhiteTime] = useState(initialMinutes * 60);
  const [blackTime, setBlackTime] = useState(initialMinutes * 60);
  const whiteTimeRef = useRef(initialMinutes * 60);
  const blackTimeRef = useRef(initialMinutes * 60);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        if (turn === 'w') {
          setWhiteTime(prev => {
            if (prev <= 1) {
              clearInterval(timerRef.current!);
              onTimeout('w', 0, blackTimeRef.current);
              whiteTimeRef.current = 0;
              return 0;
            }
            whiteTimeRef.current = prev - 1;
            return prev - 1;
          });
        } else {
          setBlackTime(prev => {
            if (prev <= 1) {
              clearInterval(timerRef.current!);
              onTimeout('b', whiteTimeRef.current, 0);
              blackTimeRef.current = 0;
              return 0;
            }
            blackTimeRef.current = prev - 1;
            return prev - 1;
          });
        }
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, turn, onTimeout]);

  const formatTime = (timeInSeconds: number) => {
    const m = Math.floor(timeInSeconds / 60);
    const s = timeInSeconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  /** Restore clock times from backend (e.g. on page reload) */
  const restoreClocks = useCallback((wt: number, bt: number) => {
    const roundedWt = Math.round(wt);
    const roundedBt = Math.round(bt);
    setWhiteTime(roundedWt);
    setBlackTime(roundedBt);
    whiteTimeRef.current = roundedWt;
    blackTimeRef.current = roundedBt;
  }, []);

  return { whiteTime, blackTime, formatTime, restoreClocks };
};
