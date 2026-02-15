import React, { useEffect, useState } from "react";
// import API from "../api/axios"; // Removed to fix build error

// --- FIX: Mock API for demonstration ---
const mockUser = {
  _id: "user123",
  name: "Dr. Anurag Wakchaure",
  firstName: "Anurag",
  lastName: "Wakchaure",
  email: "anurag.w@curemap.ai",
  avatar: "https://placehold.co/100x100/e0e7ff/4f46e5?text=AW",
  institution: "Amrutvahini College of Engineering",
  role: "Researcher",
  bio: "Final year Information Technology student focused on building hybrid deep learning models for applications in precision oncology.",
  phone: "+91 12345 67890",
  country: "India",
  city: "Sangamner",
  postalCode: "422608",
};

const API = {
  get: (url) => new Promise((res) => setTimeout(() => res({ data: mockUser }), 500)),
  put: (url, payload) => new Promise((res) => setTimeout(() => {
    // Merge new payload with mock user and return it
    const updatedUser = { ...mockUser, ...payload };
    res({ data: updatedUser });
  }, 500)),
};
// ------------------------------------

// --- FIX: Inline SVG Icons ---
const IconUser = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-700 text-2xl"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
);
const IconEdit = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
);
const IconSave = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
);
const IconCancel = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);
const IconBriefcase = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
);
const IconMapPin = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
);
// ------------------------------

const DEFAULT_IMG = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

