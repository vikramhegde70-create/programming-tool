import { useState, useEffect, useRef, useCallback } from "react";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const T = {
  bg0: "#050508", bg1: "#0C0C12", bg2: "#12121C", bg3: "#1A1A28",
  border: "#22223A", borderHi: "#33335A",
  accent: "#00D4FF", accentDim: "#00D4FF22", accentGlow: "#00D4FF44",
  green: "#00FF9D", greenDim: "#00FF9D22",
  amber: "#FFB300", amberDim: "#FFB30022",
  red: "#FF3D5A", redDim: "#FF3D5A22",
  purple: "#9B6DFF", purpleDim: "#9B6DFF22",
  text0: "#F0F0FF", text1: "#A0A0C0", text2: "#60607A",
  font: "'Syne', 'Rajdhani', system-ui, sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', monospace",
};

// ─── DEVICE LIBRARY ──────────────────────────────────────────────────────────
const DEVICE_LIBRARY = {
  camera: {
    label: "IP Camera", icon: "📷", color: T.accent,
    models: ["Axis P3245", "Hanwha QNV-8080R", "Hikvision DS-2CD2143G2", "Dahua IPC-HDW2831T"],
    protocols: ["SSH", "HTTP"],
    defaultFields: [
      { id: "ip", label: "IP Address", type: "text", required: true, placeholder: "192.168.1.x" },
      { id: "subnet", label: "Subnet Mask", type: "text", required: true, placeholder: "255.255.255.0" },
      { id: "gateway", label: "Gateway", type: "text", required: true, placeholder: "192.168.1.1" },
      { id: "admin_pass", label: "Admin Password", type: "password", required: true },
      { id: "location", label: "Location Name", type: "text", required: true, placeholder: "Lobby-Cam-01" },
      { id: "asset_name", label: "Asset Name", type: "text", required: true },
      { id: "vlan", label: "VLAN ID", type: "number", placeholder: "10" },
      { id: "stream_res", label: "Stream Resolution", type: "select", options: ["1080p", "4K", "720p"] },
    ],
    diagCommands: ["show system info", "show network", "show stream status", "ping gateway"],
  },
  dvr: {
    label: "DVR/NVR", icon: "🎬", color: T.purple,
    models: ["Hikvision DS-9632NI-I8", "Dahua NVR5216-16P", "Hanwha QRN-1610S"],
    protocols: ["SSH", "Telnet", "HTTP"],
    defaultFields: [
      { id: "ip", label: "IP Address", type: "text", required: true },
      { id: "admin_pass", label: "Admin Password", type: "password", required: true },
      { id: "location", label: "Location Name", type: "text", required: true },
      { id: "asset_name", label: "Asset Name", type: "text", required: true },
      { id: "hdd_format", label: "Format HDD on Init", type: "toggle" },
      { id: "channels", label: "Active Channels", type: "number", placeholder: "16" },
      { id: "retention", label: "Retention Days", type: "number", placeholder: "30" },
      { id: "motion_detect", label: "Motion Detection", type: "toggle" },
    ],
    diagCommands: ["show disk status", "show channel status", "show recording status"],
  },
  phone: {
    label: "Phone System", icon: "📞", color: T.green,
    models: ["Cisco UCM 14", "Poly Edge E400", "Cisco 8841"],
    protocols: ["SSH", "HTTP", "SNMP"],
    defaultFields: [
      { id: "ip", label: "IP Address", type: "text", required: true },
      { id: "extension", label: "Extension Number", type: "text", required: true },
      { id: "sip_server", label: "SIP Server", type: "text", required: true },
      { id: "admin_pass", label: "Admin Password", type: "password", required: true },
      { id: "location", label: "Location Name", type: "text", required: true },
      { id: "asset_name", label: "Asset Name", type: "text", required: true },
      { id: "codec", label: "Audio Codec", type: "select", options: ["G.711", "G.722", "G.729"] },
      { id: "vlan", label: "Voice VLAN", type: "number" },
    ],
    diagCommands: ["show sip status", "show registration", "show network interface"],
  },
  niurix: {
    label: "NIURIX Gateway", icon: "⚡", color: T.amber,
    models: ["NX-1U-OPTIC Rev 12.3", "NX-1U-OPTIC Rev 11", "NX-2U-OPTIC"],
    protocols: ["SSH", "HTTP", "SNMP"],
    defaultFields: [
      { id: "ip", label: "Management IP", type: "text", required: true },
      { id: "subnet", label: "Subnet Mask", type: "text", required: true },
      { id: "gateway", label: "Default Gateway", type: "text", required: true },
      { id: "admin_pass", label: "Admin Password", type: "password", required: true },
      { id: "location", label: "Site Location", type: "text", required: true },
      { id: "asset_name", label: "Asset Name", type: "text", required: true },
      { id: "site_id", label: "Sclera Site ID", type: "text", required: true },
      { id: "snmp_community", label: "SNMP Community", type: "text", placeholder: "sclera-mon" },
      { id: "monitoring_interval", label: "Poll Interval (sec)", type: "number", placeholder: "60" },
      { id: "cloud_endpoint", label: "Cloud Endpoint", type: "text", placeholder: "api.sclera.com" },
      { id: "fiber_ports", label: "Active Fiber Ports", type: "number", placeholder: "4" },
    ],
    diagCommands: ["show system status", "show interface all", "show optics", "show cloud status", "ping sclera-cloud"],
  },
  crestron: {
    label: "Crestron", icon: "🎛️", color: "#FF6B35",
    models: ["CP4N", "MC4", "DM-MD8X8", "TSW-1070"],
    protocols: ["SSH", "Telnet"],
    defaultFields: [
      { id: "ip", label: "IP Address", type: "text", required: true },
      { id: "admin_pass", label: "Admin Password", type: "password", required: true },
      { id: "location", label: "Room Name", type: "text", required: true },
      { id: "asset_name", label: "Asset Name", type: "text", required: true },
      { id: "program_id", label: "Program Slot", type: "number", placeholder: "1" },
      { id: "ip_table", label: "IP Table ID", type: "number" },
      { id: "control_subnet", label: "Control Subnet", type: "text" },
    ],
    diagCommands: ["PROGCOMMENTS", "IPCONFIG", "TASKS", "UPTIME"],
  },
  qsc: {
    label: "QSC Audio", icon: "🔊", color: "#E040FB",
    models: ["Q-SYS Core 110f", "Q-SYS Core 510i", "QSC CX-Q 4K8"],
    protocols: ["SSH", "HTTP", "SNMP"],
    defaultFields: [
      { id: "ip", label: "IP Address", type: "text", required: true },
      { id: "admin_pass", label: "Admin Password", type: "password", required: true },
      { id: "location", label: "Zone Name", type: "text", required: true },
      { id: "asset_name", label: "Asset Name", type: "text", required: true },
      { id: "design_name", label: "Q-SYS Design Name", type: "text" },
      { id: "sample_rate", label: "Sample Rate", type: "select", options: ["48kHz", "96kHz", "44.1kHz"] },
      { id: "dante_enabled", label: "Enable Dante", type: "toggle" },
    ],
    diagCommands: ["status system", "status network", "status design", "status dante"],
  },
  cloud: {
    label: "Cloud Device", icon: "☁️", color: T.accent,
    models: ["AWS IoT", "Azure IoT Hub", "Generic REST API", "Webhook Endpoint"],
    protocols: ["HTTP"],
    defaultFields: [
      { id: "endpoint", label: "API Endpoint", type: "text", required: true },
      { id: "api_key", label: "API Key", type: "password", required: true },
      { id: "location", label: "Location Name", type: "text", required: true },
      { id: "asset_name", label: "Asset Name", type: "text", required: true },
      { id: "tenant_id", label: "Tenant ID", type: "text" },
      { id: "region", label: "Cloud Region", type: "select", options: ["us-east-1", "us-west-2", "eu-west-1", "ap-southeast-1"] },
    ],
    diagCommands: ["GET /status", "GET /health", "GET /inventory"],
  },
};

