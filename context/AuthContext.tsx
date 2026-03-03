// context/AuthContext.tsx
import { onAuthStateChanged, User } from 'firebase/auth';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../FirebaseConfig';
interface AuthContextType {
  user: User | null;
  loading: boolean;
  isTransactionPending: boolean;
  setIsTransactionPending: (value: boolean) => void;
  refreshSession: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isTransactionPending, setIsTransactionPending] = useState(false);
  const refreshSession = () => {
    setLoading(true);
    subscribeToAuthChanges();
  };

  useEffect(() => {
      subscribeToAuthChanges();
  }, []);
  function subscribeToAuthChanges() {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe(); 
  }
  return (
    <AuthContext.Provider value={{ 
        user, 
        loading, 
        isTransactionPending,
        setIsTransactionPending,
        refreshSession
    }}>
      {children}
    </AuthContext.Provider>
  );
};