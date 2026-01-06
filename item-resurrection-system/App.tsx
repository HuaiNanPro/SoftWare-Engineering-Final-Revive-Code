
import React, { useState, useEffect } from 'react';
import { storage } from './services/storage';
import { User, Role } from './types';
import Login from './components/Login';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'dashboard'>('login');

  useEffect(() => {
    const user = storage.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      setView('dashboard');
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setView('dashboard');
  };

  const handleLogout = () => {
    storage.logout();
    setCurrentUser(null);
    setView('login');
  };

  return (
    <div className="min-h-screen">
      {view === 'login' ? (
        <Login onLoginSuccess={handleLogin} />
      ) : (
        <>
          {currentUser?.role === 'admin' ? (
            <AdminDashboard user={currentUser} onLogout={handleLogout} />
          ) : (
            <UserDashboard user={currentUser!} onLogout={handleLogout} />
          )}
        </>
      )}
    </div>
  );
};

export default App;
