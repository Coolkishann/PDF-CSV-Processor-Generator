// frontend/src/components/GenerationPanel.jsx
import React, { useState } from 'react';
import { FaDownload, FaSpinner, FaCheckCircle, FaTimesCircle, FaFilePdf, FaFileCsv } from 'react-icons/fa';

function GenerationPanel({ onGenerate, generationStatus, onDownload, maxRows, minimal = false }) {
  const [rowCount, setRowCount] = useState(1000);
  const [customRows, setCustomRows] = useState('');
  const [format, setFormat] = useState('csv'); // 'csv' or 'pdf'

  const handleGenerate = () => {
    const rows = customRows || rowCount;
    if (rows > maxRows) {
      alert(`Maximum ${maxRows.toLocaleString()} rows allowed`);
      return;
    }
    if (rows < 1) {
      alert('Please enter at least 1 row');
      return;
    }

    onGenerate(rows, format);
  };

  const handleQuickSelect = (count) => {
    setRowCount(count);
    setCustomRows('');
  };

  const formatNumber = (num) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  const renderValue = (value) => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string' || typeof value === 'number') return value;
    return JSON.stringify(value);
  };

  const isProcessing = generationStatus?.status === 'processing' || generationStatus?.status === 'starting';

  return (
    <div className="glass-card">
      {!minimal && (
        <>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-white mb-1">Execution Engine</h2>
              <p className="text-slate-500 text-xs">Configure the scale and format of your data processing.</p>
            </div>
          </div>

          <div className="mb-8">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4 block">
              Target Format
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setFormat('csv')}
                className={`flex items-center justify-center gap-3 p-4 rounded-2xl border transition-all duration-300 ${format === 'csv'
                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400'
                  : 'bg-slate-950/50 border-white/5 text-slate-500 hover:border-white/10'
                  }`}
              >
                <FaFileCsv className="text-xl" />
                <span className="font-bold">CSV Data</span>
              </button>
              <button
                onClick={() => setFormat('pdf')}
                className={`flex items-center justify-center gap-3 p-4 rounded-2xl border transition-all duration-300 ${format === 'pdf'
                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400'
                  : 'bg-slate-950/50 border-white/5 text-slate-500 hover:border-white/10'
                  }`}
              >
                <FaFilePdf className="text-xl" />
                <span className="font-bold">PDF Report</span>
              </button>
            </div>
          </div>

          <div className="mb-8">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4 block">
              Row Count
            </label>

            <div className="grid grid-cols-4 gap-3 mb-4">
              {[1000, 5000, 10000, 50000].map(count => (
                <button
                  key={count}
                  onClick={() => handleQuickSelect(count)}
                  className={`py-2.5 rounded-xl font-bold text-xs transition-all duration-300 ${rowCount === count && !customRows
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-slate-950/50 text-slate-400 border border-white/5 hover:border-white/20'
                    }`}
                >
                  {formatNumber(count)}
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <input
                type="number"
                value={customRows}
                onChange={(e) => {
                  setCustomRows(e.target.value);
                  if (e.target.value) setRowCount(parseInt(e.target.value) || 0);
                }}
                placeholder={`Custom count (max ${formatNumber(maxRows)})`}
                className="input-field text-sm"
                min="1"
                max={maxRows}
              />
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isProcessing}
            className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all duration-500 mb-8 ${isProcessing
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
              : 'bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-[0_0_30px_rgba(79,70,229,0.3)]'
              }`}
          >
            {isProcessing ? (
              <>
                <FaSpinner className="animate-spin text-lg" />
                Executing Distributed Tasks...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Trigger Processing Flow
              </>
            )}
          </button>
        </>
      )}

      {/* Status Display */}
      {generationStatus && (
        <div className={`rounded-2xl p-6 border transition-all duration-500 ${generationStatus.status === 'completed'
          ? 'bg-emerald-500/5 border-emerald-500/20'
          : generationStatus.status === 'failed'
            ? 'bg-rose-500/5 border-rose-500/20'
            : 'bg-white/5 border-white/10 animate-pulse'
          }`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {generationStatus.status === 'completed' ? (
                <FaCheckCircle className="text-emerald-400 text-xl" />
              ) : generationStatus.status === 'failed' ? (
                <FaTimesCircle className="text-rose-400 text-xl" />
              ) : (
                <FaSpinner className="animate-spin text-indigo-400 text-xl" />
              )}
              <div>
                <span className="block text-xs font-bold uppercase tracking-widest text-slate-400">Status</span>
                <span className="font-bold text-white capitalize text-sm">
                  {renderValue(generationStatus.status)}
                  {isProcessing && '...'}
                </span>
              </div>
            </div>

            {generationStatus.progress !== undefined && (
              <div className="text-right">
                <span className="block text-xs font-bold uppercase tracking-widest text-slate-400">Progress</span>
                <span className="font-black text-white text-xl">
                  {renderValue(generationStatus.progress)}<span className="text-xs text-slate-500 ml-0.5">%</span>
                </span>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {generationStatus.progress !== undefined && (
            <div className="w-full bg-slate-950 rounded-full h-1.5 mb-6 overflow-hidden">
              <div
                className="bg-indigo-500 h-full rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                style={{ width: `${generationStatus.progress}%` }}
              ></div>
            </div>
          )}

          {/* Details & Actions */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {generationStatus.fileSize && (
              <div className="bg-slate-950/40 p-3 rounded-lg border border-white/5">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">Size</span>
                <span className="text-xs font-bold text-slate-300">{renderValue(generationStatus.fileSize)}</span>
              </div>
            )}
            {generationStatus.processingTime && (
              <div className="bg-slate-950/40 p-3 rounded-lg border border-white/5">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">Time</span>
                <span className="text-xs font-bold text-slate-300">{formatNumber(generationStatus.processingTime)}ms</span>
              </div>
            )}
          </div>

          {generationStatus.status === 'completed' && (
            <button
              onClick={() => onDownload(generationStatus.jobId)}
              className="w-full flex items-center justify-center gap-3 py-3 bg-white text-black font-bold rounded-xl hover:bg-slate-200 transition-colors"
            >
              <FaDownload />
              Download Final Artifact
            </button>
          )}

          {generationStatus.status === 'failed' && generationStatus.error && (
            <div className="text-rose-400 text-xs font-mono bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">
              Error_Log: {renderValue(generationStatus.error)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default GenerationPanel;