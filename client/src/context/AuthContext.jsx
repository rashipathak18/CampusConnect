
import { createContext, useContext, useState } from "react";
import axios from "axios";
import { API_URL as API_ROOT } from "../config/api.js";
const AuthContext = createContext(null);

const API_URL = `${API_ROOT}/auth`;
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("campusconnect_user"));
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("campusconnect_token") || ""
  );

  // Save login information
  const saveAuth = (data) => {
    localStorage.setItem("campusconnect_token", data.token);
    localStorage.setItem(
      "campusconnect_user",
      JSON.stringify(data.user)
    );

    setToken(data.token);
    setUser(data.user);
  };

  // Register student
  const register = async (formData) => {
    const response = await axios.post(
      `${API_URL}/register`,
      formData
    );

    saveAuth(response.data);

    return response.data;
  };

  // Login student
  const login = async (email, password) => {
    const response = await axios.post(
      `${API_URL}/login`,
      { email, password }
    );

    saveAuth(response.data);

    return response.data;
  };

  // Logout student
  const logout = () => {
    localStorage.removeItem("campusconnect_token");
    localStorage.removeItem("campusconnect_user");

    setUser(null);
    setToken("");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        register,
        login,
        logout,
        isAuthenticated: Boolean(token && user)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
