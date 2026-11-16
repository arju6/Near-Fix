import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { getProfileAPI } from "../services/allApi";
import Preloader from "../components/Preloader.jsx";
const AuthContext = createContext(null);
const PRELOADER_MIN_DURATION = 2000;
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("session") || "null");
    } catch {
      return null;
    }
  });
  const [loading, L] = useState(true);
  const didBoot = useRef(false);
  const bootStartedAt = useRef(Date.now());
  const finishBoot = () => {
    if (didBoot.current) {
      L(false);
      return;
    }
    didBoot.current = true;
    const remaining = Math.max(
      0,
      PRELOADER_MIN_DURATION - (Date.now() - bootStartedAt.current),
    );
    setTimeout(() => L(false), remaining);
  };
  const save = (value) => {
    setSession(value);
    if (value) sessionStorage.setItem("session", JSON.stringify(value));
    else sessionStorage.removeItem("session");
  };
  useEffect(() => {
    const expired = () => save(null);
    window.addEventListener("auth:expired", expired);
    return () => window.removeEventListener("auth:expired", expired);
  }, []);
  useEffect(() => {
    if (!session?.token) {
      if (didBoot.current) {
        L(false);
        return;
      }
      const timer = setTimeout(finishBoot, PRELOADER_MIN_DURATION);
      return () => clearTimeout(timer);
    }
    let active = true;
    L(true);
    getProfileAPI()
      .then((user) => {
        if (active) save({ ...session, user });
      })
      .catch(() => {
        if (active) save(null);
      })
      .finally(() => {
        if (active) {
          finishBoot();
        }
      });
    return () => {
      active = false;
    };
  }, [session?.token]);
  return (
    <AuthContext.Provider value={{ session, save, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
export function ProtectedRoute({ roles, children }) {
  const { session, loading } = useAuth();
  if (loading) return <Preloader />;
  if (!session) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(session.user.role))
    return <Navigate to={"/" + session.user.role + "/dashboard"} replace />;
  return children;
}
