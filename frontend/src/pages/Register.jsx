import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [institution, setInstitution] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post("/auth/register", { name, email, password, institution });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      nav("/app/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-cure-50 flex items-center">
      <div className="max-w-3xl mx-auto w-full p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="hidden md:flex flex-col justify-center p-8 rounded-2xl bg-cure-600 text-white shadow-lg">
          <h2 className="text-3xl font-bold">Create your CureMap account</h2>
          <p className="mt-4 text-white/90">Join researchers and clinicians testing predictive models with explainability.</p>
          <ul className="mt-6 text-sm space-y-2">
            <li>• Secure dataset uploads</li>
            <li>• Model-agnostic prediction</li>
            <li>• SHAP explanations</li>
          </ul>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <div className="mb-4">
            <h3 className="text-xl font-semibold">Create account</h3>
            <div className="text-sm text-gray-500">Already have an account? <Link to="/login" className="text-cure-600">Sign in</Link></div>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Full name</label>
              <input required value={name} onChange={e=>setName(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
            </div>

            <div>
              <label className="text-sm font-medium">Email</label>
              <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
            </div>

            <div>
              <label className="text-sm font-medium">Password</label>
              <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
            </div>

            <div>
              <label className="text-sm font-medium">Institution (optional)</label>
              <input value={institution} onChange={e=>setInstitution(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
            </div>

            <button className="w-full py-2 rounded bg-cure-600 text-white">
              {loading ? 'Creating...' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
