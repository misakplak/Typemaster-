import { useState, useEffect } from "react";

// ═══════════════════════════════════════════════════════════════
//  API LAYER  — talks to Express server on localhost:3001
// ═══════════════════════════════════════════════════════════════
const BASE = window.location.hostname === "localhost"
  ? "http://localhost:3001/api"
  : `http://${window.location.hostname}:3001/api`;

const Token = {
  get: () => localStorage.getItem("tm_token"),
  set: (t) => localStorage.setItem("tm_token", t),
  clear: () => localStorage.removeItem("tm_token"),
};

async function request(path, options = {}) {
  const token = Token.get();
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

const api = {
  // Auth
  login:    (username, password)        => request("/auth/login",    { method:"POST", body:JSON.stringify({username,password}) }),
  register: (username, email, password) => request("/auth/register", { method:"POST", body:JSON.stringify({username,email,password}) }),
  logout:   ()                          => request("/auth/logout",   { method:"POST" }),
  me:       ()                          => request("/auth/me"),

  // Own profile
  updateProfile:  (data)                    => request("/users/me",          { method:"PATCH", body:JSON.stringify(data) }),
  changePassword: (currentPassword, newPassword) => request("/users/me/password", { method:"PATCH", body:JSON.stringify({currentPassword,newPassword}) }),
  updateSettings: (data)                    => request("/users/me/settings", { method:"PATCH", body:JSON.stringify(data) }),

  // Admin
  getUsers:      ()         => request("/admin/users"),
  createUser:    (data)     => request("/admin/users",              { method:"POST",   body:JSON.stringify(data) }),
  updateUser:    (id, data) => request(`/admin/users/${id}`,        { method:"PATCH",  body:JSON.stringify(data) }),
  resetPassword: (id, pw)   => request(`/admin/users/${id}/password`,{ method:"PATCH", body:JSON.stringify({password:pw}) }),
  deleteUser:    (id)       => request(`/admin/users/${id}`,        { method:"DELETE" }),
  getLogs:       ()         => request("/admin/logs"),
  clearLogs:     ()         => request("/admin/logs",               { method:"DELETE" }),
  getSettings:   ()         => request("/admin/settings"),
  saveSettings:  (data)     => request("/admin/settings",           { method:"PATCH",  body:JSON.stringify(data) }),
};

// ═══════════════════════════════════════════════════════════════
//  DESIGN TOKENS
// ═══════════════════════════════════════════════════════════════
const C = {
  bg:"#080810", bg2:"#0d0d1a", bg3:"#111124",
  border:"#1e1e38", border2:"#2a2a48",
  text:"#e8e8f0", text2:"#8888aa", text3:"#55557a",
  accent:"#6c63ff", accent2:"#8b83ff", accentDim:"#6c63ff22",
  green:"#4ade80", greenDim:"#4ade8022",
  red:"#f87171",   redDim:"#f8717122",
  yellow:"#fbbf24",yellowDim:"#fbbf2422",
  blue:"#60a5fa",  blueDim:"#60a5fa22",
  purple:"#c084fc",purpleDim:"#c084fc22",
};

const S = {
  page:     { minHeight:"100vh", background:C.bg, color:C.text, fontFamily:"'DM Mono',monospace" },
  card:     { background:C.bg2, border:`1px solid ${C.border}`, borderRadius:14 },
  input:    { background:C.bg3, border:`1px solid ${C.border2}`, borderRadius:8, padding:"10px 14px", color:C.text, fontFamily:"'DM Mono',monospace", fontSize:13, outline:"none", width:"100%", boxSizing:"border-box" },
  btn:      (c=C.accent) => ({ background:c, border:"none", borderRadius:8, padding:"10px 20px", color: c===C.yellow?"#000":"#fff", fontFamily:"'DM Mono',monospace", fontSize:13, fontWeight:700, cursor:"pointer", letterSpacing:0.5 }),
  btnGhost: { background:"transparent", border:`1px solid ${C.border2}`, borderRadius:8, padding:"9px 18px", color:C.text2, fontFamily:"'DM Mono',monospace", fontSize:13, cursor:"pointer" },
  label:    { fontSize:11, color:C.text2, letterSpacing:2, textTransform:"uppercase", marginBottom:6, display:"block" },
  tag:      (c) => ({ background:`${c}22`, color:c, fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:20, letterSpacing:1 }),
};

// ═══════════════════════════════════════════════════════════════
//  SHARED UI COMPONENTS
// ═══════════════════════════════════════════════════════════════
function Input({ label, type="text", value, onChange, placeholder, error, icon, disabled }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ marginBottom:16 }}>
      {label && <label style={S.label}>{label}</label>}
      <div style={{ position:"relative" }}>
        {icon && <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", fontSize:14, color:C.text3 }}>{icon}</span>}
        <input
          type={type==="password"?(show?"text":"password"):type}
          value={value} onChange={e=>onChange(e.target.value)}
          placeholder={placeholder} disabled={disabled}
          style={{ ...S.input, paddingLeft:icon?36:14, paddingRight:type==="password"?40:14, borderColor:error?C.red:C.border2, opacity:disabled?0.5:1 }}
        />
        {type==="password" && (
          <button type="button" onClick={()=>setShow(s=>!s)} style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:C.text3, fontSize:14 }}>
            {show?"🙈":"👁"}
          </button>
        )}
      </div>
      {error && <div style={{ color:C.red, fontSize:11, marginTop:4 }}>✗ {error}</div>}
    </div>
  );
}

function Select({ label, value, onChange, children }) {
  return (
    <div style={{ marginBottom:16 }}>
      {label && <label style={S.label}>{label}</label>}
      <select value={value} onChange={e=>onChange(e.target.value)} style={S.input}>{children}</select>
    </div>
  );
}

