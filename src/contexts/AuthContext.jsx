import { createContext, useEffect, useState } from "react";
import API from "../api/axios";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    // check token and fetch current user
    async function fetchUser() {
      try {
        const res = await API.get("/users/me"); // endpoint must exist in your API
        setUser(res.data);
      } catch {
        setUser(null);
      } finally {
        setLoadingAuth(false);
      }
    }
    fetchUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loadingAuth }}>
      {children}
    </AuthContext.Provider>
  );
}
