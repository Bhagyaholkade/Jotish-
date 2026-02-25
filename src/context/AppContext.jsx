import { createContext, useContext, useState } from 'react';

const AppContext = createContext(null);

// Pre-seeded demo user — always available
const INITIAL_USERS = [
  { username: 'testuser', email: 'testuser@jotish.in', password: 'Test123', displayName: 'Test User' },
];

export function AppProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn]       = useState(false);
  const [tableData, setTableData]         = useState([]);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [users, setUsers]                 = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser]     = useState(null);

  // Returns null on success, or an error message string
  const signUp = ({ username, email, password, displayName }) => {
    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
      return 'Username already taken.';
    }
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return 'An account with this email already exists.';
    }
    const newUser = { username, email, password, displayName: displayName || username };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    setIsLoggedIn(true);
    return null;
  };

  // Returns null on success, or an error message string
  const signIn = ({ username, password }) => {
    const user = users.find(
      u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );
    if (!user) return 'Invalid username or password.';
    setCurrentUser(user);
    setIsLoggedIn(true);
    return null;
  };

  const login  = () => setIsLoggedIn(true);
  const logout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setTableData([]);
  };

  return (
    <AppContext.Provider value={{
      isLoggedIn,
      login,
      logout,
      signIn,
      signUp,
      currentUser,
      tableData,
      setTableData,
      capturedPhoto,
      setCapturedPhoto,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
