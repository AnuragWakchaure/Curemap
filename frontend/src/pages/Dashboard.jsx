import React, { useEffect, useState } from "react";
// import API from "../api/axios";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, 
  PieChart, Pie, Cell, CartesianGrid 
} from "recharts";

// --- FIX ---
// Removed `react-icons/fi` and `react-spinners/ClipLoader` imports.
// Replaced them with inline SVGs to guarantee they render without build errors.

// --- INLINE SVG COMPONENTS ---
const IconHome = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-700 text-2xl"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
);
const IconProcedures = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
);
const IconChartPie = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8.11 2.99"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>
);
const IconBarChart = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>
);
const IconDatabase = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>
);
const LoadingSpinner = () => (
  <div className="flex h-[80vh] items-center justify-center text-indigo-600 gap-2">
    <svg className="animate-spin h-6 w-6 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
    </svg>
    <span className="font-medium text-slate-600">Loading Analytics...</span>
  </div>
);
// ------------------------------

// Mock API for demonstration
const API = { 
  get: (url) => new Promise((res) => setTimeout(() => {
    if (url === '/predictions') {
      res({ data: [
        { _id: '1', result: { label: 'Sensitive', prob: 0.9 }, createdAt: new Date().toISOString() },
        { _id: '2', result: { label: 'Resistant', prob: 0.75 }, createdAt: new Date().toISOString() },
        { _id: '3', result: { label: 'Sensitive', prob: 0.85 }, createdAt: new Date().toISOString() },
      ]});
    } else {
      res({ data: [
        { _id: 'ds1', originalName: 'TCGA Breast Cancer (BRCA)', rows: 500, createdAt: new Date().toISOString() },
        { _id: 'ds2', originalName: 'Lung Cancer Cohort', rows: 230, createdAt: new Date().toISOString() },
      ]});
    }
  }, 1000))
};

// Color Palette (Matches Landing.jsx)
const COLORS = {
  sensitive: '#16a34a', // Green-600 (Success)
  resistant: '#ef4444', // Red-500 (Danger)
  primary: '#4f46e5',   // Indigo-600
};

export default function Dashboard() {
  const [preds, setPreds] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- 1. DATA FETCHING ---
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [p, d] = await Promise.all([
          API.get('/predictions').catch(() => ({ data: [] })),
          API.get('/datasets').catch(() => ({ data: [] }))
        ]);
        setPreds(p.data || []);
        setDatasets(d.data || []);
      } catch (e) {
        console.error("Dashboard data fetch failed", e);
      }
      setLoading(false);
    })();
  }, []);

  // --- 2. METRIC CALCULATIONS ---
  const total = preds.length;
  
  const avgProb = total 
    ? (preds.reduce((a, b) => a + (b.result?.prob || 0), 0) / total * 100).toFixed(1) 
    : '0.0';

  const classCounts = preds.reduce((acc, p) => {
    const label = p.result?.label || 'Unknown';
    acc[label] = (acc[label] || 0) + 1;
    return acc;
  }, { Sensitive: 0, Resistant: 0 });

  const sensitivityRate = total 
    ? ((classCounts['Sensitive'] / total) * 100).toFixed(1) 
    : '0.0';

  const pieData = [
    { name: 'Sensitive', value: classCounts['Sensitive'] },
    { name: 'Resistant', value: classCounts['Resistant'] }
  ];

  const timeSeries = preds.slice(0, 10).reverse().map((p, i) => ({
    name: `Case ${i + 1}`,
    confidence: (p.result?.prob || 0) * 100
  }));

  // --- 3. LOADING STATE ---
  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      
      {/* --- HEADER SECTION --- */}
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-indigo-100 p-3 rounded-full">
            <IconHome />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 text-sm">Overview of Model Performance & Patient Cohorts</p>
        </div>
      </div>

      {/* --- KEY METRICS GRID --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        {/* Card 1: Total Analysis */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">Total Patients</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-1">{total}</h2>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
            <IconProcedures />
          </div>
        </div>

        {/* Card 2: Sensitivity Rate */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">Sensitivity Rate</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-1">{sensitivityRate}%</h2>
            <p className="text-xs text-green-600 mt-1">Responders to treatment</p>
          </div>
          <div className="bg-green-50 p-3 rounded-lg text-green-600">
            <IconChartPie />
          </div>
        </div>

        {/* Card 3: Avg Confidence */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">Model Confidence</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-1">{avgProb}%</h2>
            <p className="text-xs text-slate-400 mt-1">Avg. Prediction Probability</p>
          </div>
          <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600">
            <IconBarChart />
          </div>
        </div>
      </div>

      {/* --- CHARTS ROW --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Chart 1: Confidence Trend */}
        <div className="col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="flex items-center gap-2 font-semibold text-lg mb-6 text-slate-700">
            <IconBarChart /> Confidence Trend (Last 10 Cases)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeries}>
                <defs>
                  <linearGradient id="colorConf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" hide />
                <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="confidence" 
                  stroke={COLORS.primary}
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorConf)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Ratio Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="flex items-center gap-2 font-semibold text-lg mb-6 text-slate-700">
            <IconChartPie /> Response Ratio
          </h2>
          <div className="h-52 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={pieData} 
                  dataKey="value" 
                  innerRadius={60} 
                  outerRadius={80} 
                  paddingAngle={5}
                >
                  <Cell key="sensitive" fill={COLORS.sensitive} />
                  <Cell key="resistant" fill={COLORS.resistant} />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
               <span className="text-2xl font-bold text-slate-400 opacity-20">N={total}</span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <span className="w-3 h-3 rounded-full bg-green-600"></span> Sensitive
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <span className="w-3 h-3 rounded-full bg-red-500"></span> Resistant
            </div>
          </div>
        </div>
      </div>

      {/* --- LISTS ROW --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* List 1: Datasets */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="flex items-center gap-2 font-semibold text-lg mb-4 text-slate-700">
            <IconDatabase /> Genomic Datasets
          </h2>
          <div className="space-y-3">
            {datasets.length === 0 ? (
               <div className="text-center py-8 text-slate-400 text-sm">No datasets uploaded.</div>
            ) : (
              datasets.slice(0, 5).map(ds => (
                <div key={ds._id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition border border-transparent hover:border-slate-200">
                  <div>
                    <div className="font-medium text-slate-800 text-sm">{ds.originalName}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{ds.rows ? `${ds.rows} samples` : 'Processing...'}</div>
                  </div>
                  <div className="text-xs text-slate-400 font-mono">
                    {new Date(ds.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* List 2: Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="flex items-center gap-2 font-semibold text-lg mb-4 text-slate-700">
            <IconProcedures /> Recent Predictions
          </h2>
          <div className="space-y-0 divide-y divide-slate-100">
            {preds.slice(0, 5).map((p, i) => (
              <div key={p._id || i} className="flex items-center justify-between py-3 hover:bg-slate-50 px-2 rounded transition">
                <div className="flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${
                    p.result?.label === 'Sensitive' ? 'bg-green-500' : 'bg-red-500'
                  }`}></span>
                  <div>
                    <div className="text-sm font-medium text-slate-800">
                      {p.result?.label || 'Unknown'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {p.datasetName ? 'Batch Analysis' : 'Single Patient'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-slate-700">
                    {((p.result?.prob || 0) * 100).toFixed(1)}%
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase">Confidence</div>
                </div>
              </div>
            ))}
            {preds.length === 0 && (
               <div className="text-center py-8 text-slate-400 text-sm">No predictions run yet.</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}