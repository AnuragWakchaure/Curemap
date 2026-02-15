// src/pages/AuthSuccess.jsx
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { parseJwt } from "../utils/jwt";

export default function AuthSuccess() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      // Save token
      localStorage.setItem("token", token);

      // Decode payload and generate light user object
      const payload = parseJwt(token);
      const user = {
        id: payload?.id || payload?.sub || null,
        name: payload?.name || payload?.given_name || payload?.email?.split('@')[0] || '',
        email: payload?.email || '',
        avatar: payload?.picture || null,
      };

      // Persist user for UI
      localStorage.setItem("user", JSON.stringify(user));

      // Remove token from URL for cleanliness
      const url = new URL(window.location.href);
      url.searchParams.delete("token");
      window.history.replaceState({}, document.title, url.toString());

      // navigate into app
      navigate("/app/dashboard", { replace: true });
    } else {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  return (
    <div className="p-8">
      <h2 className="text-xl font-medium">Signing you in…</h2>
    </div>
  );
}
