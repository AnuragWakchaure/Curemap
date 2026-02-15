// src/pages/DataUpload.jsx
import React, { useState } from "react";
import API from "../api/axios";
import { ClipLoader } from "react-spinners";
import { FaCloudUploadAlt, FaFileCsv, FaTrash, FaDatabase, FaInfoCircle } from "react-icons/fa";

export default function DataUpload() {
  const [file, setFile] = useState(null);
  const [datasetName, setDatasetName] = useState("");
  const [preview, setPreview] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rowCount, setRowCount] = useState(0);

  const onFile = (f) => {
    if (!f) return;
    setFile(f);
    // Default the name to the filename (without extension) if empty
    if (!datasetName) {
      setDatasetName(f.name.replace(/\.[^/.]+$/, ""));
    }

    // CSV Preview Logic
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const allRows = text.split(/\r?\n/);
      setRowCount(allRows.length - 1); // Approx row count (excluding header)
      
      // Preview first 5 rows
      const rows = allRows.slice(0, 6).map(r => r.split(','));
      setPreview(rows);
    };
    reader.readAsText(f);
  };

  const upload = async () => {
    if (!file) return alert("Please select a file first.");
    if (!datasetName.trim()) return alert("Please provide a name for this dataset.");

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('originalName', datasetName); // Send the clean name to backend

      await API.post('/datasets/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert('Cohort uploaded successfully!');
      // Reset form
      setFile(null);
      setPreview([]);
      setDatasetName("");
      setRowCount(0);
    } catch (e) {
      alert('Upload failed: ' + (e.response?.data?.message || e.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-cyan-100 p-3 rounded-full">
            <FaDatabase className="text-cyan-700 text-2xl" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Ingest Genomic Data</h1>
          <p className="text-gray-500 text-sm">Upload high-dimensional multi-omics CSV files for batch analysis.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT: Upload Card */}
        <div className="lg:col-span-2 space-y-6">
            
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            {/* Dataset Name Input */}
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Cohort / Dataset Name</label>
                <input 
                    type="text" 
                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-cyan-500 outline-none transition"
                    placeholder="e.g. Lung Cancer Study - Batch A"
                    value={datasetName}
                    onChange={(e) => setDatasetName(e.target.value)}
                />
            </div>

            {/* Drop Zone */}
            {!file ? (
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center bg-gray-50 hover:bg-gray-100 transition-colors group">
                    <input 
                        id="file" 
                        type="file" 
                        accept=".csv" 
                        className="hidden" 
                        onChange={e => onFile(e.target.files[0])}
                    />
                    <label htmlFor="file" className="cursor-pointer flex flex-col items-center justify-center">
                        <FaCloudUploadAlt className="text-5xl text-gray-400 group-hover:text-cyan-600 transition-colors mb-4" />
                        <span className="text-lg font-medium text-gray-700">Click to Upload CSV</span>
                        <span className="text-sm text-gray-500 mt-2">Max file size: 50MB</span>
                    </label>
                </div>
            ) : (
                // File Selected View
                <div className="border border-cyan-200 bg-cyan-50 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <FaFileCsv className="text-4xl text-green-600" />
                        <div>
                            <div className="font-bold text-gray-800">{file.name}</div>
                            <div className="text-xs text-gray-500">
                                {(file.size / 1024).toFixed(1)} KB • Approx {rowCount} Samples
                            </div>
                        </div>
                    </div>
                    <button 
                        onClick={() => { setFile(null); setPreview([]); setDatasetName(""); }}
                        className="text-gray-400 hover:text-red-500 transition"
                    >
                        <FaTrash size={18} />
                    </button>
                </div>
            )}

            {/* Action Buttons */}
            <div className="mt-6 flex justify-end">
                <button 
                    onClick={upload} 
                    disabled={loading || !file}
                    className={`
                        px-6 py-2.5 rounded-lg font-semibold text-white flex items-center gap-2 shadow-md transition-all
                        ${loading || !file ? 'bg-gray-300 cursor-not-allowed' : 'bg-[#0891b2] hover:bg-cyan-700 hover:shadow-lg'}
                    `}
                >
                    {loading ? <ClipLoader size={20} color="#fff" /> : <><FaCloudUploadAlt /> Upload to Repository</>}
                </button>
            </div>
          </div>

          {/* CSV Preview Table */}
          {preview.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <h3 className="font-semibold text-gray-700">Data Preview (First 5 Rows)</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-600">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                {preview[0].map((h, i) => (
                                    <th key={i} className="px-4 py-3 whitespace-nowrap border-b">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {preview.slice(1).map((row, i) => (
                                <tr key={i} className="hover:bg-gray-50 border-b last:border-0">
                                    {row.map((c, j) => (
                                        <td key={j} className="px-4 py-2 whitespace-nowrap font-mono text-xs">{c}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
          )}
        </div>

        {/* RIGHT: Info / Instructions */}
        <div className="space-y-6">
            <div className="bg-blue-50 rounded-xl p-6 border border-blue-100 text-blue-900">
                <h3 className="font-bold flex items-center gap-2 mb-3">
                    <FaInfoCircle /> Formatting Guide
                </h3>
                <p className="text-sm mb-4 opacity-90">
                    Ensure your data meets the Autoencoder input requirements for accurate feature extraction.
                </p>
                <ul className="text-sm space-y-2 list-disc pl-4 opacity-80">
                    <li><strong>Format:</strong> CSV (Comma Separated Values)</li>
                    <li><strong>Rows:</strong> Patient Samples / Cell Lines</li>
                    <li><strong>Columns:</strong> Gene Expressions (Float values)</li>
                    <li><strong>Normalization:</strong> Raw counts or TPM preferred. System will auto-scale.</li>
                </ul>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-700 mb-3">Privacy Note</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                    Uploaded data is processed in a secure, HIPAA-compliant environment. 
                    Direct identifiers should be removed prior to upload. 
                    Data is used solely for the session and feature extraction.
                </p>
            </div>
        </div>

      </div>
    </div>
  );
}