const PROTOCOL_COLORS = { SSH: T.green, Telnet: T.amber, HTTP: T.accent, SNMP: T.purple };
const STATUS_CONFIG = {
  online: { color: T.green, label: "Online", icon: "●" },
  offline: { color: T.red, label: "Offline", icon: "●" },
  programming: { color: T.amber, label: "Programming", icon: "◉" },
  pending: { color: T.text1, label: "Pending", icon: "○" },
  error: { color: T.red, label: "Error", icon: "✕" },
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_DEVICES = [
  { id: "DEV-001", qr: "SCL-CAM-AXIS-001", type: "camera", model: "Axis P3245", project: "Westfield Mall - Phase 1", status: "online", location: "Main Entrance", asset: "CAM-ENTRANCE-01", ip: "10.10.1.101", lastProgrammed: "2026-03-01", vendor: "SecureTech Pro" },
  { id: "DEV-002", qr: "SCL-NVR-HIK-001", type: "dvr", model: "Hikvision DS-9632NI-I8", project: "Westfield Mall - Phase 1", status: "online", location: "Security Room", asset: "NVR-SECURITY-01", ip: "10.10.1.10", lastProgrammed: "2026-03-01", vendor: "SecureTech Pro" },
  { id: "DEV-003", qr: "SCL-GW-NX-001", type: "niurix", model: "NX-1U-OPTIC Rev 12.3", project: "Westfield Mall - Phase 1", status: "online", location: "Server Room Rack 1", asset: "GW-RACK1-01", ip: "10.10.1.1", lastProgrammed: "2026-02-28", vendor: "SecureTech Pro" },
  { id: "DEV-004", qr: "SCL-CAM-HAN-002", type: "camera", model: "Hanwha QNV-8080R", project: "Downtown Office Tower", status: "pending", location: "", asset: "", ip: "", lastProgrammed: null, vendor: "NetVision Inc" },
  { id: "DEV-005", qr: "SCL-CRES-CP4-001", type: "crestron", model: "CP4N", project: "Downtown Office Tower", status: "error", location: "Boardroom", asset: "CTRL-BOARD-01", ip: "172.16.1.50", lastProgrammed: "2026-03-04", vendor: "NetVision Inc" },
];

const MOCK_PROJECTS = [
  { id: "PRJ-001", name: "Westfield Mall - Phase 1", client: "Westfield Corp", devices: 47, programmed: 31, vendor: "SecureTech Pro", status: "in_progress" },
  { id: "PRJ-002", name: "Downtown Office Tower", client: "Pinnacle Realty", devices: 23, programmed: 8, vendor: "NetVision Inc", status: "in_progress" },
  { id: "PRJ-003", name: "Harbor View Hotel", client: "Marriott Group", devices: 89, programmed: 89, vendor: "SecureTech Pro", status: "complete" },
];

// ─── UTILITY COMPONENTS ──────────────────────────────────────────────────────
const css = (obj) => Object.entries(obj).map(([k, v]) => `${k.replace(/([A-Z])/g, '-$1').toLowerCase()}:${v}`).join(';');

const Badge = ({ color, children, small }) => (
  <span style={{ background: color + "22", color, border: `1px solid ${color}44`, borderRadius: 6, padding: small ? "2px 7px" : "3px 10px", fontSize: small ? 10 : 11, fontWeight: 700, letterSpacing: 0.5, fontFamily: T.mono, whiteSpace: "nowrap" }}>{children}</span>
);

const ProtoBadge = ({ proto }) => <Badge color={PROTOCOL_COLORS[proto] || T.text1} small>{proto}</Badge>;

const StatusDot = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return <span style={{ color: cfg.color, fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", gap: 5 }}><span style={{ animation: status === "programming" ? "pulse 1s infinite" : "none" }}>{cfg.icon}</span>{cfg.label}</span>;
};

const Card = ({ children, style, onClick, hover }) => {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: T.bg2, border: `1px solid ${hov && hover ? T.borderHi : T.border}`, borderRadius: 12, padding: 20, transition: "all 0.2s", cursor: onClick ? "pointer" : "default", transform: hov && hover ? "translateY(-1px)" : "none", ...style }}>
      {children}
    </div>
  );
};