function Toggle({ label, desc, value, onChange }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 0", borderBottom:`1px solid ${C.border}` }}>
      <div>
        <div style={{ fontSize:13, fontWeight:600, marginBottom:2 }}>{label}</div>
        {desc && <div style={{ fontSize:11, color:C.text3 }}>{desc}</div>}
      </div>
      <div onClick={()=>onChange(!value)} style={{ width:44, height:24, borderRadius:12, cursor:"pointer", transition:"all 0.2s", position:"relative", background:value?C.accent:C.bg3, border:`1px solid ${value?C.accent:C.border2}` }}>
        <div style={{ position:"absolute", top:2, left:value?20:2, width:18, height:18, borderRadius:"50%", background:"#fff", transition:"left 0.2s", boxShadow:"0 1px 4px rgba(0,0,0,0.3)" }}/>
      </div>
    </div>
  );
}

function Badge({ role }) {
  const map = { admin:[C.purple,"ADMIN"], user:[C.blue,"USER"] };
  const [color, label] = map[role]||[C.text3, (role||"?").toUpperCase()];
  return <span style={S.tag(color)}>{label}</span>;
}

function StatusDot({ active }) {
  return <span style={{ display:"inline-block", width:8, height:8, borderRadius:"50%", background:active?C.green:C.text3, marginRight:6, boxShadow:active?`0 0 6px ${C.green}`:"none" }}/>;
}

function StatCard({ label, value, sub, color=C.accent, icon }) {
  return (
    <div style={{ ...S.card, padding:"20px 22px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ fontSize:11, color:C.text2, letterSpacing:2, textTransform:"uppercase", marginBottom:8 }}>{label}</div>
          <div style={{ fontSize:28, fontWeight:700, color, lineHeight:1 }}>{value}</div>
          {sub && <div style={{ fontSize:11, color:C.text3, marginTop:6 }}>{sub}</div>}
        </div>
        <div style={{ fontSize:24, opacity:0.6 }}>{icon}</div>
      </div>
    </div>
  );
}

function Modal({ title, children, onClose, width=480 }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.8)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(4px)" }}>
      <div style={{ ...S.card, width, maxWidth:"95vw", maxHeight:"90vh", overflowY:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"20px 24px", borderBottom:`1px solid ${C.border}` }}>
          <div style={{ fontSize:15, fontWeight:700 }}>{title}</div>
          <button onClick={onClose} style={{ background:"none", border:"none", color:C.text2, fontSize:20, cursor:"pointer" }}>✕</button>
        </div>
        <div style={{ padding:"24px" }}>{children}</div>
      </div>
    </div>
  );
}

function Toast({ msg, type="success", onDone }) {
  useEffect(() => { const t=setTimeout(onDone,3200); return ()=>clearTimeout(t); }, []);
  const color = type==="success"?C.green:type==="error"?C.red:C.yellow;
  const icon  = type==="success"?"✓":type==="error"?"✗":"⚠";
  return (
    <div style={{ position:"fixed", bottom:24, right:24, zIndex:2000, background:C.bg2, border:`1px solid ${color}`, borderRadius:10, padding:"12px 20px", color, fontSize:13, fontWeight:700, boxShadow:"0 4px 24px rgba(0,0,0,0.5)", animation:"slideUp 0.3s ease" }}>
      {icon} {msg}
    </div>
  );
}

function Spinner() {
  return <div style={{ width:20, height:20, border:`2px solid ${C.border2}`, borderTop:`2px solid ${C.accent}`, borderRadius:"50%", animation:"spin 0.8s linear infinite", margin:"0 auto" }}/>;
}

function Confirm({ title, message, onConfirm, onCancel, danger }) {
  return (
    <Modal title={title} onClose={onCancel} width={400}>
      <p style={{ color:C.text2, fontSize:14, lineHeight:1.7, marginBottom:24 }}>{message}</p>
      <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
        <button onClick={onCancel} style={S.btnGhost}>Cancel</button>
        <button onClick={onConfirm} style={S.btn(danger?C.red:C.accent)}>{danger?"Delete":"Confirm"}</button>
      </div>
    </Modal>
  );
}

function Avatar({ username, size=32 }) {
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", background:`linear-gradient(135deg,${C.accent},${C.purple})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.4, fontWeight:700, color:"#fff", flexShrink:0 }}>
      {(username||"?")[0].toUpperCase()}
    </div>
  );
}

function timeAgo(iso) {
  if (!iso) return "Never";
  const d = Date.now()-new Date(iso).getTime();
  if (d < 60000) return "just now";
  if (d < 3600000) return Math.floor(d/60000)+"m ago";
  if (d < 86400000) return Math.floor(d/3600000)+"h ago";
  return Math.floor(d/86400000)+"d ago";
}

