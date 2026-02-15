import React, { useEffect, useState } from "react";
// import API from "../api/axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
  CartesianGrid
} from "recharts";

// --- FIX ---
// Removed `react-icons/fi` and `react-spinners/ClipLoader` imports.
// Replaced them with inline SVGs to guarantee they render without build errors.

// --- INLINE SVG COMPONENTS ---
const IconBarChart = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-700 text-2xl"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>
);
const IconMicroscope = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-4xl text-slate-300 mx-auto mb-4"><path d="M6 18h8"></path><path d="M3 22h18"></path><path d="M14 22a7 7 0 1 0 0-14h-1"></path><path d="M9 14h2"></path><path d="M9 18v-2a4 4 0 0 1 4-4h2"></path><path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"></path></svg>
);
const IconClock = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
);
const IconMicroscopeSmall = () => (
   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600 w-5 h-5"><path d="M6 18h8"></path><path d="M3 22h18"></path><path d="M14 22a7 7 0 1 0 0-14h-1"></path><path d="M9 14h2"></path><path d="M9 18v-2a4 4 0 0 1 4-4h2"></path><path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"></path></svg>
);
const LoadingSpinner = () => (
  <div className="flex items-center justify-center text-indigo-600 gap-2">
    <svg className="animate-spin h-6 w-6 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
    </svg>
    <span className="font-medium text-slate-600">Generating Explanations...</span>
  </div>
);
// ------------------------------

// Mock API for demonstration
const API = { 
  get: (url) => new Promise((res) => setTimeout(() => {
    res({ data: [
      { 
        _id: '1', 
        result: { label: 'Sensitive', prob: 0.9 }, 
        createdAt: new Date().toISOString(), 
        explainability: { "Gene_TP53": 0.45, "Age": -0.12, "Drug_Structure": 0.33, "Gene_EGFR": -0.2 }
      },
      { 
        _id: '2', 
        result: { label: 'Resistant', prob: 0.75 }, 
        createdAt: new Date().toISOString(),
        explainability: { "Gene_BRCA1": -0.3, "Age": -0.2, "Gene_MYC": 0.1, "Tumor_Stage": -0.22 }
      },
    ]});
  }, 1000))
};

export default function Explainable() {
  const [preds, setPreds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    API.get("/predictions")
      .then((r) => setPreds(r.data))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      
      {/* --- HEADER --- */}
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-indigo-100 p-3 rounded-full">
            <IconBarChart />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Explainable AI Insights</h1>
          <p className="text-slate-600 text-sm">Visualizing SHAP values to understand model decision-making.</p>
        </div>
      </div>

      {/* --- EMPTY STATE --- */}
      {preds.length === 0 && (
        <div className="text-center py-20 bg-slate-50 rounded-xl border border-slate-200">
            <IconMicroscope />
            <p className="text-slate-500 font-medium">No predictions available to explain yet.</p>
            <p className="text-sm text-slate-400">Run a prediction to see biomarker analysis here.</p>
        </div>
      )}

      {/* --- PREDICTION CARDS --- */}
      <div className="space-y-8">
        {preds.map((p) => {
          // Process SHAP data: Sort by absolute impact magnitude
          const shapArray = Object.entries(p.explainability || {})
            .map(([key, value]) => ({
              feature: key,
              value: Number(value),
              abs: Math.abs(Number(value))
            }))
            .sort((a, b) => b.abs - a.abs) // Sort by highest impact
            .slice(0, 10); // Top 10 features

          const isSensitive = p.result?.label === 'Sensitive';
          const borderClass = isSensitive ? 'border-l-green-500' : 'border-l-red-500';
          const badgeClass = isSensitive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700';

          return (
            <div
              key={p._id}
              className={`bg-white rounded-xl shadow-sm border border-slate-200 border-l-4 ${borderClass} p-6 transition hover:shadow-md`}
            >
              {/* Card Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-4">
                    <div className={`px-3 py-1 rounded-full text-sm font-bold ${badgeClass}`}>
                        {p.result?.label || "Unknown"}
                    </div>
                    <div className="text-slate-400 text-sm flex items-center gap-1">
                        <IconClock />
                        {new Date(p.createdAt).toLocaleString()}
                    </div>
                </div>
                <div className="mt-2 sm:mt-0 text-right">
                    <div className="text-xs text-slate-400 uppercase tracking-wide">Dataset / Source</div>
                    <div className="font-medium text-slate-700">{p.datasetName || "Single Patient Input"}</div>
                </div>
              </div>

              {/* Interpretation Section */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                
                {/* Left: Text Insight */}
                <div className="lg:col-span-1">
                    <h4 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                        <IconMicroscopeSmall /> Analysis
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
                        The model predicted <strong>{p.result?.label}</strong> with 
                        <strong> {((p.result?.prob || 0) * 100).toFixed(1)}% confidence</strong>.
                    </p>
                    <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <p className="text-xs text-slate-500 font-medium mb-1">Top Biomarker:</p>
                        <p className="text-sm font-mono text-indigo-600 break-all">
                            {shapArray[0]?.feature || "N/A"}
                        </p>
                    </div>
                </div>

                {/* Right: SHAP Chart */}
                <div className="lg:col-span-3" style={{ height: 320 }}>
                  <h4 className="text-sm font-medium text-slate-500 mb-2 text-center">Feature Impact on Prediction (SHAP Values)</h4>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={shapArray}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f3f4f6" />
                      <XAxis type="number" stroke="#9ca3af" fontSize={12} />
                      <YAxis 
                        dataKey="feature" 
                        type="category" 
                        width={100} 
                        stroke="#4b5563" 
                        fontSize={11} 
                        tick={{fill: '#4b5563'}}
                      />
                      <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        cursor={{fill: '#f9fafb'}}
                      />
                      <ReferenceLine x={0} stroke="#9ca3af" />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                        {shapArray.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            // Use Indigo for positive, Red for negative
                            fill={entry.value > 0 ? '#4f46e5' : '#ef4444'} 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-6 mt-2 text-xs text-slate-500">
                    <div className="flex items-center gap-1"><span className="w-2 h-2 bg-red-500 rounded-sm"></span> Pushes towards Resistance</div>
                    <div className="flex items-center gap-1"><span className="w-2 h-2 bg-indigo-600 rounded-sm"></span> Pushes towards Sensitivity</div>
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}