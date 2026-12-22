import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);
const USER_KEY = 'bf_demo_user_v1';
const USERS_DB_KEY = 'bf_demo_users_list_v1';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }, [user]);

  const register = ({ name, email, phone, password }) => {
    const list = JSON.parse(localStorage.getItem(USERS_DB_KEY) || '[]');
    if (list.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = { id: `u-${Date.now()}`, name, email, phone, password };
    localStorage.setItem(USERS_DB_KEY, JSON.stringify([...list, newUser]));
    const safeUser = { id: newUser.id, name, email, phone };
    setUser(safeUser);
    return safeUser;
  };

  const login = ({ email, password }) => {
    const list = JSON.parse(localStorage.getItem(USERS_DB_KEY) || '[]');
    const found = list.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) {
      throw new Error('Invalid email or password. (Demo mode: register first!)');
    }
    const safeUser = { id: found.id, name: found.name, email: found.email, phone: found.phone };
    setUser(safeUser);
    return safeUser;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);