// ═══════════════════════════════════════════════════════════════
//  AUTH PAGE  (Login + Register)
// ═══════════════════════════════════════════════════════════════
function AuthPage({ onAuth }) {
  const [mode, setMode]       = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(""); setLoading(true);
    try {
      let res;
      if (mode==="login") {
        res = await api.login(username, password);
      } else {
        if (password !== confirm) throw new Error("Passwords do not match");
        res = await api.register(username, email, password);
      }
      Token.set(res.token);
      onAuth(res.user);
    } catch(e) {
      setError(e.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ ...S.page, display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden" }}>
      {/* BG */}
      <div style={{ position:"absolute", top:"10%", left:"5%", width:400, height:400, borderRadius:"50%", background:"radial-gradient(circle,#6c63ff0a,transparent 70%)", pointerEvents:"none" }}/>
      <div style={{ position:"absolute", bottom:"10%", right:"5%", width:300, height:300, borderRadius:"50%", background:"radial-gradient(circle,#c084fc0a,transparent 70%)", pointerEvents:"none" }}/>
      <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(108,99,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(108,99,255,0.03) 1px,transparent 1px)", backgroundSize:"32px 32px", pointerEvents:"none" }}/>

      <div style={{ width:420, animation:"slideUp 0.4s ease" }}>
        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ fontSize:10, letterSpacing:6, color:C.text3, marginBottom:10, fontFamily:"'Syne',sans-serif" }}>TYPEMASTER</div>
          <div style={{ fontSize:34, fontWeight:800, fontFamily:"'Syne',sans-serif", lineHeight:1 }}>
            <span style={{ background:"linear-gradient(135deg,#6c63ff,#c084fc)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              {mode==="login"?"Welcome back ⌨":"Join TypeMaster ⌨"}
            </span>
          </div>
          <div style={{ color:C.text3, fontSize:12, marginTop:8 }}>
            {mode==="login"?"Sign in to your account":"Create a new account"}
          </div>
        </div>

        <div style={{ ...S.card, padding:"32px" }}>
          {/* Tabs */}
          <div style={{ display:"flex", background:C.bg3, borderRadius:10, padding:4, marginBottom:24 }}>
            {[["login","Sign In"],["register","Register"]].map(([m,l])=>(
              <button key={m} onClick={()=>{setMode(m);setError("");}} style={{ flex:1, padding:"8px 0", borderRadius:8, border:"none", cursor:"pointer", fontFamily:"'DM Mono',monospace", fontSize:12, fontWeight:700, letterSpacing:1, transition:"all 0.2s", background:mode===m?C.accent:"transparent", color:mode===m?"#fff":C.text3 }}>{l}</button>
            ))}
          </div>

          {/* Server offline warning */}
          <div style={{ background:C.yellowDim, border:`1px solid ${C.yellow}44`, borderRadius:8, padding:"10px 14px", fontSize:12, color:C.yellow, marginBottom:16 }}>
            ⚠ Make sure the server is running: <strong>cd server && npm run dev</strong>
          </div>

          {error && (
            <div style={{ background:C.redDim, border:`1px solid ${C.red}44`, borderRadius:8, padding:"10px 14px", color:C.red, fontSize:12, marginBottom:16 }}>✗ {error}</div>
          )}

          <Input label="Username or Email" icon="👤" value={username} onChange={setUsername} placeholder="Enter username..."/>
          {mode==="register" && <Input label="Email Address" icon="✉" value={email} onChange={setEmail} placeholder="your@email.com"/>}
          <Input label="Password" type="password" icon="🔒" value={password} onChange={setPassword} placeholder="Enter password..."/>
          {mode==="register" && <Input label="Confirm Password" type="password" icon="🔒" value={confirm} onChange={setConfirm} placeholder="Repeat password..."/>}

          {mode==="login" && (
            <div style={{ fontSize:11, color:C.text3, marginBottom:16 }}>
              Default admin: <span style={{color:C.accent}}>admin</span> / <span style={{color:C.accent}}>admin123</span>
            </div>
          )}

          <button onClick={submit} disabled={loading} onKeyDown={e=>e.key==="Enter"&&submit()}
            style={{ ...S.btn(), width:"100%", padding:"13px", fontSize:14, background:"linear-gradient(135deg,#6c63ff,#8b83ff)", opacity:loading?0.7:1 }}>
            {loading ? <Spinner/> : mode==="login"?"Sign In →":"Create Account →"}
          </button>
        </div>

        <div style={{ textAlign:"center", marginTop:14, fontSize:12, color:C.text3 }}>
          {mode==="login"?"No account? ":"Already registered? "}
          <button onClick={()=>{setMode(mode==="login"?"register":"login");setError("");}} style={{ background:"none", border:"none", color:C.accent, cursor:"pointer", fontFamily:"'DM Mono',monospace", fontSize:12 }}>
            {mode==="login"?"Register here":"Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  SIDEBAR
// ═══════════════════════════════════════════════════════════════
const ADMIN_NAV = [
  { id:"dashboard", icon:"▦",  label:"Dashboard"    },
  { id:"users",     icon:"👥", label:"Users"         },
  { id:"activity",  icon:"📋", label:"Activity Log"  },
  { id:"settings",  icon:"⚙",  label:"App Settings"  },
  { id:"profile",   icon:"👤", label:"My Profile"    },
];
const USER_NAV = [
  { id:"profile",   icon:"👤", label:"My Profile"    },
];

function Sidebar({ page, setPage, user, onLogout }) {
  const nav = user.role==="admin" ? ADMIN_NAV : USER_NAV;
  return (
    <div style={{ width:220, minHeight:"100vh", background:C.bg2, borderRight:`1px solid ${C.border}`, display:"flex", flexDirection:"column", flexShrink:0 }}>
      <div style={{ padding:"24px 20px", borderBottom:`1px solid ${C.border}` }}>
        <div style={{ fontSize:9, letterSpacing:5, color:C.text3, marginBottom:4 }}>TYPEMASTER</div>
        <div style={{ fontSize:14, fontWeight:700, fontFamily:"'Syne',sans-serif", color:C.accent }}>
          {user.role==="admin"?"⌨ Admin Panel":"⌨ Dashboard"}
        </div>
      </div>

      <nav style={{ flex:1, padding:"16px 12px" }}>
        {nav.map(item=>(
          <button key={item.id} onClick={()=>setPage(item.id)} style={{ display:"flex", alignItems:"center", gap:10, width:"100%", padding:"10px 12px", borderRadius:8, border:"none", cursor:"pointer", textAlign:"left", fontFamily:"'DM Mono',monospace", fontSize:12, fontWeight:page===item.id?700:400, letterSpacing:0.5, marginBottom:2, transition:"all 0.15s", background:page===item.id?C.accentDim:"transparent", color:page===item.id?C.accent2:C.text2 }}>
            <span style={{ fontSize:14 }}>{item.icon}</span>
            {item.label}
            {page===item.id && <div style={{ marginLeft:"auto", width:3, height:16, background:C.accent, borderRadius:2 }}/>}
          </button>
        ))}
      </nav>

      <div style={{ padding:"16px 12px", borderTop:`1px solid ${C.border}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px", background:C.bg3, borderRadius:8, marginBottom:8 }}>
          <Avatar username={user.username} size={32}/>
          <div style={{ overflow:"hidden" }}>
            <div style={{ fontSize:12, fontWeight:700, color:C.text, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{user.username}</div>
            <Badge role={user.role}/>
          </div>
        </div>
        <button onClick={onLogout} style={{ ...S.btnGhost, width:"100%", fontSize:11, padding:"7px", color:C.red, borderColor:C.red+"44" }}>⏻ Sign Out</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  DASHBOARD
// ═══════════════════════════════════════════════════════════════
function Dashboard({ user }) {
  const [users, setUsers]   = useState([]);
  const [logs, setLogs]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getUsers(), api.getLogs()])
      .then(([u, l]) => { setUsers(u); setLogs(l); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding:40, textAlign:"center" }}><Spinner/></div>;

  const active   = users.filter(u=>u.active).length;
  const totalGames = users.reduce((a,u)=>a+(u.stats?.games_played||0),0);
  const withWpm  = users.filter(u=>(u.stats?.avg_wpm||0)>0);
  const avgWpm   = withWpm.length ? Math.round(withWpm.reduce((a,u)=>a+(u.stats.avg_wpm||0),0)/withWpm.length) : 0;
  const topUser  = [...users].sort((a,b)=>(b.stats?.best_wpm||0)-(a.stats?.best_wpm||0))[0];
  const ACTION_COLOR = { LOGIN:C.green, REGISTER:C.blue, LOGIN_FAIL:C.red, SETTINGS_CHANGE:C.yellow, USER_EDIT:C.purple, USER_DELETE:C.red, LOGOUT:C.text3 };

  return (
    <div style={{ padding:"32px" }}>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontSize:22, fontWeight:700, fontFamily:"'Syne',sans-serif", marginBottom:4 }}>Dashboard</h1>
        <div style={{ color:C.text3, fontSize:12 }}>Welcome back, <span style={{color:C.accent}}>{user.username}</span> · {new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}</div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }}>
        <StatCard label="Total Users"  value={users.length} sub={`${active} active`}                color={C.accent}  icon="👥"/>
        <StatCard label="Games Played" value={totalGames}   sub="all users combined"                color={C.green}   icon="🎮"/>
        <StatCard label="Avg WPM"      value={avgWpm}       sub="across all users"                  color={C.yellow}  icon="⚡"/>
        <StatCard label="Top Speed"    value={topUser?.stats?.best_wpm||0} sub={`by ${topUser?.username||"—"}`} color={C.purple} icon="🏆"/>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        {/* Recent activity */}
        <div style={{ ...S.card, padding:"20px" }}>
          <div style={{ fontSize:13, fontWeight:700, marginBottom:16, color:C.text2 }}>RECENT ACTIVITY</div>
          {logs.slice(0,8).map(e=>(
            <div key={e.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 0", borderBottom:`1px solid ${C.border}` }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:ACTION_COLOR[e.action]||C.text3, flexShrink:0 }}/>
              <div style={{ flex:1, overflow:"hidden" }}>
                <div style={{ fontSize:12, color:C.text, fontWeight:600 }}>{e.username||"—"}</div>
                <div style={{ fontSize:11, color:C.text3, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{e.detail}</div>
              </div>
              <div style={{ fontSize:10, color:C.text3, whiteSpace:"nowrap" }}>{timeAgo(e.timestamp)}</div>
            </div>
          ))}
          {logs.length===0 && <div style={{ color:C.text3, fontSize:12 }}>No activity yet</div>}
        </div>

        {/* Leaderboard */}
        <div style={{ ...S.card, padding:"20px" }}>
          <div style={{ fontSize:13, fontWeight:700, marginBottom:16, color:C.text2 }}>LEADERBOARD</div>
          {[...users].sort((a,b)=>(b.stats?.best_wpm||0)-(a.stats?.best_wpm||0)).slice(0,6).map((u,i)=>(
            <div key={u.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"8px 0", borderBottom:`1px solid ${C.border}` }}>
              <div style={{ fontSize:13, color:i===0?C.yellow:i===1?C.text2:C.text3, width:20, textAlign:"center", fontWeight:700 }}>
                {i===0?"🥇":i===1?"🥈":i===2?"🥉":`#${i+1}`}
              </div>
              <Avatar username={u.username} size={28}/>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:12, fontWeight:600 }}>{u.username}</div>
                <div style={{ fontSize:10, color:C.text3 }}>{u.stats?.games_played||0} games</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:14, fontWeight:700, color:C.accent }}>{u.stats?.best_wpm||0}</div>
                <div style={{ fontSize:10, color:C.text3 }}>best WPM</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  USER MANAGEMENT
// ═══════════════════════════════════════════════════════════════
function UserManagement({ currentUser, addToast }) {
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [modal, setModal]   = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm]     = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);

  const load = () => { setLoading(true); api.getUsers().then(setUsers).catch(e=>addToast(e.message,"error")).finally(()=>setLoading(false)); };
  useEffect(load, []);

  const F = (k,v) => setForm(f=>({...f,[k]:v}));

  const filtered = users.filter(u=>{
    const q=search.toLowerCase();
    return (!q||u.username.toLowerCase().includes(q)||u.email.toLowerCase().includes(q)) && (roleFilter==="all"||u.role===roleFilter);
  });

  const openAdd  = () => { setForm({username:"",email:"",password:"",role:"user",active:true}); setModal("add"); };
  const openEdit = (u) => { setSelected(u); setForm({username:u.username,email:u.email,role:u.role,active:!!u.active}); setModal("edit"); };
  const openView = (u) => { setSelected(u); setModal("view"); };
  const openPw   = (u) => { setSelected(u); setForm({password:"",confirm:""}); setModal("password"); };

  const doSave = async (fn, successMsg) => {
    setSaving(true);
    try { await fn(); addToast(successMsg); setModal(null); load(); }
    catch(e) { addToast(e.message,"error"); }
    setSaving(false);
  };

  const saveAdd  = () => doSave(() => api.createUser(form), "User created");
  const saveEdit = () => doSave(() => api.updateUser(selected.id, form), "User updated");
  const savePw   = () => {
    if (form.password!==form.confirm) { addToast("Passwords don't match","error"); return; }
    doSave(() => api.resetPassword(selected.id, form.password), "Password changed");
  };
  const doDelete = (u) => doSave(() => api.deleteUser(u.id), "User deleted").then(()=>setConfirmDel(null));
  const doToggle = (u) => doSave(() => api.updateUser(u.id,{username:u.username,email:u.email,role:u.role,active:!u.active}), u.active?"User disabled":"User enabled");

  if (loading) return <div style={{ padding:40, textAlign:"center" }}><Spinner/></div>;

  return (
    <div style={{ padding:"32px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700, fontFamily:"'Syne',sans-serif", marginBottom:4 }}>User Management</h1>
          <div style={{ color:C.text3, fontSize:12 }}>{users.length} users · {users.filter(u=>u.active).length} active</div>
        </div>
        <button onClick={openAdd} style={S.btn()}>+ Add User</button>
      </div>

      {/* Filters */}
      <div style={{ display:"flex", gap:12, marginBottom:20 }}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍  Search..." style={{ ...S.input, width:280 }}/>
        <div style={{ display:"flex", gap:6 }}>
          {["all","admin","user"].map(r=>(
            <button key={r} onClick={()=>setRoleFilter(r)} style={{ ...S.btnGhost, padding:"8px 14px", fontSize:11, letterSpacing:1, textTransform:"uppercase", background:roleFilter===r?C.accentDim:"transparent", color:roleFilter===r?C.accent:C.text2, borderColor:roleFilter===r?C.accent:C.border2 }}>{r}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ ...S.card, overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ borderBottom:`1px solid ${C.border}` }}>
              {["User","Email","Role","Status","Games","Best WPM","Last Login","Actions"].map(h=>(
                <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:10, color:C.text3, letterSpacing:2, textTransform:"uppercase", fontWeight:700, whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u,i)=>(
              <tr key={u.id} style={{ borderBottom:`1px solid ${C.border}`, background:i%2===0?"transparent":C.bg+"55" }}>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <Avatar username={u.username} size={32}/>
                    <div>
                      <div style={{ fontSize:13, fontWeight:600 }}>{u.username}</div>
                      {u.id===currentUser.id && <div style={{ fontSize:9, color:C.accent, letterSpacing:1 }}>YOU</div>}
                    </div>
                  </div>
                </td>
                <td style={{ padding:"12px 16px", fontSize:12, color:C.text2 }}>{u.email}</td>
                <td style={{ padding:"12px 16px" }}><Badge role={u.role}/></td>
                <td style={{ padding:"12px 16px" }}>
                  <StatusDot active={!!u.active}/>
                  <span style={{ fontSize:11, color:u.active?C.green:C.text3 }}>{u.active?"Active":"Disabled"}</span>
                </td>
                <td style={{ padding:"12px 16px", fontSize:12, color:C.text2 }}>{u.stats?.games_played||0}</td>
                <td style={{ padding:"12px 16px", fontSize:13, fontWeight:700, color:C.accent }}>{u.stats?.best_wpm||"—"}</td>
                <td style={{ padding:"12px 16px", fontSize:11, color:C.text3, whiteSpace:"nowrap" }}>{timeAgo(u.last_login)}</td>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", gap:5 }}>
                    <button onClick={()=>openView(u)} title="View"           style={{ background:C.blueDim,  border:"none", borderRadius:6, padding:"5px 8px", cursor:"pointer", fontSize:12 }}>👁</button>
                    <button onClick={()=>openEdit(u)} title="Edit"           style={{ background:C.accentDim,border:"none", borderRadius:6, padding:"5px 8px", cursor:"pointer", fontSize:12 }}>✏</button>
                    <button onClick={()=>openPw(u)}   title="Password"       style={{ background:C.yellowDim,border:"none", borderRadius:6, padding:"5px 8px", cursor:"pointer", fontSize:12 }}>🔑</button>
                    <button onClick={()=>doToggle(u)} title={u.active?"Disable":"Enable"} style={{ background:u.active?C.redDim:C.greenDim, border:"none", borderRadius:6, padding:"5px 8px", cursor:"pointer", fontSize:12 }}>{u.active?"🚫":"✅"}</button>
                    <button onClick={()=>setConfirmDel(u)} title="Delete"   style={{ background:C.redDim,   border:"none", borderRadius:6, padding:"5px 8px", cursor:"pointer", fontSize:12 }}>🗑</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length===0 && <div style={{ padding:"40px", textAlign:"center", color:C.text3 }}>No users found</div>}
      </div>

      {/* ── MODALS ── */}
      {modal==="view" && selected && (
        <Modal title={`${selected.username}'s Profile`} onClose={()=>setModal(null)} width={540}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:20 }}>
            {[["Username",selected.username],["Email",selected.email],["Role",selected.role],["Status",selected.active?"Active":"Disabled"],["Games",selected.stats?.games_played||0],["Best WPM",selected.stats?.best_wpm||"—"],["Avg WPM",selected.stats?.avg_wpm||"—"],["Accuracy",(selected.stats?.avg_accuracy||0)+"%"],["Language",(selected.settings?.language||"en").toUpperCase()],["Joined",new Date(selected.created_at).toLocaleDateString()],["Last Login",selected.last_login?new Date(selected.last_login).toLocaleString():"Never"],["Total Time",Math.round((selected.stats?.total_time||0)/60)+" min"]].map(([l,v])=>(
              <div key={l} style={{ background:C.bg3, borderRadius:8, padding:"10px 14px" }}>
                <div style={{ fontSize:10, color:C.text3, letterSpacing:1, marginBottom:3 }}>{l.toUpperCase()}</div>
                <div style={{ fontSize:13, fontWeight:600 }}>{String(v)}</div>
              </div>
            ))}
          </div>
          <button onClick={()=>setModal(null)} style={S.btnGhost}>Close</button>
        </Modal>
      )}

      {modal==="edit" && selected && (
        <Modal title={`Edit: ${selected.username}`} onClose={()=>setModal(null)}>
          <Input label="Username" value={form.username} onChange={v=>F("username",v)} icon="👤"/>
          <Input label="Email"    value={form.email}    onChange={v=>F("email",v)}    icon="✉"/>
          <Select label="Role" value={form.role} onChange={v=>F("role",v)}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </Select>
          <Toggle label="Account Active" value={form.active} onChange={v=>F("active",v)}/>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:20 }}>
            <button onClick={()=>setModal(null)} style={S.btnGhost}>Cancel</button>
            <button onClick={saveEdit} disabled={saving} style={S.btn()}>{saving?"Saving…":"Save Changes"}</button>
          </div>
        </Modal>
      )}

      {modal==="add" && (
        <Modal title="Add New User" onClose={()=>setModal(null)}>
          <Input label="Username" value={form.username} onChange={v=>F("username",v)} icon="👤" placeholder="username123"/>
          <Input label="Email"    value={form.email}    onChange={v=>F("email",v)}    icon="✉"  placeholder="user@email.com"/>
          <Input label="Password" type="password" value={form.password} onChange={v=>F("password",v)} icon="🔒" placeholder="Min 6 characters"/>
          <Select label="Role" value={form.role||"user"} onChange={v=>F("role",v)}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </Select>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button onClick={()=>setModal(null)} style={S.btnGhost}>Cancel</button>
            <button onClick={saveAdd} disabled={saving} style={S.btn()}>{saving?"Creating…":"Create User"}</button>
          </div>
        </Modal>
      )}

      {modal==="password" && selected && (
        <Modal title={`Reset Password: ${selected.username}`} onClose={()=>setModal(null)}>
          <Input label="New Password"     type="password" value={form.password} onChange={v=>F("password",v)} icon="🔒" placeholder="Min 6 characters"/>
          <Input label="Confirm Password" type="password" value={form.confirm}  onChange={v=>F("confirm",v)}  icon="🔒" placeholder="Repeat password"/>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button onClick={()=>setModal(null)} style={S.btnGhost}>Cancel</button>
            <button onClick={savePw} disabled={saving} style={S.btn(C.yellow)}>{saving?"Saving…":"Change Password"}</button>
          </div>
        </Modal>
      )}

      {confirmDel && (
        <Confirm title="Delete User" danger
          message={`Permanently delete "${confirmDel.username}"? This cannot be undone.`}
          onConfirm={()=>doDelete(confirmDel)}
          onCancel={()=>setConfirmDel(null)}
        />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  ACTIVITY LOG
// ═══════════════════════════════════════════════════════════════
function ActivityLog({ addToast }) {
  const [logs, setLogs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const load = () => { setLoading(true); api.getLogs().then(setLogs).catch(e=>addToast(e.message,"error")).finally(()=>setLoading(false)); };
  useEffect(load, []);

  const doClear = async () => {
    try { await api.clearLogs(); addToast("Log cleared"); load(); }
    catch(e) { addToast(e.message,"error"); }
  };

  const ACTIONS = ["all","LOGIN","REGISTER","LOGIN_FAIL","USER_EDIT","USER_DELETE","SETTINGS_CHANGE","LOGOUT"];
  const COLOR   = { LOGIN:C.green, REGISTER:C.blue, LOGIN_FAIL:C.red, SETTINGS_CHANGE:C.yellow, USER_EDIT:C.purple, USER_DELETE:C.red, LOGOUT:C.text3 };
  const ICON    = { LOGIN:"🟢", REGISTER:"🔵", LOGIN_FAIL:"🔴", SETTINGS_CHANGE:"🟡", USER_EDIT:"🟣", USER_DELETE:"🔴", LOGOUT:"⚫" };

  const filtered = filter==="all" ? logs : logs.filter(e=>e.action===filter);

  if (loading) return <div style={{ padding:40, textAlign:"center" }}><Spinner/></div>;

  return (
    <div style={{ padding:"32px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700, fontFamily:"'Syne',sans-serif", marginBottom:4 }}>Activity Log</h1>
          <div style={{ color:C.text3, fontSize:12 }}>{logs.length} events recorded</div>
        </div>
        <button onClick={doClear} style={S.btn(C.red)}>🗑 Clear Log</button>
      </div>

      <div style={{ display:"flex", gap:6, marginBottom:20, flexWrap:"wrap" }}>
        {ACTIONS.map(a=>(
          <button key={a} onClick={()=>setFilter(a)} style={{ ...S.btnGhost, padding:"6px 12px", fontSize:10, letterSpacing:1, textTransform:"uppercase", background:filter===a?(COLOR[a]||C.accent)+"22":"transparent", color:filter===a?(COLOR[a]||C.accent):C.text2, borderColor:filter===a?(COLOR[a]||C.accent):C.border2 }}>
            {a}
          </button>
        ))}
      </div>

      <div style={{ ...S.card, overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ borderBottom:`1px solid ${C.border}` }}>
              {["Event","User","Detail","IP","Time"].map(h=>(
                <th key={h} style={{ padding:"11px 16px", textAlign:"left", fontSize:10, color:C.text3, letterSpacing:2, textTransform:"uppercase", fontWeight:700, whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(e=>(
              <tr key={e.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                <td style={{ padding:"10px 16px" }}><span style={S.tag(COLOR[e.action]||C.text3)}>{ICON[e.action]||"⚪"} {e.action}</span></td>
                <td style={{ padding:"10px 16px", fontSize:12, fontWeight:600 }}>{e.username||"—"}</td>
                <td style={{ padding:"10px 16px", fontSize:12, color:C.text2 }}>{e.detail}</td>
                <td style={{ padding:"10px 16px", fontSize:11, color:C.text3, fontFamily:"monospace" }}>{e.ip||"—"}</td>
                <td style={{ padding:"10px 16px", fontSize:11, color:C.text3, whiteSpace:"nowrap" }}>{new Date(e.timestamp).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length===0 && <div style={{ padding:"40px", textAlign:"center", color:C.text3 }}>No events found</div>}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  APP SETTINGS
// ═══════════════════════════════════════════════════════════════
function AppSettings({ currentUser, addToast }) {
  const [settings, setSettings] = useState({});
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    api.getSettings().then(s=>{setSettings(s);setLoading(false);}).catch(e=>addToast(e.message,"error"));
  }, []);

  const U = (k,v) => setSettings(s=>({...s,[k]:v}));

  const save = async () => {
    setSaving(true);
    try { await api.saveSettings(settings); addToast("Settings saved"); }
    catch(e) { addToast(e.message,"error"); }
    setSaving(false);
  };

  if (loading) return <div style={{ padding:40, textAlign:"center" }}><Spinner/></div>;

  return (
    <div style={{ padding:"32px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700, fontFamily:"'Syne',sans-serif", marginBottom:4 }}>App Settings</h1>
          <div style={{ color:C.text3, fontSize:12 }}>Global configuration — saved to the database</div>
        </div>
        <button onClick={save} disabled={saving} style={S.btn(saving?C.green:C.accent)}>{saving?"✓ Saved!":"💾 Save Changes"}</button>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24 }}>
        <div style={{ ...S.card, padding:"24px" }}>
          <div style={{ fontSize:12, fontWeight:700, color:C.text2, marginBottom:16, letterSpacing:2 }}>GENERAL</div>
          <Input label="Site Name" value={settings.site_name||""} onChange={v=>U("site_name",v)} placeholder="TypeMaster"/>
          <Select label="Default Language" value={settings.default_language||"en"} onChange={v=>U("default_language",v)}>
            <option value="en">🇬🇧 English</option>
            <option value="cs">🇨🇿 Čeština</option>
          </Select>
          <Select label="Default Role for New Users" value={settings.default_role||"user"} onChange={v=>U("default_role",v)}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </Select>
        </div>

        <div style={{ ...S.card, padding:"24px" }}>
          <div style={{ fontSize:12, fontWeight:700, color:C.text2, marginBottom:16, letterSpacing:2 }}>SECURITY</div>
          <Input label="Max Login Attempts" type="number" value={settings.max_login_attempts||5} onChange={v=>U("max_login_attempts",v)}/>
          <Input label="Session Timeout (minutes)" type="number" value={settings.session_timeout||60} onChange={v=>U("session_timeout",v)}/>
        </div>

        <div style={{ ...S.card, padding:"24px" }}>
          <div style={{ fontSize:12, fontWeight:700, color:C.text2, marginBottom:4, letterSpacing:2 }}>FEATURE TOGGLES</div>
          <Toggle label="Allow Registration"          desc="New users can sign up"                    value={settings.allow_registration==="true"}          onChange={v=>U("allow_registration",String(v))}/>
          <Toggle label="Require Email Verification"  desc="Verify email before login"                value={settings.require_email_verification==="true"}  onChange={v=>U("require_email_verification",String(v))}/>
          <Toggle label="Maintenance Mode"            desc="Lock app for non-admins"                  value={settings.maintenance_mode==="true"}            onChange={v=>U("maintenance_mode",String(v))}/>
        </div>

        <div style={{ ...S.card, padding:"24px" }}>
          <div style={{ fontSize:12, fontWeight:700, color:C.text2, marginBottom:16, letterSpacing:2 }}>SYSTEM INFO</div>
          {[["API URL", BASE],["Environment","Local / Express"],["Database","SQLite (typemaster.db)"],["Server Port","3001"]].map(([l,v])=>(
            <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid ${C.border}`, fontSize:12 }}>
              <span style={{ color:C.text2 }}>{l}</span>
              <span style={{ color:C.text, fontWeight:600, fontFamily:"monospace", fontSize:11 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  PROFILE PAGE
// ═══════════════════════════════════════════════════════════════
function ProfilePage({ user, setUser, addToast }) {
  const [tab, setTab]       = useState("info");
  const [form, setForm]     = useState({ username:user.username, email:user.email });
  const [pwForm, setPwForm] = useState({ currentPassword:"", newPassword:"", confirm:"" });
  const [pref, setPref]     = useState({ language:user.settings?.language||"en", sound_enabled:!!user.settings?.sound_enabled, show_keyboard:!!user.settings?.show_keyboard });
  const [saving, setSaving] = useState(false);

  const save = async (fn, msg) => {
    setSaving(true);
    try { const res = await fn(); if(res&&res.username) setUser(res); addToast(msg); }
    catch(e) { addToast(e.message,"error"); }
    setSaving(false);
  };

  const saveInfo  = () => save(() => api.updateProfile(form), "Profile updated");
  const savePw    = () => {
    if (pwForm.newPassword !== pwForm.confirm) { addToast("Passwords don't match","error"); return; }
    save(() => api.changePassword(pwForm.currentPassword, pwForm.newPassword), "Password changed");
  };
  const savePrefs = () => save(() => api.updateSettings(pref), "Preferences saved");

  const TABS = [["info","👤 Info"],["password","🔒 Password"],["preferences","⚙ Preferences"]];

  return (
    <div style={{ padding:"32px" }}>
      <h1 style={{ fontSize:22, fontWeight:700, fontFamily:"'Syne',sans-serif", marginBottom:24 }}>My Profile</h1>

      {/* Summary card */}
      <div style={{ ...S.card, padding:"24px", display:"flex", alignItems:"center", gap:20, marginBottom:24 }}>
        <Avatar username={user.username} size={72}/>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:20, fontWeight:700, fontFamily:"'Syne',sans-serif", marginBottom:4 }}>{user.username}</div>
          <div style={{ fontSize:12, color:C.text3, marginBottom:8 }}>{user.email}</div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <Badge role={user.role}/>
            <span style={{ fontSize:11, color:C.text3 }}>Joined {new Date(user.created_at).toLocaleDateString()}</span>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, textAlign:"center" }}>
          {[["Best WPM",user.stats?.best_wpm||0,C.accent],["Games",user.stats?.games_played||0,C.green]].map(([l,v,c])=>(
            <div key={l} style={{ background:C.bg3, borderRadius:8, padding:"10px 16px" }}>
              <div style={{ fontSize:22, fontWeight:700, color:c }}>{v}</div>
              <div style={{ fontSize:10, color:C.text3, marginTop:2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:4, marginBottom:20 }}>
        {TABS.map(([t,l])=>(
          <button key={t} onClick={()=>setTab(t)} style={{ padding:"8px 18px", borderRadius:8, border:"none", cursor:"pointer", fontFamily:"'DM Mono',monospace", fontSize:12, fontWeight:700, transition:"all 0.15s", background:tab===t?C.accentDim:"transparent", color:tab===t?C.accent:C.text2, borderBottom:tab===t?`2px solid ${C.accent}`:"2px solid transparent" }}>{l}</button>
        ))}
      </div>

      <div style={{ maxWidth:480 }}>
        {tab==="info" && (
          <div style={{ ...S.card, padding:"24px" }}>
            <Input label="Username" value={form.username} onChange={v=>setForm(f=>({...f,username:v}))} icon="👤"/>
            <Input label="Email"    value={form.email}    onChange={v=>setForm(f=>({...f,email:v}))}    icon="✉"/>
            <button onClick={saveInfo} disabled={saving} style={S.btn()}>{saving?"Saving…":"Save Changes"}</button>
          </div>
        )}
        {tab==="password" && (
          <div style={{ ...S.card, padding:"24px" }}>
            <Input label="Current Password" type="password" value={pwForm.currentPassword} onChange={v=>setPwForm(f=>({...f,currentPassword:v}))} icon="🔒"/>
            <Input label="New Password"     type="password" value={pwForm.newPassword}     onChange={v=>setPwForm(f=>({...f,newPassword:v}))}     icon="🔑"/>
            <Input label="Confirm New"      type="password" value={pwForm.confirm}          onChange={v=>setPwForm(f=>({...f,confirm:v}))}          icon="🔑"/>
            <button onClick={savePw} disabled={saving} style={S.btn(C.yellow)}>{saving?"Saving…":"Change Password"}</button>
          </div>
        )}
        {tab==="preferences" && (
          <div style={{ ...S.card, padding:"24px" }}>
            <Select label="Game Language" value={pref.language} onChange={v=>setPref(p=>({...p,language:v}))}>
              <option value="en">🇬🇧 English</option>
              <option value="cs">🇨🇿 Čeština</option>
            </Select>
            <Toggle label="Show Keyboard Guide" desc="Display finger guide in games"    value={pref.show_keyboard}  onChange={v=>setPref(p=>({...p,show_keyboard:v}))}/>
            <Toggle label="Sound Effects"        desc="Enable in-game sounds"           value={pref.sound_enabled}  onChange={v=>setPref(p=>({...p,sound_enabled:v}))}/>
            <button onClick={savePrefs} disabled={saving} style={{ ...S.btn(), marginTop:20 }}>{saving?"Saving…":"Save Preferences"}</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  ROOT APP
// ═══════════════════════════════════════════════════════════════
export default function AdminApp() {
  const [user, setUser]     = useState(null);
  const [page, setPage]     = useState("dashboard");
  const [toasts, setToasts] = useState([]);
  const [booting, setBooting] = useState(true);

  // Try to restore session from saved token
  useEffect(() => {
    const token = Token.get();
    if (!token) { setBooting(false); return; }
    api.me()
      .then(u => { setUser(u); setPage(u.role==="admin"?"dashboard":"profile"); })
      .catch(() => Token.clear())
      .finally(() => setBooting(false));
  }, []);

  const addToast = (msg, type="success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t=>[...t,{id,msg,type}]);
  };

  const handleAuth = (u) => {
    setUser(u);
    setPage(u.role==="admin"?"dashboard":"profile");
  };

  const handleLogout = async () => {
    try { await api.logout(); } catch {}
    Token.clear();
    setUser(null);
  };

  if (booting) return (
    <div style={{ ...S.page, display:"flex", alignItems:"center", justifyContent:"center" }}>
      <style>{CSS}</style>
      <Spinner/>
    </div>
  );

  return (
    <>
      <style>{CSS}</style>
      {!user
        ? <AuthPage onAuth={handleAuth}/>
        : (
          <div style={{ ...S.page, display:"flex" }}>
            <Sidebar page={page} setPage={setPage} user={user} onLogout={handleLogout}/>
            <div style={{ flex:1, overflowY:"auto", maxHeight:"100vh" }}>
              {page==="dashboard" && user.role==="admin" && <Dashboard user={user}/>}
              {page==="users"     && user.role==="admin" && <UserManagement currentUser={user} addToast={addToast}/>}
              {page==="activity"  && user.role==="admin" && <ActivityLog addToast={addToast}/>}
              {page==="settings"  && user.role==="admin" && <AppSettings currentUser={user} addToast={addToast}/>}
              {page==="profile"                          && <ProfilePage user={user} setUser={setUser} addToast={addToast}/>}
            </div>
          </div>
        )
      }
      {toasts.map(t=><Toast key={t.id} msg={t.msg} type={t.type} onDone={()=>setToasts(ts=>ts.filter(x=>x.id!==t.id))}/>)}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
//  GLOBAL CSS
// ═══════════════════════════════════════════════════════════════
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  @keyframes slideUp { from { transform:translateY(20px); opacity:0; } to { transform:translateY(0); opacity:1; } }
  @keyframes spin     { to   { transform:rotate(360deg); } }
  input::placeholder  { color: #55557a; }
  input:focus, select:focus { border-color: #6c63ff !important; box-shadow: 0 0 0 3px #6c63ff18; }
  select { color-scheme: dark; }
  option { background: #0d0d1a; }
  ::-webkit-scrollbar       { width: 6px; }
  ::-webkit-scrollbar-track { background: #080810; }
  ::-webkit-scrollbar-thumb { background: #2a2a48; border-radius: 3px; }
  table th, table td { white-space: nowrap; }
`;
