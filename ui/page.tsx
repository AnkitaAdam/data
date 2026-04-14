// 'use client';
// import { useState } from 'react';

// const FILES = [
//   { name: 'email_gateway_2025-07-03.jsonl', size: '42 KB',  type: 'JSONL', tc: 'badge-blue',  src: 'email',    status: 'ready',    sc: 'badge-green' },
//   { name: 'webserver_access_2025-07-03.log', size: '1.2 MB', type: 'LOG',   tc: 'badge-gray',  src: 'web',      status: 'ready',    sc: 'badge-green' },
//   { name: 'firewall_2025-07-03.csv',          size: '280 KB', type: 'CSV',   tc: 'badge-amber', src: 'firewall', status: 'ready',    sc: 'badge-green' },
//   { name: 'vpn_2025-07-03.csv',               size: '54 KB',  type: 'CSV',   tc: 'badge-amber', src: 'vpn',      status: 'parsing…', sc: 'badge-amber' },
//   { name: 'idp_audit_2025-07-03.jsonl',       size: '38 KB',  type: 'JSONL', tc: 'badge-blue',  src: 'idp',      status: 'queued',   sc: 'badge-gray' },
//   { name: 'windows_sec_2025-07-03.evtx.jsonl', size: '91 KB', type: 'JSONL', tc: 'badge-blue',  src: 'os',       status: 'queued',   sc: 'badge-gray' },
// ];

// const LOGS = [
//   { color: 'var(--accent)',  text: '[✓] email_gateway: 18/18 parsed → CES' },
//   { color: 'var(--accent)',  text: '[✓] webserver: 54/54 parsed → CES' },
//   { color: 'var(--accent)',  text: '[✓] firewall: 28/29 parsed (1 quarantined)' },
//   { color: 'var(--accent2)', text: '[~] vpn: parsing in progress... 7/11' },
//   { color: 'var(--muted)',   text: '[·] idp_audit: queued' },
//   { color: 'var(--muted)',   text: '[·] windows_sec: queued' },
// ];

// export default function IngestPage() {
//   const [bundleId, setBundleId] = useState('incident_bundle_001');
//   const [tz, setTz] = useState('UTC');
//   const [env, setEnv] = useState('');
//   const [skew, setSkew] = useState('15');

//   return (
//     <>
//       <div className="topbar">
//         <div className="topbar-left">
//           <span className="page-title">Ingest Logs</span>
//           <span className="breadcrumb">/ new bundle</span>
//         </div>
//       </div>

//       <div className="content">
//         <div className="grid-2">
//           {/* Left column */}
//           <div>
//             <div className="card" style={{ marginBottom: 16 }}>
//               <div className="card-header"><span className="card-title">Upload Files</span></div>
//               <div className="drop-zone">
//                 <div className="drop-zone-icon">⬆</div>
//                 <div className="drop-zone-title">Drop log files here</div>
//                 <div className="drop-zone-sub">CSV · JSONL · .log · CEF/LEEF · EVTX-JSON</div>
//               </div>
//             </div>

//             <div className="card">
//               <div className="card-header"><span className="card-title">Bundle Metadata</span></div>

//               <div className="inspector-field">
//                 <div className="inspector-label">Bundle ID</div>
//                 <input className="input-field" style={{ width: '100%' }} value={bundleId} onChange={e => setBundleId(e.target.value)} />
//               </div>

//               <div className="inspector-field">
//                 <div className="inspector-label">Default Timezone Hint</div>
//                 <select className="input-field" style={{ width: '100%' }} value={tz} onChange={e => setTz(e.target.value)}>
//                   <option>UTC</option>
//                   <option>+05:30 (IST)</option>
//                   <option>-05:00 (EST)</option>
//                   <option>Auto-detect</option>
//                 </select>
//               </div>

//               <div className="inspector-field">
//                 <div className="inspector-label">Environment</div>
//                 <input className="input-field" style={{ width: '100%' }} placeholder="production / staging / lab" value={env} onChange={e => setEnv(e.target.value)} />
//               </div>

//               <div className="inspector-field">
//                 <div className="inspector-label">Clock Skew Window (Δt minutes)</div>
//                 <input className="input-field" style={{ width: '100%' }} type="number" value={skew} onChange={e => setSkew(e.target.value)} />
//               </div>

//               {/* TODO: wire to POST /ingest */}
//               <button className="btn btn-primary" style={{ width: '100%', marginTop: 4 }}>
//                 Run Ingestion Pipeline
//               </button>
//             </div>
//           </div>

//           {/* Right column */}
//           <div>
//             <div className="card" style={{ marginBottom: 16 }}>
//               <div className="card-header"><span className="card-title">File Queue</span></div>
//               {FILES.map((f, i) => (
//                 <div key={i} className="file-row">
//                   <div className="file-info">
//                     <span className={`badge ${f.tc}`} style={{ fontSize: 9 }}>{f.type}</span>
//                     <div>
//                       <div className="file-name">{f.name}</div>
//                       <div className="file-size">{f.size} · src: {f.src}</div>
//                     </div>
//                   </div>
//                   <span className={`badge ${f.sc}`}>{f.status}</span>
//                 </div>
//               ))}
//               <div className="progress-bar">
//                 <div className="progress-fill" style={{ width: '68%' }} />
//               </div>
//             </div>

