import { Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import GoalAlert from './components/GoalAlert';
import NotificationBanner from './components/NotificationBanner';
import Home from './pages/Home';
import Live from './pages/Live';
import MatchDetail from './pages/MatchDetail';
import ArgentinosPage from './pages/ArgentinosPage';
import Favorites from './pages/Favorites';
import { useWebSocket } from './hooks/useWebSocket';

export default function App() {
  const { argentineGoal, clearGoalAlert } = useWebSocket();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('golazo-notifications');
    if (saved === 'true') setNotificationsEnabled(true);
  }, []);

  useEffect(() => {
    if (argentineGoal && notificationsEnabled && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('GOLAZO! Gol Argentino!', {
          body: `${argentineGoal.player_name} - ${argentineGoal.team_name} ${argentineGoal.match_score} - ${argentineGoal.league_name}`,
          icon: '⚽',
        });
      }
    }
  }, [argentineGoal, notificationsEnabled]);

  const toggleNotifications = async () => {
    if (!notificationsEnabled && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setNotificationsEnabled(true);
        localStorage.setItem('golazo-notifications', 'true');
      }
    } else {
      setNotificationsEnabled(!notificationsEnabled);
      localStorage.setItem('golazo-notifications', String(!notificationsEnabled));
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar
        notificationsEnabled={notificationsEnabled}
        toggleNotifications={toggleNotifications}
      />
      <GoalAlert goal={argentineGoal} onDismiss={clearGoalAlert} />
      <main className="pt-16">
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/live" element={<Live />} />
            <Route path="/match/:id" element={<MatchDetail />} />
            <Route path="/argentinos" element={<ArgentinosPage />} />
            <Route path="/favorites" element={<Favorites />} />
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  );
}
