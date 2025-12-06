import React, { createContext, useContext, useState, useEffect } from 'react';

interface AuthContextType {
  user: string | null;
  login: (username: string) => boolean;
  register: (username: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<string | null>(() => {
    return localStorage.getItem('habitflow_current_user');
  });

  const [users, setUsers] = useState<string[]>(() => {
    const saved = localStorage.getItem('habitflow_users');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('habitflow_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('habitflow_current_user', user);
    } else {
      localStorage.removeItem('habitflow_current_user');
    }
  }, [user]);

  const login = (username: string): boolean => {
    if (users.includes(username)) {
      setUser(username);
      return true;
    }
    return false;
  };

  const register = (username: string): boolean => {
    if (users.includes(username)) {
      return false;
    }
    setUsers(prev => [...prev, username]);
    setUser(username);
    return true;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};