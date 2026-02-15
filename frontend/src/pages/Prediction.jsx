import React, { useState } from "react";
// import API from "../api/axios"; // Assuming API is configured elsewhere

// --- FIX ---
// Changed icon library from "react-icons/fa" (Font Awesome) to "react-icons/fi" (Feather)
// as "fi" is used in your original Landing.jsx file and is more likely to be resolved.
import { FiCpu, FiUser, FiPackage, FiFileText } from "react-icons/fi"; 

// Mock API for demonstration
const API = { post: (url, data) => new Promise((res) => setTimeout(() => res({ data: {
    label: "Sensitive",
    prob: 0.897,
    shap: { "Gene_TP53": 0.45, "Age": -0.12, "Drug_Structure": 0.33, "Gene_EGFR": -0.2 }
}}), 1500))};

// --- FIX ---
// Replaced "react-spinners/ClipLoader" with a simple "Loading..." text
// to avoid the dependency resolution error.
const LoadingSpinner = () => (
    <div className="flex items-center gap-2">
        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
        Running Analysis...
    </div>
);


export default function Prediction() {
  // 1. CLINICAL INPUTS (Context Vector)
  const [patientData, setPatientData] = useState({
    age: "55",
    gender: "0", // 0: Female, 1: Male
    tumor_stage: "2", // 1, 2, 3, 4
  });

  // 2. DRUG INPUT (Target Vector)
  const [selectedDrug, setSelectedDrug] = useState("");
  const [customSmiles, setCustomSmiles] = useState("");

  // 3. OMICS INPUT (Biological Vector - Input for Autoencoder)
  const [omicsFile, setOmicsFile] = useState(null);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Pre-defined drugs for the "Repurposing" Demo
  const commonDrugs = [
    { name: "Cisplatin (Lung/Testicular)", smiles: "N.N.Cl[Pt]Cl" },
    { name: "Doxorubicin (Breast/Chemo)", smiles: "COC1=C(C(O)=C2C(=C1)C(=O)C3=C(C2=O)C(OCC(=O)CO)(OC4CC(N)C(O)C(C)O4)C3)O" },
    { name: "Paclitaxel (Ovarian)", smiles: "CC1=C2C(C(=O)C3(C(CC4C(C3C(C(C2(C)C)(CC1OC(=O)C(C(C5=CC=CC=C5)NC(=O)C6=CC=CC=C6)O)O)OC(=O)C7=CC=CC=C7)(CO4)OC(=O)C)O)C)OC(=O)C" },
    { name: "Custom Drug (Enter SMILES)", smiles: "CUSTOM" }
  ];

  const handleFileChange = (e) => {
    setOmicsFile(e.target.files[0]);
  };

  const run = async () => {
    if (!omicsFile) {
      alert("Please upload the Patient Omics CSV file (Gene Expression Data).");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("age", patientData.age);
      formData.append("gender", patientData.gender);
      formData.append("tumor_stage", patientData.tumor_stage);
      const drugPayload = selectedDrug === "CUSTOM" ? customSmiles : selectedDrug;
      formData.append("drug_smiles", drugPayload);
      formData.append("omics_file", omicsFile);

      const r = await API.post("/predict-hybrid", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResult(r.data);
    } catch (err) {
      alert("Prediction failed: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <FiCpu className="text-indigo-600 text-3xl" /> {/* Changed Icon */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">CureMap Precision Prediction</h1>
          <p className="text-slate-600 text-sm">Hybrid Autoencoder + Random Forest Inference Engine</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* LEFT COLUMN: INPUT FORM */}
        <div className="space-y-6">
          
          {/* Card 1: Patient Clinical Profile */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="flex items-center gap-2 font-semibold text-lg mb-4 text-slate-700">
              <FiUser /> Patient Clinical Profile {/* Changed Icon */}
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600">Age</label>
                <input
                  type="number"
                  className="w-full border rounded p-2 mt-1 border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={patientData.age}
                  onChange={(e) => setPatientData({...patientData, age: e.target.value})}
                  placeholder="e.g. 45"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600">Gender</label>
                <select
                  className="w-full border rounded p-2 mt-1 border-slate-300"
                  value={patientData.gender}
                  onChange={(e) => setPatientData({...patientData, gender: e.target.value})}
                >
                  <option value="0">Female</option>
                  <option value="1">Male</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-600">Tumor Stage</label>
                <select
                  className="w-full border rounded p-2 mt-1 border-slate-300"
                  value={patientData.tumor_stage}
                  onChange={(e) => setPatientData({...patientData, tumor_stage: e.target.value})}
                >
                  <option value="1">Stage I</option>
                  <option value="2">Stage II</option>
                  <option value="3">Stage III</option>
                  <option value="4">Stage IV</option>
                </select>
              </div>
            </div>
          </div>

          {/* Card 2: Drug Selection */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="flex items-center gap-2 font-semibold text-lg mb-4 text-slate-700">
              <FiPackage /> Therapeutic Candidate {/* Changed Icon */}
            </h2>
            <label className="block text-sm font-medium text-slate-600">Select Drug to Test</label>
            <select
              className="w-full border rounded p-2 mt-1 mb-3 border-slate-300"
              value={selectedDrug}
              onChange={(e) => setSelectedDrug(e.target.value)}
            >
              <option value="">-- Select a Drug --</option>
              {commonDrugs.map((d, i) => (
                <option key={i} value={d.smiles}>{d.name}</option>
              ))}
            </select>

            {selectedDrug === "CUSTOM" && (
              <div>
                <label className="block text-sm font-medium text-slate-600">Enter Drug SMILES Code</label>
                <textarea
                  className="w-full border rounded p-2 mt-1 text-xs font-mono h-20 border-slate-300"
                  value={customSmiles}
                  onChange={(e) => setCustomSmiles(e.target.value)}
                  placeholder="C1=CC=..."
                />
              </div>
            )}
          </div>

          {/* Card 3: Omics Upload */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="flex items-center gap-2 font-semibold text-lg mb-4 text-slate-700">
              <FiFileText /> Genomic Data (NGS) {/* Changed Icon */}
            </h2>
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center bg-slate-50 hover:bg-slate-100 transition">
              <input type="file" accept=".csv" onChange={handleFileChange} className="hidden" id="omicsUpload" />
              <label htmlFor="omicsUpload" className="cursor-pointer block">
                <span className="text-indigo-600 font-medium">Click to Upload CSV</span>
                <p className="text-xs text-slate-500 mt-1">Requires Gene Expression (RNA-seq) Data</p>
                {omicsFile && <p className="text-sm text-green-600 font-bold mt-2">Selected: {omicsFile.name}</p>}
              </label>
            </div>
          </div>

          <button
            onClick={run}
            disabled={loading}
            className="w-full bg-indigo-600 text-white text-lg font-semibold py-3 rounded-lg hover:bg-indigo-500 transition shadow-lg flex justify-center items-center gap-2 disabled:bg-slate-300"
          >
            {loading ? <LoadingSpinner /> : "Run Precision Analysis"}
          </button>
        </div>

        {/* RIGHT COLUMN: RESULTS */}
        <div className="space-y-6">
          {!result ? (
            <div className="h-full bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center text-slate-400 min-h-[400px]">
              <FiCpu className="text-6xl mb-4 opacity-20" /> {/* Changed Icon */}
              <p>Awaiting Patient Data...</p>
            </div>
          ) : (
            <div className="animate-fade-in space-y-6">
              
              {/* Main Prediction Card */}
              <div className="bg-white rounded-xl shadow-md border-l-8 border-l-indigo-500 overflow-hidden">
                <div className="p-6">
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide">Predicted Response</h3>
                  
                  <div className="flex justify-between items-end mt-2">
                    <h1 className={`text-5xl font-bold ${result.label === 'Sensitive' ? 'text-green-600' : 'text-red-500'}`}>
                      {result.label}
                    </h1>
                    <div className="text-right">
                      <span className="text-3xl font-bold text-slate-800">{(result.prob * 100).toFixed(1)}%</span>
                      <p className="text-sm text-slate-500">Confidence Score</p>
                    </div>
                  </div>

                  {/* Confidence Bar */}
                  <div className="w-full bg-slate-200 rounded-full h-4 mt-6">
                    <div
                      className={`h-4 rounded-full transition-all duration-1000 ${result.label === 'Sensitive' ? 'bg-green-500' : 'bg-red-500'}`}
                      style={{ width: `${result.prob * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-mono">Model: Hybrid_RF_AutoEnc_v1.2</span>
                  <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded">Autoencoder Features: Active</span>
                </div>
              </div>

              {/* Explainability (SHAP) */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-800 mb-4 border-b pb-2">
                  Biomarker Contribution (SHAP Analysis)
                </h3>
                <p className="text-sm text-slate-600 mb-4">
                  The following features (Genes/Clinical factors) had the highest impact on this decision:
                </p>
                
                <div className="space-y-3">
                  {Object.entries(result.shap || {}).slice(0, 6).map(([feature, value], idx) => (
                    <div key={idx} className="flex items-center text-sm">
                      <div className="w-32 font-medium text-slate-700 truncate" title={feature}>{feature}</div>
                      <div className="flex-1 mx-3 h-2 bg-slate-100 rounded-full overflow-hidden flex">
                         {/* Visualizing Positive vs Negative SHAP impact */}
                         <div className="w-1/2 flex justify-end">
                            {value < 0 && (
                                <div className="h-full bg-red-400 rounded-l-full" style={{ width: `${Math.min(Math.abs(value) * 100, 100)}%` }}></div>
                            )}
                         </div>
                         <div className="w-1/2 flex justify-start">
                            {value > 0 && (
                                <div className="h-full bg-indigo-400 rounded-r-full" style={{ width: `${Math.min(Math.abs(value) * 100, 100)}%` }}></div>
                            )}
                         </div>
                      </div>
                      <div className="w-16 text-right font-mono text-slate-500">{Number(value).toFixed(3)}</div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}