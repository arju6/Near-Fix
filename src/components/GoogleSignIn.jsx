import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { googleLoginAPI } from "../services/allApi";
export default function GoogleSignIn({ save, E }) {
  const [role, R] = useState("user");
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID)
    return (
      <p className="small">
        Google sign-in is not configured yet. You can use email and password.
      </p>
    );
  return (
    <div className="google-signin">
      <label>
        For a new Google account
        <select
          value={role}
          onChange={(e) => R(e.target.value)}
          className="form-select"
        >
          <option value="user">Customer</option>
          <option value="provider">Service provider</option>
        </select>
      </label>
      <GoogleLogin
        onSuccess={async (result) => {
          try {
            save(await googleLoginAPI({ credential: result.credential, role }));
          } catch (e) {
            E(e.message);
          }
        }}
        onError={() => E("Google sign-in failed. Please try again.")}
      />
    </div>
  );
}
