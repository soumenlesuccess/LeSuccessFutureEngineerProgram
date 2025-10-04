import React, { createContext, useState, useEffect } from "react";
import { authState } from "./dummyUser";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const verifyUser = async () => {
    setLoading(true);
    const result = await authState.verify();
    if (result.success) setUser(result.user);
    else setUser(null);
    setLoading(false);
    return result.success;
  };

  useEffect(() => {
    verifyUser();
    // Re-verify on window focus or when tab becomes visible (returning from external sites)
    const onFocus = () => { verifyUser(); };
    const onVisibility = () => { if (document.visibilityState === 'visible') verifyUser(); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, verifyUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