export default function Profile() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState({});
  const [personalEdit, setPersonalEdit] = useState(false);
  const [addressEdit, setAddressEdit] = useState(false);
  const [form, setForm] = useState({});

  // load profile
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await API.get("/users/me");
        if (mounted) {
          setUser(res.data);
          setForm(res.data);
        }
      } catch (err) {
        console.error(err);
        try {
          const local = JSON.parse(localStorage.getItem("user") || "{}");
          setUser(local);
          setForm(local);
        } catch {}
      } finally {
        setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  const onChange = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const savePersonal = async () => {
    try {
      const payload = {
        name: `${form.firstName} ${form.lastName}`.trim(),
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        bio: form.bio,
        institution: form.institution,
        avatar: form.avatar,
      };
      const res = await API.put("/users/me", payload);
      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data)); // Sync local storage
      setPersonalEdit(false);
    } catch (err) {
      console.error(err);
      alert("Failed to save personal information.");
    }
  };

  const saveAddress = async () => {
    try {
      const payload = {
        country: form.country,
        city: form.city,
        postalCode: form.postalCode,
      };
      const res = await API.put("/users/me", payload);
      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data)); // Sync local storage
      setAddressEdit(false);
    } catch (err) {
      console.error(err);
      alert("Failed to save address information.");
    }
  };

  if (loading) return <div className="p-6">Loading profile…</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* --- Page Header --- */}
      <div className="flex items-center gap-3">
        <div className="bg-indigo-100 p-3 rounded-full">
            <IconUser />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">User Profile</h1>
          <p className="text-slate-600 text-sm">Manage your personal and institutional details.</p>
        </div>
      </div>

      {/* --- Header Card --- */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-100 flex-shrink-0 border-4 border-white shadow-md">
          <img 
            src={form.avatar || DEFAULT_IMG} 
            alt="avatar" 
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = DEFAULT_IMG; }}
          />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h2 className="text-2xl font-bold text-slate-800">{form.name || "Set Your Name"}</h2>
          
          <div className="flex flex-col sm:flex-row gap-x-6 gap-y-2 mt-2 text-sm text-slate-500">
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <IconBriefcase />
              <span>{form.institution || "No institution"}</span>
            </div>
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <IconMapPin />
              <span>{form.city && form.country ? `${form.city}, ${form.country}` : 'No location'}</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => setPersonalEdit(true)} 
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm inline-flex items-center gap-2 font-medium shadow-sm hover:bg-indigo-500 transition"
        >
          <IconEdit /> Edit Profile
        </button>
      </div>

      {/* --- Personal Information Card --- */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-6 border-b border-slate-100 flex items-start justify-between">
          <h3 className="text-lg font-semibold text-slate-800">Personal Information</h3>
          {!personalEdit ? (
            <button onClick={() => setPersonalEdit(true)} className="text-sm text-indigo-600 hover:text-indigo-500 font-medium inline-flex items-center gap-2">
              <IconEdit /> Edit
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button onClick={() => setPersonalEdit(false)} className="px-3 py-1.5 border border-slate-300 text-slate-700 rounded-md inline-flex items-center gap-2 text-sm font-medium hover:bg-slate-50 transition">
                <IconCancel /> Cancel
              </button>
              <button onClick={savePersonal} className="px-3 py-1.5 bg-indigo-600 text-white rounded-md inline-flex items-center gap-2 text-sm font-medium hover:bg-indigo-500 transition shadow-sm">
                <IconSave /> Save
              </button>
            </div>
          )}
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <ProfileField label="First Name" value={form.firstName} edit={personalEdit} onChange={(v) => onChange('firstName', v)} />
          <ProfileField label="Last Name" value={form.lastName} edit={personalEdit} onChange={(v) => onChange('lastName', v)} />
          <ProfileField label="Email Address" value={form.email} isStatic={true} />
          <ProfileField label="Phone" value={form.phone} edit={personalEdit} onChange={(v) => onChange('phone', v)} placeholder="+1 (555) 000-0000" />
          <ProfileField label="Institution" value={form.institution} edit={personalEdit} onChange={(v) => onChange('institution', v)} placeholder="e.g. Stanford University" />
          <ProfileField label="Avatar URL" value={form.avatar} edit={personalEdit} onChange={(v) => onChange('avatar', v)} placeholder="https://..." />
          <ProfileField label="Bio" value={form.bio} edit={personalEdit} onChange={(v) => onChange('bio', v)} type="textarea" className="md:col-span-2" />
        </div>
      </section>

      {/* --- Address Card --- */}
      <section className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-6 border-b border-slate-100 flex items-start justify-between">
          <h3 className="text-lg font-semibold text-slate-800">Address</h3>
          {!addressEdit ? (
            <button onClick={() => setAddressEdit(true)} className="text-sm text-indigo-600 hover:text-indigo-500 font-medium inline-flex items-center gap-2">
              <IconEdit /> Edit
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button onClick={() => setAddressEdit(false)} className="px-3 py-1.5 border border-slate-300 text-slate-700 rounded-md inline-flex items-center gap-2 text-sm font-medium hover:bg-slate-50 transition">
                <IconCancel /> Cancel
              </button>
              <button onClick={saveAddress} className="px-3 py-1.5 bg-indigo-600 text-white rounded-md inline-flex items-center gap-2 text-sm font-medium hover:bg-indigo-500 transition shadow-sm">
                <IconSave /> Save
              </button>
            </div>
          )}
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <ProfileField label="Country" value={form.country} edit={addressEdit} onChange={(v) => onChange('country', v)} placeholder="e.g. United States" />
          <ProfileField label="City / State" value={form.city} edit={addressEdit} onChange={(v) => onChange('city', v)} placeholder="e.g. San Francisco, CA" />
          <ProfileField label="Postal Code" value={form.postalCode} edit={addressEdit} onChange={(v) => onChange('postalCode', v)} placeholder="e.g. 94103" />
        </div>
      </section>
    </div>
  );
}

// --- Helper Component for Fields ---
const ProfileField = ({ label, value, edit, onChange, isStatic, type = "text", placeholder, className = "" }) => {
  const inputStyles = "mt-1 w-full border border-slate-300 rounded-lg p-2.5 text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition";
  
  return (
    <div className={className}>
      <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</label>
      {edit ? (
        type === "textarea" ? (
          <textarea 
            value={value || ''} 
            onChange={e => onChange(e.target.value)} 
            className={inputStyles} 
            rows={4} 
            placeholder={placeholder || `Enter ${label.toLowerCase()}...`}
          />
        ) : (
          <input 
            type={type} 
            value={value || ''} 
            onChange={e => onChange(e.target.value)} 
            className={inputStyles} 
            placeholder={placeholder || `Enter ${label.toLowerCase()}...`}
          />
        )
      ) : (
        <div className={`mt-1 text-sm text-slate-700 ${!value && 'text-slate-400 italic'}`}>
          {value || (isStatic ? "N/A" : "Not set")}
        </div>
      )}
    </div>
  );
};