//             <div className="card">
//               <div className="card-header"><span className="card-title">Parser Log</span></div>
//               <pre style={{ maxHeight: 220, overflowY: 'auto' }}>
//                 {LOGS.map((l, i) => (
//                   <div key={i} style={{ color: l.color }}>{l.text}</div>
//                 ))}
//               </pre>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }




'use client';
import { useState } from 'react';

export default function IngestPage() {

  const [files, setFiles] = useState<File[]>([]);
  const [bundleId, setBundleId] = useState<string>('');
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [es, setEventSource] = useState<EventSource | null>(null);

  // ---------------- FILE HANDLER ----------------
  // const handleFileChange = (e) => {
  //   setFiles([...e.target.files]);
  // };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setFiles(Array.from(e.target.files));
  };

  // ---------------- INGEST API ----------------
  const runIngestion = async () => {
    if (files.length === 0) {
      alert("Please upload files first");
      return;
    }

    const formData = new FormData();
    files.forEach(file => formData.append("files", file));

    setLoading(true);
    setLogs([]);
    setBundleId('');

    try {
      const res = await fetch("http://localhost:8081/logs/upload", {
        method: "POST",
        body: formData
      });

      // const text = await res.text();

      const data = await res.json();

      if (!res.ok || data.status === "ERROR") {
        throw new Error(data.message || "Ingestion failed");
      }
      // Extract Bundle ID
      // const id = data.split("Bundle ID: ")[1];
      // setBundleId(id);

      // simulateStreamingLogs(id);
      setBundleId(data.bundleId);

      // simulateStreamingLogs(data.bundleId);
      streamLogs(data.bundleId);

    } catch (err) {
      console.error(err);
      setLogs(prev => [
        ...prev,
        ""+err
      ]);
    } finally {
      setLoading(false);
    }
  };

  // ---------------- SIMULATED STREAM ----------------
  // const simulateStreamingLogs = (bundleId: String) => {
  //   const steps = [
  //     `[✓] Bundle created: ${bundleId}`,
  //     `[~] Detecting log types...`,
  //     `[✓] AWS CloudTrail detected`,
  //     `[✓] Firewall logs detected`,
  //     `[~] Parsing started...`,
  //     `[✓] 120 events parsed → CES`,
  //     `[✓] 3 suspicious events detected`,
  //     `[~] Sending to Kafka topic: logs.ces`,
  //     `[✓] Kafka streaming completed`
  //   ];

  //   steps.forEach((step, i) => {
  //     setTimeout(() => {
  //       setLogs(prev => [...prev, step]);
  //     }, i * 800);
  //   });
  // };

  const streamLogs = (bundleId: string) => {
    
    // ✅ close old connection
    if (es) {
      es.close();
    }

    const eventSource = new EventSource(
      `http://localhost:8081/logs/stream/${bundleId}`
    );
  
    eventSource.onmessage = (event) => {
      setLogs(prev => [...prev, event.data]);
    };
  
    eventSource.onerror = () => {
      setLogs(prev => [...prev, "❌ Stream closed"]);
      eventSource.close();
    };
  };

  return (
    <>
      {/* -------- TOP BAR -------- */}
      <div className="topbar">
        <div className="topbar-left">
          <span className="page-title">Ingest Logs</span>
          <span className="breadcrumb">/ upload</span>
        </div>
      </div>

      <div className="content">
        <div className="grid-2">

          {/* -------- LEFT PANEL -------- */}
          <div>

            {/* Upload Card */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header">
                <span className="card-title">Upload Files</span>
              </div>

              <div className="drop-zone">
                <div className="drop-zone-icon">⬆</div>
                <div className="drop-zone-title">Upload log files</div>
                <div className="drop-zone-sub">
                  CSV · JSONL · .log · CEF/LEEF · EVTX-JSON
                </div>

                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  style={{ marginTop: 12 }}
                />

                {files.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <b>{files.length} file(s) selected</b>
                  </div>
                )}
              </div>
            </div>

            {/* Run Button */}
            <div className="card">
              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={runIngestion}
                disabled={loading}
              >
                {loading ? "Uploading..." : "Run Ingestion Pipeline"}
              </button>
            </div>
          </div>

          {/* -------- RIGHT PANEL -------- */}
          <div>

            {/* Bundle Info */}
            {bundleId && (
              <div className="card" style={{ marginBottom: 16 }}>
                <div className="card-header">
                  <span className="card-title">Bundle Info</span>
                </div>
                <div style={{ padding: 12 }}>
                  <b>Bundle ID:</b>
                  <div style={{ marginTop: 6, wordBreak: 'break-all' }}>
                    {bundleId}
                  </div>
                </div>
              </div>
            )}

            {/* File List */}
            {files.length > 0 && (
              <div className="card" style={{ marginBottom: 16 }}>
                <div className="card-header">
                  <span className="card-title">Uploaded Files</span>
                </div>

                {files.map((f, i) => (
                  <div key={i} className="file-row">
                    <div className="file-info">
                      <div>
                        <div className="file-name">{f.name}</div>
                        <div className="file-size">
                          {(f.size / 1024).toFixed(2)} KB
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Parser Logs */}
            <div className="card">
              <div className="card-header">
                <span className="card-title">Pipeline Logs</span>
              </div>

              <pre style={{ maxHeight: 250, overflowY: 'auto' }}>
                {logs.map((log, i) => (
                  <div key={i}>{log}</div>
                ))}
              </pre>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

