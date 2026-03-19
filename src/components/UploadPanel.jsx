// frontend/src/components/UploadPanel.jsx
import React, { useState, useRef } from 'react';
import axios from 'axios';
import { FaCloudUploadAlt, FaFileCsv, FaFilePdf, FaSpinner, FaExchangeAlt } from 'react-icons/fa';

function UploadPanel({ onProcessingStarted, status }) {
    const [file, setFile] = useState(null);
    const [task, setTask] = useState('REFORMAT'); // 'REFORMAT', 'WATERMARK', etc.
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected) {
            setFile(selected);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('task', task);

        try {
            const response = await axios.post('/api/process-file', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.success) {
                onProcessingStarted(response.data.jobId);
                setFile(null);
            }
        } catch (error) {
            alert(error.response?.data?.error || error.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="glass-card">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-xl font-bold text-white mb-1">File Processing Core</h2>
                    <p className="text-slate-500 text-xs">Upload your archives for distributed transformation.</p>
                </div>
            </div>

            <div
                onClick={() => fileInputRef.current?.click()}
                className={`group cursor-pointer border-2 border-dashed rounded-3xl p-12 text-center transition-all ${file
                        ? 'border-emerald-500/50 bg-emerald-500/5'
                        : 'border-white/5 hover:border-indigo-500/30 hover:bg-slate-900/40'
                    }`}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept=".csv,.pdf"
                    onChange={handleFileChange}
                />

                <div className="flex flex-col items-center gap-4">
                    <div className={`p-4 rounded-2xl transition-all ${file ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-900 text-slate-500 group-hover:text-indigo-400'
                        }`}>
                        <FaCloudUploadAlt className="text-4xl" />
                    </div>

                    {file ? (
                        <div>
                            <p className="font-bold text-slate-200">{file.name}</p>
                            <p className="text-xs text-slate-500 mt-1">Ready for segmentation {(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                    ) : (
                        <div>
                            <p className="font-bold text-slate-400 group-hover:text-indigo-400 transition-colors">Select Source File</p>
                            <p className="text-xs text-slate-600 mt-1 uppercase tracking-widest font-bold">PDF • CSV • EXCEL</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 block">Task Operation</label>
                    <select
                        value={task}
                        onChange={(e) => setTask(e.target.value)}
                        className="w-full bg-slate-950 border border-white/5 rounded-xl px-4 py-3 text-slate-300 text-sm focus:outline-none focus:border-indigo-500"
                    >
                        <option value="REFORMAT">CSV_NORMALIZATION</option>
                        <option value="WATERMARK">PDF_WATERMARKING</option>
                        <option value="SECURITY_SCAN">SCAN_PII_LOGS</option>
                    </select>
                </div>

                <div className="flex items-end">
                    <button
                        onClick={handleUpload}
                        disabled={!file || uploading || status === 'processing'}
                        className="w-full btn-primary h-[46px] flex items-center justify-center gap-3"
                    >
                        {uploading ? (
                            <FaSpinner className="animate-spin" />
                        ) : (
                            <>
                                <FaExchangeAlt />
                                Initiate Processing
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default UploadPanel;