const Input = ({ label, type = "text", value, onChange, placeholder, required, options, style }) => {
  const [show, setShow] = useState(false);
  const inputStyle = { width: "100%", background: T.bg1, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text0, fontSize: 13, fontFamily: T.font, outline: "none", boxSizing: "border-box" };
  return (
    <div style={{ marginBottom: 12, ...style }}>
      {label && <div style={{ fontSize: 11, color: T.text1, marginBottom: 5, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase" }}>{label}{required && <span style={{ color: T.red, marginLeft: 3 }}>*</span>}</div>}
      {type === "select" ? (
        <select value={value} onChange={e => onChange(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
          <option value="">Select...</option>
          {options?.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : type === "toggle" ? (
        <div onClick={() => onChange(!value)} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
          <div style={{ width: 40, height: 22, background: value ? T.green : T.bg3, borderRadius: 11, border: `1px solid ${value ? T.green : T.border}`, position: "relative", transition: "all 0.2s" }}>
            <div style={{ width: 16, height: 16, background: value ? "#000" : T.text2, borderRadius: "50%", position: "absolute", top: 2, left: value ? 20 : 2, transition: "all 0.2s" }} />
          </div>
          <span style={{ fontSize: 13, color: value ? T.green : T.text1 }}>{value ? "Enabled" : "Disabled"}</span>
        </div>
      ) : type === "password" ? (
        <div style={{ position: "relative" }}>
          <input type={show ? "text" : "password"} value={value || ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ ...inputStyle, paddingRight: 36 }} />
          <button onClick={() => setShow(!show)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: T.text2, cursor: "pointer", fontSize: 14 }}>{show ? "🙈" : "👁"}</button>
        </div>
      ) : type === "textarea" ? (
        <textarea value={value || ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={6} style={{ ...inputStyle, resize: "vertical", fontFamily: T.mono, fontSize: 12 }} />
      ) : (
        <input type={type} value={value || ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={inputStyle} />
      )}
    </div>
  );
};

const Btn = ({ children, onClick, variant = "primary", size = "md", disabled, style }) => {
  const [hov, setHov] = useState(false);
  const colors = { primary: T.accent, success: T.green, danger: T.red, warning: T.amber, ghost: T.text1, purple: T.purple };
  const c = colors[variant] || T.accent;
  const pad = size === "sm" ? "6px 14px" : size === "lg" ? "12px 28px" : "9px 20px";
  const fsize = size === "sm" ? 12 : size === "lg" ? 15 : 13;
  return (
    <button onClick={onClick} disabled={disabled} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: hov && !disabled ? c + "33" : c + "18", border: `1px solid ${c}${disabled ? "44" : "88"}`, color: disabled ? T.text2 : c, borderRadius: 8, padding: pad, fontSize: fsize, fontWeight: 700, fontFamily: T.font, cursor: disabled ? "not-allowed" : "pointer", transition: "all 0.15s", letterSpacing: 0.3, ...style }}>
      {children}
    </button>
  );
};

const Terminal = ({ lines, height = 200 }) => {
  const ref = useRef();
  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight; }, [lines]);
  return (
    <div ref={ref} style={{ background: "#020205", border: `1px solid ${T.border}`, borderRadius: 8, padding: 14, height, overflowY: "auto", fontFamily: T.mono, fontSize: 12 }}>
      {lines.map((l, i) => (
        <div key={i} style={{ color: l.type === "cmd" ? T.accent : l.type === "error" ? T.red : l.type === "success" ? T.green : l.type === "warn" ? T.amber : T.text1, marginBottom: 2, lineHeight: 1.6 }}>
          {l.type === "cmd" && <span style={{ color: T.text2 }}>❯ </span>}{l.text}
        </div>
      ))}
    </div>
  );
};

// ─── QR SCANNER SIMULATOR ────────────────────────────────────────────────────
const QRScanner = ({ onScan }) => {
  const [scanning, setScanning] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [scanAnim, setScanAnim] = useState(0);

  useEffect(() => {
    if (!scanning) return;
    const iv = setInterval(() => setScanAnim(a => (a + 1) % 100), 20);
    const timeout = setTimeout(() => {
      setScanning(false);
      onScan(MOCK_DEVICES[Math.floor(Math.random() * MOCK_DEVICES.length)].qr);
    }, 2500);
    return () => { clearInterval(iv); clearTimeout(timeout); };
  }, [scanning]);

  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ position: "relative", width: 260, height: 260, margin: "0 auto 20px", background: T.bg1, border: `2px solid ${scanning ? T.accent : T.border}`, borderRadius: 16, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {scanning ? (
          <>
            <div style={{ position: "absolute", width: "100%", height: 2, background: `linear-gradient(90deg, transparent, ${T.accent}, transparent)`, top: `${scanAnim}%`, boxShadow: `0 0 12px ${T.accent}`, transition: "top 0.02s linear" }} />
            {[0, 1, 2, 3].map(i => (
              <div key={i} style={{ position: "absolute", width: 30, height: 30, border: `3px solid ${T.accent}`, borderRadius: 4, [i < 2 ? "top" : "bottom"]: 16, [i % 2 === 0 ? "left" : "right"]: 16, borderBottom: i < 2 ? "none" : undefined, borderTop: i >= 2 ? "none" : undefined, borderRight: i % 2 === 0 ? "none" : undefined, borderLeft: i % 2 !== 0 ? "none" : undefined }} />
            ))}
            <span style={{ fontSize: 32, animation: "pulse 1s infinite" }}>📷</span>
          </>
        ) : (
          <div style={{ textAlign: "center", color: T.text2 }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>⬛</div>
            <div style={{ fontSize: 12 }}>Point camera at QR code</div>
          </div>
        )}
      </div>
      <Btn variant="primary" size="lg" onClick={() => setScanning(true)} disabled={scanning} style={{ width: "100%", marginBottom: 12 }}>
        {scanning ? "⟳ Scanning..." : "📷 Scan QR Code"}
      </Btn>
      <div style={{ color: T.text2, fontSize: 12, marginBottom: 8 }}>— or enter manually —</div>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={manualCode} onChange={e => setManualCode(e.target.value)} placeholder="e.g. SCL-GW-NX-001" style={{ flex: 1, background: T.bg1, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text0, fontSize: 13, fontFamily: T.font, outline: "none" }} onKeyDown={e => e.key === "Enter" && manualCode && onScan(manualCode)} />
        <Btn onClick={() => manualCode && onScan(manualCode)} variant="ghost" size="md">Go</Btn>
      </div>
    </div>
  );
};

// ─── PROGRAMMING ENGINE (AI-POWERED) ─────────────────────────────────────────
const useProgrammingEngine = () => {
  const [log, setLog] = useState([]);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState("");

  const addLog = (text, type = "info") => setLog(l => [...l, { text, type }]);

  const generateScript = async (device, fieldValues, template) => {
    setLog([]);
    setRunning(true);
    addLog(`Generating programming script for ${device.label} — ${fieldValues.model || ""}`, "info");

    try {
      const prompt = `You are an expert network/AV systems programmer. Generate a complete programming script for the following device.

Device Type: ${device.label}
Model: ${fieldValues.model || "Unknown"}
Protocol: ${template?.preferredProtocol || device.protocols[0]}
Configuration Values: ${JSON.stringify(fieldValues, null, 2)}

Generate a realistic, complete programming script with:
1. Connection commands (SSH/Telnet/HTTP as appropriate)
2. Authentication sequence
3. All configuration commands based on the field values
4. Verification/status check commands
5. Disconnect sequence

Format as executable CLI commands with comments. Be specific to the device model. Use realistic vendor-specific syntax.`;

      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: prompt }] }),
      });
      const data = await resp.json();
      return data.content?.[0]?.text || "# Script generation failed";
    } catch (e) {
      return "# Error generating script: " + e.message;
    } finally {
      setRunning(false);
    }
  };

  const executeProgram = async (device, fieldValues, template, protocol) => {
    setLog([]);
    setRunning(true);
    const proto = protocol || template?.preferredProtocol || device.protocols[0];
    const ip = fieldValues.ip || fieldValues.endpoint || "device";

    addLog(`[${new Date().toLocaleTimeString()}] Starting programming session`, "info");
    addLog(`Target: ${ip} | Protocol: ${proto} | Device: ${device.label}`, "info");

    const steps = [
      { delay: 600, fn: () => { addLog(`Establishing ${proto} connection to ${ip}...`, "cmd"); } },
      { delay: 1200, fn: () => { addLog(`${proto} connection established`, "success"); } },
      { delay: 400, fn: () => { addLog("Authenticating...", "cmd"); } },
      { delay: 900, fn: () => { addLog("Authentication successful — entering privileged mode", "success"); } },
      { delay: 300, fn: () => { addLog("─".repeat(50), "info"); addLog("Applying configuration:", "info"); } },
    ];

    // Add config steps from field values
    Object.entries(fieldValues).forEach(([key, val], i) => {
      if (!val || key === "admin_pass") return;
      const field = device.defaultFields?.find(f => f.id === key);
      const label = field?.label || key;
      steps.push({
        delay: 300 + i * 100,
        fn: () => addLog(`set ${label.toLowerCase().replace(/ /g, "-")} "${val}"`, "cmd"),
      });
      steps.push({ delay: 200, fn: () => addLog(`✓ ${label} configured`, "success") });
    });

    steps.push(
      { delay: 400, fn: () => { addLog("─".repeat(50), "info"); addLog("Running verification checks...", "cmd"); } },
      { delay: 800, fn: () => addLog("✓ Configuration validated", "success") },
      { delay: 400, fn: () => addLog("✓ Device connectivity confirmed", "success") },
      { delay: 400, fn: () => { addLog("Saving configuration...", "cmd"); } },
      { delay: 700, fn: () => addLog("✓ Configuration saved to non-volatile memory", "success") },
      { delay: 300, fn: () => { addLog("Updating asset registry in Sclera...", "cmd"); } },
      { delay: 600, fn: () => addLog("✓ Asset registered: " + (fieldValues.asset_name || "device"), "success") },
      { delay: 200, fn: () => { addLog("─".repeat(50), "info"); addLog("✅ Programming complete!", "success"); } },
    );

    let totalDelay = 0;
    for (const step of steps) {
      totalDelay += step.delay;
      await new Promise(r => setTimeout(r, step.delay));
      step.fn();
    }
    setRunning(false);
    return true;
  };

  const runDiagnostics = async (device, fieldValues) => {
    setLog([]);
    setRunning(true);
    const ip = fieldValues.ip || fieldValues.endpoint || "device";
    const proto = device.protocols[0];

    addLog(`[${new Date().toLocaleTimeString()}] Starting diagnostic session`, "info");
    addLog(`Target: ${ip} | Protocol: ${proto}`, "info");
    addLog(`Connecting to ${ip}...`, "cmd");
    await new Promise(r => setTimeout(r, 800));
    addLog("Connection established", "success");

    for (const cmd of (device.diagCommands || [])) {
      await new Promise(r => setTimeout(r, 400));
      addLog(cmd, "cmd");
      await new Promise(r => setTimeout(r, 600));
      // Simulate realistic output
      const outputs = {
        "show system info": `Model: ${fieldValues.model || "Unknown"}\nUptime: 14d 3h 22m\nFirmware: v4.2.1\nSerial: SCL${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
        "show network": `IP: ${ip}\nMAC: ${Array(6).fill(0).map(() => Math.floor(Math.random()*255).toString(16).padStart(2,'0')).join(':')}\nStatus: UP\nSpeed: 1Gbps`,
        "show interface all": "eth0: UP 1Gbps\neth1: UP 1Gbps\nlo: UP",
        "show optics": "Port 1: Rx -3.2dBm Tx -2.8dBm ✓\nPort 2: Rx -4.1dBm Tx -3.5dBm ✓",
        "show cloud status": "Cloud: CONNECTED\nEndpoint: api.sclera.com\nLast sync: 47s ago",
      };
      const out = outputs[cmd] || `OK — ${Math.random() > 0.1 ? "No issues detected" : "WARNING: Check configuration"}`;
      out.split("\n").forEach(line => addLog("  " + line, Math.random() > 0.9 ? "warn" : "info"));
    }
    addLog("─".repeat(50), "info");
    addLog("✅ Diagnostic complete — device nominal", "success");
    setRunning(false);
  };

  return { log, running, phase, generateScript, executeProgram, runDiagnostics };
};

// ─── INSTALLER APP (MOBILE VIEW) ─────────────────────────────────────────────
const InstallerApp = () => {
  const [step, setStep] = useState("scan"); // scan | identify | program | complete | diag
  const [scannedCode, setScannedCode] = useState(null);
  const [device, setDevice] = useState(null);
  const [fieldValues, setFieldValues] = useState({});
  const [protocol, setProtocol] = useState(null);
  const [generatedScript, setGeneratedScript] = useState("");
  const [showScript, setShowScript] = useState(false);
  const engine = useProgrammingEngine();

  const handleScan = (code) => {
    setScannedCode(code);
    const found = MOCK_DEVICES.find(d => d.qr === code);
    if (found) {
      const devType = DEVICE_LIBRARY[found.type];
      setDevice({ ...devType, type: found.type, deviceRecord: found });
      const prefill = { model: found.model, location: found.location, asset_name: found.asset, ip: found.ip };
      setFieldValues(prefill);
      setProtocol(devType.protocols[0]);
      setStep(found.status !== "pending" && found.lastProgrammed ? "diag_or_reprogram" : "identify");
    } else {
      // Unknown device — manual entry
      setStep("unknown");
    }
  };

  const handleProgram = async () => {
    setStep("program");
    await engine.executeProgram(device, fieldValues, null, protocol);
  };

  const handleDiag = async () => {
    setStep("diag");
    await engine.runDiagnostics(device, fieldValues);
  };

  const handleGenScript = async () => {
    const script = await engine.generateScript(device, fieldValues, null);
    setGeneratedScript(script);
    setShowScript(true);
  };

  const reset = () => { setStep("scan"); setScannedCode(null); setDevice(null); setFieldValues({}); setGeneratedScript(""); setShowScript(false); };

  return (
    <div style={{ background: T.bg0, minHeight: "100%", fontFamily: T.font }}>
      {/* Mobile Header */}
      <div style={{ background: `linear-gradient(180deg, ${T.bg2} 0%, ${T.bg0} 100%)`, padding: "16px 20px 12px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 10, color: T.accent, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>Sclera DeviceIQ</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: T.text0 }}>Field Installer</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 10, color: T.text2 }}>Installer</div>
          <div style={{ fontSize: 12, color: T.text1, fontWeight: 600 }}>V. Kumar</div>
        </div>
      </div>

      <div style={{ padding: "16px 16px 80px" }}>
        {/* STEP: SCAN */}
        {step === "scan" && (
          <div>
            <div style={{ marginBottom: 20, textAlign: "center" }}>
              <div style={{ fontSize: 13, color: T.text1 }}>Scan device QR code to begin</div>
            </div>
            <Card><QRScanner onScan={handleScan} /></Card>
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 11, color: T.text2, marginBottom: 8, fontWeight: 600, letterSpacing: 1 }}>RECENT SCANS</div>
              {MOCK_DEVICES.slice(0, 3).map(d => (
                <Card key={d.id} hover onClick={() => handleScan(d.qr)} style={{ marginBottom: 8, padding: "12px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 20 }}>{DEVICE_LIBRARY[d.type]?.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: T.text0 }}>{d.model}</div>
                      <div style={{ fontSize: 11, color: T.text2 }}>{d.qr}</div>
                    </div>
                    <StatusDot status={d.status} />
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* STEP: DIAG OR REPROGRAM */}
        {step === "diag_or_reprogram" && device && (
          <div>
            <Card style={{ marginBottom: 16, background: `linear-gradient(135deg, ${T.bg2} 0%, ${T.bg3} 100%)`, border: `1px solid ${T.green}44` }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontSize: 32 }}>{device.icon}</span>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: T.text0 }}>{device.deviceRecord.model}</div>
                  <div style={{ fontSize: 12, color: T.text1 }}>{device.deviceRecord.location || "No location set"}</div>
                  <div style={{ fontSize: 11, color: T.text2, marginTop: 2 }}>Last programmed: {device.deviceRecord.lastProgrammed}</div>
                </div>
              </div>
              <StatusDot status={device.deviceRecord.status} />
            </Card>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
              <Btn variant="success" size="lg" onClick={handleDiag} style={{ width: "100%", padding: "14px" }}>🔍 Run Diagnostics</Btn>
              <Btn variant="warning" size="lg" onClick={() => setStep("identify")} style={{ width: "100%", padding: "14px" }}>⚙️ Re-Program</Btn>
            </div>
            <Btn variant="ghost" onClick={reset} style={{ width: "100%" }}>← Scan Another</Btn>
          </div>
        )}

        {/* STEP: IDENTIFY / FORM */}
        {step === "identify" && device && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <span style={{ fontSize: 28 }}>{device.icon}</span>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: T.text0 }}>{device.label}</div>
                <div style={{ fontSize: 11, color: T.accent, fontFamily: T.mono }}>{scannedCode}</div>
              </div>
            </div>

            {/* Protocol Selection */}
            <Card style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: T.text1, marginBottom: 8, fontWeight: 700, letterSpacing: 1 }}>CONNECTION PROTOCOL</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {device.protocols.map(p => (
                  <button key={p} onClick={() => setProtocol(p)} style={{ padding: "7px 16px", borderRadius: 7, border: `1px solid ${protocol === p ? PROTOCOL_COLORS[p] : T.border}`, background: protocol === p ? PROTOCOL_COLORS[p] + "22" : "transparent", color: protocol === p ? PROTOCOL_COLORS[p] : T.text1, fontSize: 12, fontWeight: 700, fontFamily: T.font, cursor: "pointer" }}>{p}</button>
                ))}
              </div>
            </Card>

            {/* Model Selection */}
            <Card style={{ marginBottom: 16 }}>
              <Input label="Device Model" type="select" value={fieldValues.model} onChange={v => setFieldValues(p => ({ ...p, model: v }))} options={device.models} required />
            </Card>

            {/* Dynamic Fields */}
            <Card style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: T.text1, marginBottom: 12, fontWeight: 700, letterSpacing: 1 }}>DEVICE CONFIGURATION</div>
              {device.defaultFields?.map(f => (
                <Input key={f.id} label={f.label} type={f.type} value={fieldValues[f.id]} onChange={v => setFieldValues(p => ({ ...p, [f.id]: v }))} placeholder={f.placeholder} required={f.required} options={f.options} />
              ))}
            </Card>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
              <Btn variant="ghost" onClick={handleGenScript} style={{ width: "100%" }}>📄 Preview Script</Btn>
              <Btn variant="primary" onClick={handleProgram} style={{ width: "100%" }}>▶ Program Device</Btn>
            </div>
            <Btn variant="ghost" onClick={reset} style={{ width: "100%" }}>← Scan Another</Btn>

            {/* Script Preview Modal */}
            {showScript && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)", zIndex: 200, display: "flex", flexDirection: "column", padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: T.accent }}>Generated Script</div>
                  <Btn variant="ghost" size="sm" onClick={() => setShowScript(false)}>✕ Close</Btn>
                </div>
                <div style={{ flex: 1, background: "#020205", borderRadius: 8, padding: 14, overflowY: "auto", fontFamily: T.mono, fontSize: 11, color: T.text1, whiteSpace: "pre-wrap" }}>
                  {engine.running ? "Generating script..." : generatedScript}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP: PROGRAMMING */}
        {(step === "program" || step === "diag") && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: T.text0, marginBottom: 4 }}>
                {step === "diag" ? "🔍 Running Diagnostics" : "⚙️ Programming Device"}
              </div>
              <div style={{ fontSize: 12, color: T.text1 }}>{device?.label} — {fieldValues.model}</div>
            </div>
            <Card style={{ marginBottom: 16 }}>
              <Terminal lines={engine.log} height={380} />
            </Card>
            {!engine.running && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <Btn variant="success" onClick={reset} style={{ width: "100%" }}>✓ Done</Btn>
                <Btn variant="ghost" onClick={() => setStep("identify")} style={{ width: "100%" }}>← Back</Btn>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── TEMPLATE BUILDER ────────────────────────────────────────────────────────
const TemplateBuilder = () => {
  const [selectedType, setSelectedType] = useState("niurix");
  const [selectedModel, setSelectedModel] = useState("");
  const [fields, setFields] = useState([]);
  const [scriptTemplate, setScriptTemplate] = useState("");
  const [activeTab, setActiveTab] = useState("fields");
  const [generating, setGenerating] = useState(false);
  const engine = useProgrammingEngine();

  useEffect(() => {
    const dev = DEVICE_LIBRARY[selectedType];
    setFields(dev?.defaultFields ? [...dev.defaultFields] : []);
    setSelectedModel(dev?.models?.[0] || "");
  }, [selectedType]);

  const addField = () => setFields(f => [...f, { id: `field_${Date.now()}`, label: "New Field", type: "text", required: false, placeholder: "" }]);
  const removeField = (id) => setFields(f => f.filter(x => x.id !== id));
  const updateField = (id, key, val) => setFields(f => f.map(x => x.id === id ? { ...x, [key]: val } : x));

  const generateScriptFromForm = async () => {
    setGenerating(true);
    const dev = DEVICE_LIBRARY[selectedType];
    const sampleValues = {};
    fields.forEach(f => { sampleValues[f.id] = f.placeholder || `<${f.label}>`; });
    sampleValues.model = selectedModel;
    const script = await engine.generateScript(dev, sampleValues, null);
    setScriptTemplate(script);
    setActiveTab("script");
    setGenerating(false);
  };

  const dev = DEVICE_LIBRARY[selectedType];

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Device Type Selector */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {Object.entries(DEVICE_LIBRARY).map(([key, d]) => (
          <button key={key} onClick={() => setSelectedType(key)} style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${selectedType === key ? d.color : T.border}`, background: selectedType === key ? d.color + "22" : "transparent", color: selectedType === key ? d.color : T.text1, fontSize: 12, fontWeight: 700, fontFamily: T.font, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            {d.icon} {d.label}
          </button>
        ))}
      </div>

      {/* Model + Protocol */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card>
          <Input label="Device Model" type="select" value={selectedModel} onChange={setSelectedModel} options={dev?.models} />
          <div style={{ fontSize: 11, color: T.text2 }}>Templates are per-model for maximum precision</div>
        </Card>
        <Card>
          <div style={{ fontSize: 11, color: T.text1, marginBottom: 8, fontWeight: 700, letterSpacing: 1 }}>SUPPORTED PROTOCOLS</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {dev?.protocols.map(p => <ProtoBadge key={p} proto={p} />)}
          </div>
          <div style={{ marginTop: 10 }}>
            <Input label="Preferred Protocol" type="select" value={dev?.protocols[0]} onChange={() => {}} options={dev?.protocols} />
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 0, background: T.bg2, borderRadius: 10, padding: 4, border: `1px solid ${T.border}`, alignSelf: "flex-start" }}>
        {[["fields", "📋 Form Fields"], ["script", "💻 Script Template"], ["diag", "🔍 Diag Commands"]].map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id)} style={{ padding: "7px 16px", borderRadius: 7, border: "none", background: activeTab === id ? T.accent + "22" : "transparent", color: activeTab === id ? T.accent : T.text1, fontSize: 12, fontWeight: 700, fontFamily: T.font, cursor: "pointer" }}>{label}</button>
        ))}
      </div>

      {/* Fields Tab */}
      {activeTab === "fields" && (
        <div style={{ flex: 1, overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: T.text1 }}>{fields.length} fields configured</div>
            <div style={{ display: "flex", gap: 8 }}>
              <Btn variant="primary" size="sm" onClick={addField}>+ Add Field</Btn>
              <Btn variant="purple" size="sm" onClick={generateScriptFromForm} disabled={generating}>{generating ? "⟳ Generating..." : "✨ AI Generate Script"}</Btn>
            </div>
          </div>
          {fields.map((f, i) => (
            <Card key={f.id} style={{ marginBottom: 8, padding: "12px 16px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto auto auto", gap: 8, alignItems: "center" }}>
                <input value={f.label} onChange={e => updateField(f.id, "label", e.target.value)} style={{ background: T.bg1, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 10px", color: T.text0, fontSize: 12, fontFamily: T.font, outline: "none" }} />
                <select value={f.type} onChange={e => updateField(f.id, "type", e.target.value)} style={{ background: T.bg1, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 10px", color: T.text0, fontSize: 12, fontFamily: T.font, outline: "none" }}>
                  {["text", "password", "number", "select", "toggle", "textarea"].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: T.text1, cursor: "pointer" }}>
                  <input type="checkbox" checked={f.required} onChange={e => updateField(f.id, "required", e.target.checked)} />Required
                </label>
                <Badge color={T.text2} small>#{i + 1}</Badge>
                <button onClick={() => removeField(f.id)} style={{ background: "none", border: "none", color: T.red, cursor: "pointer", fontSize: 16 }}>×</button>
              </div>
              <input value={f.placeholder || ""} onChange={e => updateField(f.id, "placeholder", e.target.value)} placeholder="Placeholder text..." style={{ marginTop: 8, width: "100%", background: T.bg1, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 10px", color: T.text2, fontSize: 11, fontFamily: T.font, outline: "none", boxSizing: "border-box" }} />
            </Card>
          ))}
        </div>
      )}

      {/* Script Tab */}
      {activeTab === "script" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 12, color: T.text1 }}>Use <code style={{ color: T.accent, background: T.accentDim, padding: "1px 5px", borderRadius: 4 }}>{"{{field_id}}"}</code> for variable substitution</div>
            <Btn variant="purple" size="sm" onClick={generateScriptFromForm} disabled={generating}>{generating ? "⟳ Generating..." : "✨ AI Regenerate"}</Btn>
          </div>
          {engine.running ? (
            <Card style={{ flex: 1 }}><Terminal lines={engine.log} height={300} /></Card>
          ) : (
            <textarea value={scriptTemplate} onChange={e => setScriptTemplate(e.target.value)} style={{ flex: 1, minHeight: 320, background: "#020205", border: `1px solid ${T.border}`, borderRadius: 8, padding: 14, color: T.text0, fontFamily: T.mono, fontSize: 12, outline: "none", resize: "vertical", lineHeight: 1.6 }} placeholder="# Click 'AI Generate Script' to auto-generate from your form fields&#10;# Or write your script manually using {{variable}} substitution&#10;&#10;# Example:&#10;# ssh admin@{{ip}}&#10;# configure terminal&#10;# hostname {{asset_name}}" />
          )}
        </div>
      )}

      {/* Diag Commands Tab */}
      {activeTab === "diag" && (
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, color: T.text1, marginBottom: 12 }}>Commands run when scanning a previously programmed device</div>
          {(dev?.diagCommands || []).map((cmd, i) => (
            <Card key={i} style={{ marginBottom: 8, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ color: T.text2, fontFamily: T.mono, fontSize: 12 }}>❯</span>
              <span style={{ fontFamily: T.mono, fontSize: 13, color: T.accent, flex: 1 }}>{cmd}</span>
              <Badge color={T.text2} small>Diag</Badge>
            </Card>
          ))}
          <Btn variant="primary" size="sm" onClick={addField} style={{ marginTop: 8 }}>+ Add Command</Btn>
        </div>
      )}

      {/* Save Button */}
      <div style={{ display: "flex", gap: 10 }}>
        <Btn variant="primary" style={{ flex: 1 }}>💾 Save Template</Btn>
        <Btn variant="success" style={{ flex: 1 }}>🚀 Publish to Vendor Portal</Btn>
      </div>
    </div>
  );
};

