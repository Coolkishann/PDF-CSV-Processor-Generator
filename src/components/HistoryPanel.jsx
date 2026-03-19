// frontend/src/components/HistoryPanel.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaDownload, FaClock, FaDatabase, FaFileCsv, FaFilePdf } from 'react-icons/fa';

function HistoryPanel() {
  const API_BASE = "http://127.0.0.1:5000";
  axios.defaults.baseURL = API_BASE;

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
    const interval = setInterval(loadHistory, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadHistory = async () => {
    try {
      const response = await axios.get('/api/history');
      if (response.data.success) {
        setHistory(response.data.data);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'processing': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'failed': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-800 text-slate-400 border-white/5';
    }
  };

  const downloadFile = (jobId) => {
    window.open(`${API_BASE}/api/download/${jobId}`, "_blank");
  };

  if (loading) {
    return (
      <div className="glass-card">
        <div className="animate-pulse space-y-6">
          <div className="h-6 bg-slate-800 rounded w-1/2"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-slate-800/50 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card sticky top-24">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-bold text-white">Registry</h2>
        <button
          onClick={loadHistory}
          className="text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
        >
          SYNC_LB
        </button>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-2xl">
          <FaDatabase className="w-8 h-8 mx-auto text-slate-700 mb-4" />
          <p className="text-slate-500 text-sm italic">Archive empty.</p>
        </div>
      ) : (
        <div className="space-y-4 max-h-[calc(100vh-450px)] overflow-y-auto pr-2 custom-scrollbar">
          {history.map((item) => (
            <div
              key={item.jobId}
              className="bg-slate-950/40 border border-white/5 rounded-2xl p-4 hover:border-white/10 transition-all group"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-200 text-sm truncate group-hover:text-white transition-colors">
                    {item.filename}
                  </h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-black uppercase tracking-tighter ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                    <span className="text-[10px] font-bold text-slate-600">
                      {item.filename.toLowerCase().endsWith('.pdf') ? 'PDF_DOC' : 'CSV_TABLE'}
                    </span>
                  </div>
                </div>

                {item.status === 'completed' && (
                  <button
                    onClick={() => downloadFile(item.jobId)}
                    className="p-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all"
                    title="Download Result"
                  >
                    <FaDownload className="text-xs" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                <div className="flex items-center gap-2">
                  <FaDatabase className="text-slate-700" />
                  <span className="text-slate-400">{item.rowCount.toLocaleString()} ROWS</span>
                </div>
                <div className="flex items-center gap-2 justify-end">
                  <FaClock className="text-slate-700" />
                  <span className="text-slate-400">{formatDate(item.createdAt)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 pt-8 border-t border-white/5">
        <div className="flex items-center gap-3 px-4 py-3 bg-indigo-500/5 rounded-xl border border-indigo-500/10">
          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
            Database Ledger Sync: Active
          </span>
        </div>
      </div>
    </div>
  );
}

export default HistoryPanel;
