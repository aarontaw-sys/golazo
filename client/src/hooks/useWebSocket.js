import { useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = window.location.hostname === 'localhost'
  ? 'http://localhost:3001'
  : window.location.origin;

let socket = null;

function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });
  }
  return socket;
}

export function useWebSocket() {
  const [liveMatches, setLiveMatches] = useState([]);
  const [argentineGoal, setArgentineGoal] = useState(null);
  const [connected, setConnected] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const s = getSocket();

    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));

    s.on('matches-update', (data) => {
      setLiveMatches(data);
    });

    s.on('argentine-goal', (data) => {
      setArgentineGoal(data);
      // Play goal sound
      playGoalSound();
    });

    return () => {
      s.off('connect');
      s.off('disconnect');
      s.off('matches-update');
      s.off('argentine-goal');
    };
  }, []);

  const clearGoalAlert = useCallback(() => {
    setArgentineGoal(null);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  // Auto-dismiss after 8 seconds
  useEffect(() => {
    if (argentineGoal) {
      timeoutRef.current = setTimeout(() => {
        setArgentineGoal(null);
      }, 8000);
      return () => clearTimeout(timeoutRef.current);
    }
  }, [argentineGoal]);

  return { liveMatches, argentineGoal, connected, clearGoalAlert };
}

export function useMatchSocket(matchId) {
  const [matchData, setMatchData] = useState(null);
  const [goalEvent, setGoalEvent] = useState(null);

  useEffect(() => {
    if (!matchId) return;
    const s = getSocket();

    s.emit('subscribe-match', matchId);
    s.on('match-update', (data) => setMatchData(data));
    s.on('goal-event', (data) => setGoalEvent(data));

    return () => {
      s.emit('unsubscribe-match', matchId);
      s.off('match-update');
      s.off('goal-event');
    };
  }, [matchId]);

  return { matchData, goalEvent };
}

function playGoalSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.frequency.setValueAtTime(523, ctx.currentTime);
    oscillator.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
    oscillator.frequency.setValueAtTime(784, ctx.currentTime + 0.2);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.5);
  } catch {}
}
