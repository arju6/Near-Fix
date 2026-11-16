import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "./context/RouterGuardContext";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import App from "./App";
const tree = (
  <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);
createRoot(document.getElementById("root")).render(
  import.meta.env.VITE_GOOGLE_CLIENT_ID ? (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      {tree}
    </GoogleOAuthProvider>
  ) : (
    tree
  ),
);
