import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('medislot-user') || 'null'));
  const [token, setToken] = useState(() => localStorage.getItem('medislot-token'));
  const role = user?.role || null;

  const login = (loginUser, loginToken) => {
    setUser(loginUser);
    setToken(loginToken);
    localStorage.setItem('medislot-user', JSON.stringify(loginUser));
    localStorage.setItem('medislot-token', loginToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('medislot-user');
    localStorage.removeItem('medislot-token');
  };

  return <AuthContext.Provider value={{ user, token, role, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
