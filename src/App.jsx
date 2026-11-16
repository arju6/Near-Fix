import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { useAuth, ProtectedRoute } from "./context/RouterGuardContext.jsx";
import {
  requestAPI as api,
  getCategoriesAPI,
  getProvidersAPI,
  getUsersAPI,
  getRequestsAPI,
  loginAPI,
  registerAPI,
  updateProfileAPI,
  createRequestAPI,
} from "./services/allApi";
import CategoriesPage from "./admin/pages/CategoriesPage.jsx";
import FeedbackPage from "./shared/pages/FeedbackPage.jsx";
import AdminDashboard from "./admin/pages/AdminDashboard.jsx";
import ProviderDashboard from "./provider/pages/ProviderDashboard.jsx";
import Sidebar from "./components/Sidebar.jsx";
import UiIcon from "./components/UiIcon.jsx";
import Preloader from "./components/Preloader.jsx";
import ProfilePage from "./shared/pages/ProfilePage.jsx";
import UsersPage from "./admin/pages/UsersPage.jsx";
import RequestsPage from "./shared/pages/RequestsPage.jsx";
import AuthPage from "./shared/pages/AuthPage.jsx";
import ProvidersPage from "./user/pages/ProvidersPage.jsx";
import NewRequestPage from "./user/pages/NewRequestPage.jsx";
import HomePage from "./user/pages/HomePage.jsx";
import React, { useState, useEffect } from "react";
export default function App() {
  const { session, save, loading } = useAuth();
  const navigate = useNavigate(),
    location = useLocation();
  const slugs = {
    Home: "dashboard",
    Providers: "providers",
    "New request": "new-request",
    Requests: "requests",
    Categories: "categories",
    Feedback: "feedback",
    Profile: "profile",
    Users: "users",
  };
  const page =
    Object.keys(slugs).find((k) =>
      location.pathname.endsWith("/" + slugs[k]),
    ) || "Home";
  const P = (name) =>
    navigate("/" + (session?.user.role || "user") + "/" + slugs[name]);
  const register = location.pathname === "/signup";
  const R = (value) => navigate(value ? "/signup" : "/login");
  const [data, D] = useState([]),
    [error, E] = useState(""),
    [query, Q] = useState("");
  async function load() {
    try {
      D(
        await (page === "Providers"
          ? getProvidersAPI()
          : page === "Users"
            ? getUsersAPI()
            : getRequestsAPI()),
      );
    } catch (e) {
      E(e.message);
    }
  }
  useEffect(() => {
    if (!session) return;
    let active = true;
    D([]);
    const refresh = async () => {
      try {
        const path =
          page === "Providers"
            ? "/providers"
            : page === "Users"
              ? "/users"
              : "/requests";
        const rows = await (path === "/providers"
          ? getProvidersAPI()
          : path === "/users"
            ? getUsersAPI()
            : getRequestsAPI());
        if (active) D(rows);
      } catch (e) {
        if (active) E(e.message);
      }
    };
    refresh();
    const timer = setInterval(refresh, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [page, session]);
  async function submit(e, path, method = "POST") {
    e.preventDefault();
    E("");
    try {
      const b = Object.fromEntries(new FormData(e.target));
      const x =
        path === "/auth/login"
          ? await loginAPI(b)
          : path === "/auth/register"
            ? await registerAPI(b)
            : path === "/profile"
              ? await updateProfileAPI(b)
              : path === "/requests" && method === "POST"
                ? await createRequestAPI(b)
                : await api(path, method, b);
      if (path.startsWith("/auth")) save(x);
      else if (path === "/profile") save({ ...session, user: x });
      else {
        P("Requests");
        load();
      }
      return true;
    } catch (e) {
      E(e.message);
      return false;
    }
  }
  const field = (name, label, type = "text", value) => (
    <label>
      {label}
      <input
        className="form-control"
        name={name}
        type={type}
        defaultValue={value}
        required
      />
    </label>
  );
  const [services, setServices] = useState([]);
  useEffect(() => {
    if (session)
      getCategoriesAPI()
        .then((x) => setServices(x.map((c) => c.name)))
        .catch((e) => E(e.message));
  }, [session]);
  const viewProps = {
    session,
    page,
    P,
    register,
    R,
    data,
    error,
    E,
    query,
    Q,
    api,
    save,
    load,
    submit,
    field,
    services,
  };
  return (
    <div className={`app ${session?.user.role === "user" ? "user-app" : ""} ${!session ? "auth-app" : ""}`}>
      {session && <Sidebar {...viewProps} />}
      <main>
        {session?.user.role === "user" && !loading && (
          <div className="uc-topbar">
            <button className="uc-brand" onClick={() => P("Home")} aria-label="Near-Fix home">
              <span className="uc-brand-mark">NF</span><span>NEAR-<br />FIX</span>
            </button>
            <button className="uc-top-icon" onClick={() => P("Requests")} aria-label="My requests" title="My requests"><UiIcon name="cart" /></button>
            <button className="uc-top-icon user" onClick={() => P("Profile")} aria-label="Profile" title="Profile"><UiIcon name="user" /></button>
          </div>
        )}
        {session && session.user.role !== "user" && !loading && (
          <div className="portal-header">
            <div className="heading">
              <small>{session.user.role.toUpperCase()} PORTAL</small>
              <h1>{page === "Home" ? "Dashboard" : page}</h1>
            </div>
          </div>
        )}
        {session?.user.role === "user" && page !== "Home" && !loading && (
          <section className="page-intro">
            <p className="page-eyebrow">NEAR-FIX SERVICES</p>
            <h1>{page === "New request" ? "Request a service" : page}</h1>
            <p>{
              page === "Providers" ? "Find trusted professionals for your next repair." :
              page === "Requests" ? "Track updates, estimates, and upcoming service visits." :
              page === "Profile" ? "Manage your contact details and service location." :
              page === "Feedback" ? "Share feedback about a completed service or report a concern." :
              "Tell us what needs fixing and where you need help."
            }</p>
          </section>
        )}
        {error && (
          <div role="alert" className="alert alert-danger">
            {error}
          </div>
        )}
        {loading ? (
          <Preloader />
        ) : (
          <Routes>
            <Route
              path="/"
              element={
                <Navigate
                  to={
                    session ? "/" + session.user.role + "/dashboard" : "/login"
                  }
                  replace
                />
              }
            />
            {["/login", "/signup"].map((path) => (
              <Route
                key={path}
                path={path}
                element={
                  session ? (
                    <Navigate
                      to={"/" + session.user.role + "/dashboard"}
                      replace
                    />
                  ) : (
                    <AuthPage {...viewProps} />
                  )
                }
              />
            ))}
            {[
              ["user", "dashboard", HomePage],
              ["user", "providers", ProvidersPage],
              ["user", "new-request", NewRequestPage],
              ["admin", "dashboard", AdminDashboard],
              ["admin", "users", UsersPage],
              ["admin", "categories", CategoriesPage],
              ["provider", "dashboard", ProviderDashboard],
              ...["user", "admin", "provider"].flatMap((role) => [
                [role, "requests", RequestsPage],
                [role, "profile", ProfilePage],
              ]),
              ...["user", "admin"].map((role) => [
                role,
                "feedback",
                FeedbackPage,
              ]),
            ].map(([role, slug, Component]) => (
              <Route
                key={role + slug}
                path={"/" + role + "/" + slug}
                element={
                  <ProtectedRoute roles={[role]}>
                    <Component {...viewProps} />
                  </ProtectedRoute>
                }
              />
            ))}
            <Route
              path="*"
              element={
                <section className="panel">
                  <h1>Page not found</h1>
                  <button onClick={() => navigate("/")}>Return home</button>
                </section>
              }
            />
          </Routes>
        )}
      </main>
    </div>
  );
}
