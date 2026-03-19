// frontend/src/App.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FieldManager from './components/FieldManager';
import GenerationPanel from './components/GenerationPanel';
import HistoryPanel from './components/HistoryPanel';
import UploadPanel from './components/UploadPanel';
import './App.css';

/* ================================
   CONFIG
================================ */
const API_BASE = "http://127.0.0.1:5000";
const WS_URL = "ws://127.0.0.1:5000";

axios.defaults.baseURL = API_BASE;

function App() {
  const [engineMode, setEngineMode] = useState('CREATE'); // 'CREATE' or 'PROCESS'
  const [fields, setFields] = useState([]);
  const [availableTypes, setAvailableTypes] = useState([]);
  const [generationStatus, setGenerationStatus] = useState(null);
  const [backendHealth, setBackendHealth] = useState(null);
  const [isWsConnected, setIsWsConnected] = useState(false);

  /* ================================
     INITIAL LOAD
  ================================= */
  useEffect(() => {
    const defaultFields = [
      { id: '1', name: 'id', type: 'id', order: 0 },
      { id: '2', name: 'first_name', type: 'first_name', order: 1 },
      { id: '3', name: 'last_name', type: 'last_name', order: 2 },
      { id: '4', name: 'username', type: 'username', order: 3 },
      { id: '5', name: 'email', type: 'email', order: 4 },
      { id: '6', name: 'phone_number', type: 'phone', order: 5 }
    ];

    setFields(defaultFields);

    loadFieldTypes();
    checkBackendHealth();
    initWebSocket();

  }, []);

  /* ================================
     WEBSOCKET
  ================================= */
  const initWebSocket = () => {
    let ws;
    let reconnectTimeout;

    const connect = () => {
      console.log("🔄 Connecting WebSocket...");
      ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        console.log("✅ WebSocket Connected");
        setIsWsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          handleProgressUpdate(data);
        } catch (err) {
          console.error("WebSocket parse error:", err);
        }
      };

      ws.onerror = () => {
        console.error("WebSocket error");
        setIsWsConnected(false);
      };

      ws.onclose = () => {
        console.log("❌ WebSocket Disconnected");
        setIsWsConnected(false);

        reconnectTimeout = setTimeout(connect, 5000);
      };
    };

    connect();

    return () => {
      if (ws) ws.close();
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  };

  /* ================================
     API CALLS
  ================================= */
  const loadFieldTypes = async () => {
    try {
      const response = await axios.get('/api/field-types');
      if (response.data.success) {
        setAvailableTypes(response.data.fieldTypes);
      }
    } catch (error) {
      console.error("Field types load failed:", error);
    }
  };

  const checkBackendHealth = async () => {
    try {
      const response = await axios.get('/api/health');
      setBackendHealth(response.data);
    } catch (error) {
      setBackendHealth({ status: "Disconnected" });
    }
  };

  /* ================================
     PROGRESS HANDLER
  ================================= */
  const handleProgressUpdate = (data) => {
    setGenerationStatus(prev => {
      if (!prev || prev.jobId !== data.jobId) {
        return {
          jobId: data.jobId,
          status: data.status || "processing",
          progress: data.progress || 0,
          message: data.message || "",
          fileSize: data.fileSize || "",
          processingTime: data.processingTime || "",
          downloadUrl: data.downloadUrl || ""
        };
      }

      return { ...prev, ...data, progress: data.progress ?? prev.progress };
    });
  };

  /* ================================
     FIELD HANDLERS
  ================================= */
  const addField = () => {
    const newField = { id: Date.now().toString(), name: `field_${fields.length + 1}`, type: 'id', order: fields.length };
    setFields([...fields, newField]);
  };

  const removeField = (id) => setFields(fields.filter(f => f.id !== id));

  const updateField = (id, updates) => setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f));

  const reorderFields = (newOrder) => setFields(newOrder);

  /* ================================
     GENERATE CSV
  ================================= */
  /* ================================
     PROCESS TASK
  ================================= */
  const generateData = async (rowCount, format = 'csv') => {
    try {
      setGenerationStatus(null);
      const rowCountParsed = parseInt(rowCount);

      const formattedFields = fields.map((f, index) => ({ name: f.name, type: f.type, order: index }));

      const endpoint = format === 'pdf' ? '/api/generate-pdf' : '/api/generate-csv';

      const response = await axios.post(endpoint, {
        fields: formattedFields,
        rowCount: rowCountParsed
      });

      if (response.data.success) {
        setGenerationStatus({
          jobId: response.data.jobId,
          status: "starting",
          progress: 0,
          message: `Readying ${format.toUpperCase()} engine...`
        });
      }

    } catch (error) {
      alert(error.response?.data?.error || error.message);
    }
  };

  const onProcessingStarted = (jobId) => {
    setGenerationStatus({ jobId, status: "starting", progress: 0, message: "Processing uploaded file..." });
  };

  const downloadFile = (jobId) => window.open(`${API_BASE}/api/download/${jobId}`, "_blank");

  /* ================================
     UI
  ================================= */
  /* ================================
     UI
  ================================= */
  return (
    <div className="min-h-screen bg-[#030617] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30">

      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 bg-[#030617]/70 backdrop-blur-md border-b border-white/5 py-4 px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-white font-bold text-xl leading-none">C</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              DataEngine <span className="text-indigo-500">2026</span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-slate-900 border border-white/5 rounded-full p-1 flex items-center">
              <button
                onClick={() => setEngineMode('CREATE')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${engineMode === 'CREATE' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                CONSTRUCTOR
              </button>
              <button
                onClick={() => setEngineMode('PROCESS')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${engineMode === 'PROCESS' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                PROCESSOR
              </button>
            </div>

            <div className="h-6 w-px bg-white/10 mx-2" />

            <div className="flex items-center gap-4 text-xs font-medium">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${backendHealth?.status === 'OK' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                }`}>
                <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${backendHealth?.status === 'OK' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                API: {backendHealth?.status === 'OK' ? "Online" : "Offline"}
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${isWsConnected ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                }`}>
                <div className={`w-1.5 h-1.5 rounded-full ${isWsConnected ? 'bg-indigo-400 animate-pulse' : 'bg-amber-400'}`} />
                Socket: {isWsConnected ? "Active" : "Wait..."}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">

          {/* Main Workspace */}
          <div className="lg:col-span-8 space-y-10">
            {engineMode === 'CREATE' ? (
              <>
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-white tracking-tight">Dataset Constructor</h2>
                  <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
                    Define your schema and generate high-fidelity synthetic data.
                    Optimized for RAG evaluation and stress testing.
                  </p>
                </div>

                <FieldManager
                  fields={fields}
                  availableTypes={availableTypes}
                  onAddField={addField}
                  onRemoveField={removeField}
                  onUpdateField={updateField}
                  onReorderFields={reorderFields}
                />

                <GenerationPanel
                  onGenerate={generateData}
                  generationStatus={generationStatus}
                  onDownload={downloadFile}
                  maxRows={100000}
                  isWsConnected={isWsConnected}
                />
              </>
            ) : (
              <>
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-white tracking-tight">Distributed Processor</h2>
                  <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
                    Process large-scale PDF and CSV files using parallel worker threads.
                    Automatic chunking, normalization, and secure scanning.
                  </p>
                </div>

                <UploadPanel
                  onProcessingStarted={onProcessingStarted}
                  status={generationStatus?.status}
                />

                {generationStatus && (
                  <GenerationPanel
                    // In process mode, we hide the manual trigger, but keep the status display
                    onGenerate={() => { }}
                    generationStatus={generationStatus}
                    onDownload={downloadFile}
                    maxRows={0}
                    isWsConnected={isWsConnected}
                    minimal={true}
                  />
                )}
              </>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            <HistoryPanel />

            <div className="glass-card bg-indigo-600/5 p-8 border-indigo-500/20 group hover:bg-indigo-600/10 transition-colors">
              <h3 className="text-indigo-400 font-bold mb-3 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Pro Tip
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Worker Threads are currently handling heavy tasks in parallel.
                Large files won't block your main UI thread.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-8 px-8 border-t border-white/5 bg-[#030617]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-xs uppercase tracking-widest font-bold">
          <div>© 2026 DataEngine Systems</div>
          <div className="flex gap-8">
            <span>Protocol: HTTPS/WSS</span>
            <span>Local-Only Processing</span>
            <span>Distributed Threads: Active</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
