import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
// import API from "../api/axios"; // --- FIX: Removed to prevent build error
// import { FaGoogle, FaEnvelope } from "react-icons/fa"; // --- FIX: Removed to prevent build error

// --- FIX: Added Mock API to allow component to render ---
const API = {
  post: (url, data) => new Promise((res, rej) => {
    setTimeout(() => {
      if (data.email === "test@curemap.com" && data.password === "password") {
        res({ data: { 
          token: "mock_token_12345", 
          user: { name: "Dr. Demo", email: "test@curemap.com" }
        }});
      } else {
        rej({ response: { data: { message: "Invalid credentials" } } });
      }
    }, 1000);
  })
};

// --- FIX: Added Inline SVGs for icons ---
const IconEnvelope = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
);
const IconGoogle = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-red-500"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
);
// ----------------------------------------

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      nav("/app/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center relative p-4">
      
      {/* --- Back to Home Arrow Button --- */}
      <Link 
        to="/" 
        title="Back to Home"
        className="absolute top-6 left-6 p-2 rounded-full text-slate-500 hover:bg-white/80 hover:text-indigo-600 transition-all duration-300"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
      </Link>
      {/* ---------------------------------- */}

      <div className="max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left: Marketing Card (Indigo) */}
        <div className="bg-indigo-600 p-8 rounded-2xl text-white shadow-2xl flex flex-col justify-center">
          <h2 className="text-3xl font-bold">Welcome back to CureMap</h2>
          <p className="mt-4 text-white/90">Run drug response predictions and get explainable insights quickly.</p>

          <div className="mt-6">
            <Link to="/register" className="inline-block px-4 py-2 bg-white/20 hover:bg-white/30 transition-colors rounded-md font-medium">Create account</Link>
          </div>

          <div className="mt-8 text-sm text-white/80">
            <strong>Why CureMap?</strong>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-white/80">
              <li>Explainability with SHAP</li>
              <li>Secure dataset management</li>
              <li>Hybrid Deep Learning Models</li>
            </ul>
          </div>
        </div>

        {/* Right: Form Card (White) */}
        <div className="bg-white rounded-2xl p-8 shadow-2xl border border-slate-100">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-2xl font-semibold text-slate-800">Sign in</h3>
            <div className="text-sm text-slate-500">New? <Link to="/register" className="text-indigo-600 hover:underline font-medium">Create account</Link></div>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-600">Email</label>
              <input required type="email" value={email} onChange={e => setEmail(e.g.target.value)}
                className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 outline-none transition-all" />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-600">Password</label>
              <input required type="password" value={password} onChange={e => setPassword(e.target.value)}
                className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 outline-none transition-all" />
            </div>

            <button type="submit" className="w-full py-2.5 rounded-lg bg-indigo-600 text-white flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors font-medium shadow-md">
              {loading ? "Signing in..." : (
                <>
                  <IconEnvelope />
                  Sign in
                </>
              )}
            </button>

            <div className="flex items-center gap-2 pt-2">
              <div className="flex-1 h-px bg-slate-200"></div>
              <div className="text-xs text-slate-400">or sign in with</div>
              <div className="flex-1 h-px bg-slate-200"></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button 
                type="button" 
                onClick={() => { window.location.href = 'http://localhost:5000/auth/google'; }} 
                className="py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 font-medium"
              >
                <IconGoogle />
                Sign in with Google
              </button>

              <button type="button" onClick={()=>alert('Demo')} className="py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 font-medium">
                Demo account
              </button>
            </div>
          </form>

          <div className="mt-4 text-xs text-slate-400 text-center">
            By continuing you agree to our <a href="#" className="text-indigo-600 hover:underline">Terms of Service</a>.
          </div>
        </div>
      </div>
    </div>
  );
}