
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";


const AuthContext = createContext(null);


export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    try { return JSON.parse(localStorage.getItem("isLoggedIn")) === true; }
    catch { return false; }
  });

  
  useEffect(() => {
    localStorage.setItem("isLoggedIn", JSON.stringify(isLoggedIn));
  }, [isLoggedIn]);

  
  function login(email, password) {
    const ok = email?.toLowerCase() === "student@example.com" && password === "admin123";
    setIsLoggedIn(ok);
    return ok;
  }

  
  function logout() {
    setIsLoggedIn(false);
  }

  
  const value = useMemo(() => ({ isLoggedIn, login, logout }), [isLoggedIn]);

  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