// ─── DEVICE REGISTRY ─────────────────────────────────────────────────────────
const DeviceRegistry = () => {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const filtered = MOCK_DEVICES.filter(d =>
    (filter === "all" || d.type === filter || d.status === filter) &&
    (d.model.toLowerCase().includes(search.toLowerCase()) || d.qr.includes(search) || d.location.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search devices..." style={{ flex: 1, minWidth: 160, background: T.bg2, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 14px", color: T.text0, fontSize: 13, fontFamily: T.font, outline: "none" }} />
        <div style={{ display: "flex", gap: 6 }}>
          {["all", "online", "pending", "error"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ padding: "7px 14px", borderRadius: 7, border: `1px solid ${filter === f ? T.accent : T.border}`, background: filter === f ? T.accentDim : "transparent", color: filter === f ? T.accent : T.text1, fontSize: 11, fontWeight: 700, fontFamily: T.font, cursor: "pointer", textTransform: "capitalize" }}>{f}</button>
          ))}
        </div>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 4px" }}>
          <thead>
            <tr style={{ fontSize: 11, color: T.text2, fontWeight: 700, letterSpacing: 1 }}>
              {["Device", "Type", "Project", "Location", "Protocol", "Status", "Last Programmed", ""].map(h => (
                <th key={h} style={{ padding: "6px 12px", textAlign: "left", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(d => {
              const dev = DEVICE_LIBRARY[d.type];
              return (
                <tr key={d.id} style={{ background: T.bg2, transition: "background 0.15s", cursor: "pointer" }}>
                  <td style={{ padding: "12px 14px", borderRadius: "8px 0 0 8px", border: `1px solid ${T.border}`, borderRight: "none" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 18 }}>{dev?.icon}</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: T.text0 }}>{d.model}</div>
                        <div style={{ fontSize: 10, color: T.text2, fontFamily: T.mono }}>{d.qr}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "12px 14px", border: `1px solid ${T.border}`, borderLeft: "none", borderRight: "none" }}><Badge color={dev?.color || T.text1} small>{dev?.label}</Badge></td>
                  <td style={{ padding: "12px 14px", border: `1px solid ${T.border}`, borderLeft: "none", borderRight: "none", fontSize: 12, color: T.text1 }}>{d.project}</td>
                  <td style={{ padding: "12px 14px", border: `1px solid ${T.border}`, borderLeft: "none", borderRight: "none", fontSize: 12, color: d.location ? T.text0 : T.text2 }}>{d.location || "—"}</td>
                  <td style={{ padding: "12px 14px", border: `1px solid ${T.border}`, borderLeft: "none", borderRight: "none" }}>
                    <div style={{ display: "flex", gap: 4 }}>{dev?.protocols.slice(0, 2).map(p => <ProtoBadge key={p} proto={p} />)}</div>
                  </td>
                  <td style={{ padding: "12px 14px", border: `1px solid ${T.border}`, borderLeft: "none", borderRight: "none" }}><StatusDot status={d.status} /></td>
                  <td style={{ padding: "12px 14px", border: `1px solid ${T.border}`, borderLeft: "none", borderRight: "none", fontSize: 11, color: T.text2 }}>{d.lastProgrammed || "Never"}</td>
                  <td style={{ padding: "12px 14px", borderRadius: "0 8px 8px 0", border: `1px solid ${T.border}`, borderLeft: "none" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <Btn variant="primary" size="sm">⚙️</Btn>
                      <Btn variant="ghost" size="sm">🔍</Btn>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── PROJECTS VIEW ───────────────────────────────────────────────────────────
const ProjectsView = () => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
    {MOCK_PROJECTS.map(p => {
      const pct = Math.round((p.programmed / p.devices) * 100);
      return (
        <Card key={p.id} hover style={{ cursor: "pointer" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: T.text0, marginBottom: 2 }}>{p.name}</div>
              <div style={{ fontSize: 12, color: T.text1 }}>{p.client}</div>
            </div>
            <Badge color={p.status === "complete" ? T.green : T.amber} small>{p.status === "complete" ? "Complete" : "Active"}</Badge>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
            {[["Total Devices", p.devices, T.text1], ["Programmed", p.programmed, T.green], ["Remaining", p.devices - p.programmed, T.amber]].map(([l, v, c]) => (
              <div key={l} style={{ background: T.bg1, borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: c }}>{v}</div>
                <div style={{ fontSize: 10, color: T.text2 }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 6, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 11, color: T.text2 }}>Progress</span>
            <span style={{ fontSize: 11, color: pct === 100 ? T.green : T.accent, fontWeight: 700 }}>{pct}%</span>
          </div>
          <div style={{ height: 6, background: T.bg1, borderRadius: 99, overflow: "hidden", marginBottom: 12 }}>
            <div style={{ height: "100%", width: `${pct}%`, background: pct === 100 ? T.green : `linear-gradient(90deg, ${T.accent}, ${T.purple})`, borderRadius: 99, transition: "width 0.5s" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 11, color: T.text2 }}>Vendor: <span style={{ color: T.text1 }}>{p.vendor}</span></div>
            <Btn variant="primary" size="sm">View Project →</Btn>
          </div>
        </Card>
      );
    })}
    <Card hover style={{ border: `2px dashed ${T.border}`, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 180, cursor: "pointer" }}>
      <div style={{ textAlign: "center", color: T.text2 }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>+</div>
        <div style={{ fontSize: 13 }}>New Project</div>
      </div>
    </Card>
  </div>
);

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
const Dashboard = () => {
  const stats = [
    { label: "Total Devices", value: "168", sub: "+12 this week", color: T.accent },
    { label: "Online Now", value: "134", sub: "79.8% uptime", color: T.green },
    { label: "Pending Setup", value: "27", sub: "Across 3 projects", color: T.amber },
    { label: "Error State", value: "7", sub: "Needs attention", color: T.red },
  ];
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        {stats.map(s => (
          <Card key={s.label} style={{ borderLeft: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color, marginBottom: 2 }}>{s.value}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: T.text0, marginBottom: 2 }}>{s.label}</div>
            <div style={{ fontSize: 11, color: T.text2 }}>{s.sub}</div>
          </Card>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: T.text1, marginBottom: 14 }}>DEVICE DISTRIBUTION</div>
          {Object.entries(DEVICE_LIBRARY).map(([key, d]) => {
            const count = MOCK_DEVICES.filter(dev => dev.type === key).length;
            const pct = Math.round((count / MOCK_DEVICES.length) * 100);
            return (
              <div key={key} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: T.text1 }}>{d.icon} {d.label}</span>
                  <span style={{ fontSize: 11, color: T.text2 }}>{count} devices</span>
                </div>
                <div style={{ height: 4, background: T.bg1, borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: d.color, borderRadius: 99 }} />
                </div>
              </div>
            );
          })}
        </Card>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: T.text1, marginBottom: 14 }}>RECENT ACTIVITY</div>
          {[
            { time: "2m ago", text: "NX-1U-OPTIC Rev 12.3 programmed", type: "success", icon: "✓" },
            { time: "18m ago", text: "Crestron CP4N — connection error", type: "error", icon: "✕" },
            { time: "1h ago", text: "8 cameras programmed — Westfield P1", type: "success", icon: "✓" },
            { time: "2h ago", text: "New vendor onboarded: NetVision Inc", type: "info", icon: "★" },
            { time: "3h ago", text: "Template updated: Axis P3245", type: "info", icon: "✎" },
            { time: "5h ago", text: "Harbor View Hotel — project complete", type: "success", icon: "●" },
          ].map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", paddingBottom: 10, borderBottom: i < 5 ? `1px solid ${T.border}` : "none", marginBottom: 10 }}>
              <span style={{ fontSize: 11, color: a.type === "success" ? T.green : a.type === "error" ? T.red : T.accent, marginTop: 2 }}>{a.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: T.text0 }}>{a.text}</div>
                <div style={{ fontSize: 10, color: T.text2 }}>{a.time}</div>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function ScleraDeviceIQ() {
  const [view, setView] = useState("dashboard"); // dashboard | devices | projects | templates | installer
  const [mobileView, setMobileView] = useState(false);

  useEffect(() => {
    const check = () => setMobileView(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const NAV = [
    { id: "dashboard", icon: "⬡", label: "Dashboard" },
    { id: "devices", icon: "◈", label: "Devices" },
    { id: "projects", icon: "◻", label: "Projects" },
    { id: "templates", icon: "◇", label: "Templates" },
    { id: "installer", icon: "⊕", label: "Installer App" },
  ];

  const isInstaller = view === "installer";

  return (
    <div style={{ fontFamily: T.font, background: T.bg0, minHeight: "100vh", color: T.text0 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: ${T.bg1}; }
        ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 99px; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        select option { background: ${T.bg2}; }
      `}</style>

      {!isInstaller && (
        <div style={{ display: "flex", minHeight: "100vh" }}>
          {/* Sidebar */}
          <div style={{ width: 220, background: T.bg1, borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, height: "100vh" }}>
            {/* Logo */}
            <div style={{ padding: "24px 20px 20px", borderBottom: `1px solid ${T.border}` }}>
              <div style={{ fontSize: 10, color: T.accent, fontWeight: 800, letterSpacing: 3, textTransform: "uppercase" }}>Sclera</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: T.text0, lineHeight: 1 }}>DeviceIQ</div>
              <div style={{ fontSize: 10, color: T.text2, marginTop: 2 }}>Vendor Portal v2.0</div>
            </div>

            {/* Nav */}
            <nav style={{ flex: 1, padding: "12px 10px" }}>
              {NAV.map(n => (
                <button key={n.id} onClick={() => setView(n.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, border: "none", background: view === n.id ? T.accentDim : "transparent", color: view === n.id ? T.accent : T.text1, fontSize: 13, fontWeight: view === n.id ? 700 : 500, fontFamily: T.font, cursor: "pointer", marginBottom: 2, textAlign: "left", transition: "all 0.15s" }}>
                  <span style={{ fontSize: 16 }}>{n.icon}</span>{n.label}
                  {n.id === "installer" && <span style={{ marginLeft: "auto", background: T.green + "33", color: T.green, fontSize: 9, fontWeight: 800, padding: "2px 6px", borderRadius: 99, letterSpacing: 0.5 }}>FIELD</span>}
                </button>
              ))}
            </nav>

            {/* Vendor Info */}
            <div style={{ padding: "16px 20px", borderTop: `1px solid ${T.border}` }}>
              <div style={{ fontSize: 10, color: T.text2, marginBottom: 4 }}>LOGGED IN AS</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.text0 }}>SecureTech Pro</div>
              <div style={{ fontSize: 11, color: T.text1 }}>Sclera Ecosystem Partner</div>
              <div style={{ marginTop: 8 }}><Badge color={T.green} small>● Active</Badge></div>
            </div>
          </div>

          {/* Main */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
            {/* Top Bar */}
            <div style={{ height: 56, background: T.bg1, borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", padding: "0 28px", justifyContent: "space-between", flexShrink: 0 }}>
              <div>
                <span style={{ fontSize: 16, fontWeight: 800, color: T.text0 }}>
                  {NAV.find(n => n.id === view)?.label}
                </span>
                {view === "templates" && <span style={{ fontSize: 12, color: T.text2, marginLeft: 10 }}>Build & manage device programming templates</span>}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Badge color={T.accent} small>AWS: us-east-1</Badge>
                <Badge color={T.green} small>● API Connected</Badge>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: T.accentDim, border: `1px solid ${T.accent}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, cursor: "pointer" }}>V</div>
              </div>
            </div>

            {/* Content */}
            <div style={{ flex: 1, padding: 24, overflowY: "auto" }}>
              {view === "dashboard" && <Dashboard />}
              {view === "devices" && <DeviceRegistry />}
              {view === "projects" && <ProjectsView />}
              {view === "templates" && <TemplateBuilder />}
            </div>
          </div>
        </div>
      )}

      {/* Installer App — Mobile Frame */}
      {isInstaller && (
        <div style={{ display: "flex", minHeight: "100vh", background: T.bg0 }}>
          <div style={{ width: 220, background: T.bg1, borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
            <div style={{ padding: "24px 20px 20px", borderBottom: `1px solid ${T.border}` }}>
              <div style={{ fontSize: 10, color: T.accent, fontWeight: 800, letterSpacing: 3 }}>Sclera</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: T.text0 }}>DeviceIQ</div>
            </div>
            <nav style={{ flex: 1, padding: "12px 10px" }}>
              {NAV.map(n => (
                <button key={n.id} onClick={() => setView(n.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, border: "none", background: view === n.id ? T.accentDim : "transparent", color: view === n.id ? T.accent : T.text1, fontSize: 13, fontWeight: view === n.id ? 700 : 500, fontFamily: T.font, cursor: "pointer", marginBottom: 2, textAlign: "left" }}>
                  <span style={{ fontSize: 16 }}>{n.icon}</span>{n.label}
                </button>
              ))}
            </nav>
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "flex-start", justifyContent: "center", padding: 32, background: `radial-gradient(ellipse at center, ${T.bg2} 0%, ${T.bg0} 70%)` }}>
            <div style={{ width: 390, background: T.bg0, borderRadius: 40, border: `2px solid ${T.border}`, overflow: "hidden", boxShadow: `0 0 60px ${T.accentGlow}, 0 40px 80px rgba(0,0,0,0.8)`, maxHeight: "85vh", display: "flex", flexDirection: "column" }}>
              {/* Phone notch */}
              <div style={{ height: 28, background: T.bg1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 80, height: 6, background: T.bg3, borderRadius: 99 }} />
              </div>
              <div style={{ flex: 1, overflowY: "auto" }}>
                <InstallerApp />
              </div>
            </div>
            <div style={{ marginLeft: 32, maxWidth: 280 }}>
              <div style={{ fontSize: 13, color: T.accent, fontWeight: 800, letterSpacing: 2, marginBottom: 8, textTransform: "uppercase" }}>Field Installer App</div>
              <div style={{ fontSize: 13, color: T.text1, lineHeight: 1.8, marginBottom: 16 }}>
                Mobile-optimized PWA for field technicians. Runs on any smartphone — no app store required.
              </div>
              {[
                ["📷", "QR Scan", "Identify any device instantly"],
                ["🔌", "Auto-Connect", "SSH / Telnet / REST / SNMP"],
                ["⚙️", "Smart Forms", "Fields adapt to device type"],
                ["✨", "AI Scripts", "Auto-generated per model"],
                ["🔍", "Diagnostics", "Instant status on re-scan"],
                ["☁️", "Cloud Sync", "Logs to Sclera in real-time"],
              ].map(([icon, title, desc]) => (
                <div key={title} style={{ display: "flex", gap: 10, marginBottom: 12, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 16 }}>{icon}</span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: T.text0 }}>{title}</div>
                    <div style={{ fontSize: 11, color: T.text2 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
