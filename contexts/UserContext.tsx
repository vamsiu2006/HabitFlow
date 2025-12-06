import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export interface UserProfile {
  name: string;
  email: string;
}

interface UserContextType {
  profile: UserProfile;
  updateProfile: (profile: Partial<UserProfile>) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Guest',
    email: ''
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(false);
    if (user) {
      const key = `habitflow_user_${user}_profile`;
      const saved = localStorage.getItem(key);
      if (saved) {
        setProfile(JSON.parse(saved));
      } else {
        // Default profile for new user
        setProfile({
          name: user,
          email: `${user}@habitflow.local`
        });
      }
      setIsLoaded(true);
    }
  }, [user]);

  useEffect(() => {
    if (user && isLoaded) {
      const key = `habitflow_user_${user}_profile`;
      localStorage.setItem(key, JSON.stringify(profile));
    }
  }, [profile, user, isLoaded]);

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  return (
    <UserContext.Provider value={{ profile, updateProfile }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
};