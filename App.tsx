import React, { useState, useEffect } from 'react';
import { storageService } from './services/storageService';
import { User, Role } from './types';
import Auth from './components/Auth';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = storageService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
    setLoading(false);
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    storageService.logout();
    setCurrentUser(null);
  };

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return currentUser.role === Role.ADMIN ? (
    <AdminDashboard onLogout={handleLogout} />
  ) : (
    <UserDashboard user={currentUser} onLogout={handleLogout} />
  );
};

export default App;