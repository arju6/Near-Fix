import React from "react";
import UiIcon from "./UiIcon.jsx";
export default function Sidebar({ session, page, P, save }) {
  const role = session?.user.role;
  const links =
    role === "admin"
      ? ["Home", "Users", "Categories", "Requests", "Feedback", "Profile"]
      : role === "provider"
        ? ["Home", "Requests", "Profile"]
        : ["Home", "Providers", "Requests", "Feedback", "Profile"];
  const icons = {
    Home: "home",
    Providers: "search",
    Requests: "clipboard",
    Categories: "grid",
    Feedback: "message",
    Profile: "user",
    Users: "users",
  };
  return (
    <aside>
      <div className="sidebar-brand"><span>NF</span><strong>NEAR-FIX</strong></div>
      <small>
        {role === "admin"
          ? "ADMIN PORTAL"
          : role === "provider"
            ? "SERVICE PROVIDER"
            : "NEARBY HELP. QUICK FIX."}
      </small>
      <nav>
        {(session ? links : []).map((p) => (
          <button
            key={p}
            className={page === p ? "active" : ""}
            onClick={() => P(p)}
          >
            <span className="sidebar-nav-icon"><UiIcon name={icons[p]} size={17} /></span>
            <span>{p === "Home" && role !== "user"
              ? "Dashboard"
              : p === "Requests" && role === "provider"
                ? "Jobs"
                : p === "Users"
                  ? "Users & providers"
                  : p === "Profile" && role === "provider"
                    ? "Service profile"
                    : p}</span>
          </button>
        ))}
      </nav>
      <footer className="sidebar-footer">
        {session && (
          <button
            type="button"
            className="sidebar-signout"
            onClick={() => save(null)}
          >
            Sign out
          </button>
        )}
      </footer>
    </aside>
  );
}
