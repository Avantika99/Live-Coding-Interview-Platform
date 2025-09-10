import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  FaTachometerAlt,
  FaUsers,
  FaCalendarAlt,
  FaChartBar,
  FaShieldAlt,
  FaCog,
} from "react-icons/fa";
import { ref, onValue, set, update } from "firebase/database";
import { database } from "../firebase"; // adjust path if needed

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState("dashboard");

  // ---------- Realtime State ----------
  const [stats, setStats] = useState({
    totalUsers: 0,
    upcomingInterviews: 0,
    ongoingSessions: 0,
    serverLoad: "Normal",
    activeUsers: 0,
    completedInterviews: 0,
  });

  const [users, setUsers] = useState([]); // [{id,name,role,status,lastActive}]
  const [interviews, setInterviews] = useState([]); // [{id,candidate,interviewer,date,status}]
  const [securityLogs, setSecurityLogs] = useState([]); // [{id,type,message,timestamp}]
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);

  // ---------- Firebase Listeners ----------
  useEffect(() => {
    // Admin Stats
    const statsRef = ref(database, "adminStats");
    onValue(statsRef, (snap) => {
      if (snap.exists()) setStats((prev) => ({ ...prev, ...snap.val() }));
    });

    // Users
    const usersRef = ref(database, "users");
    onValue(usersRef, (snap) => {
      if (!snap.exists()) return setUsers([]);
      const data = snap.val();
      const arr = Object.keys(data).map((id) => ({ id, ...data[id] }));
      setUsers(arr);
    });

    // Interviews
    const ivRef = ref(database, "interviews");
    onValue(ivRef, (snap) => {
      if (!snap.exists()) return setInterviews([]);
      const data = snap.val();
      const arr = Object.keys(data).map((id) => ({ id, ...data[id] }));
      setInterviews(arr);
    });

    // Security
    const secRef = ref(database, "security");
    onValue(secRef, (snap) => {
      if (!snap.exists()) return;
      const v = snap.val();
      if (v.logs) {
        const arr = Object.keys(v.logs).map((id) => ({ id, ...v.logs[id] }));
        // newest first
        arr.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        setSecurityLogs(arr);
      }
      if (typeof v.twoFAEnabled === "boolean") setTwoFAEnabled(v.twoFAEnabled);
    });
  }, []);

  // ---------- Helpers ----------
  const getUserName = (uid) => {
    const u = users.find((user) => user.id === uid);
    return u ? u.fullName || u.name || "-" : "-";
  };

  // ---------- Derived ----------
  const roleCounts = useMemo(() => {
    const counts = { Admin: 0, Interviewer: 0, Candidate: 0 };
    users.forEach((u) => {
      if (counts[u.role]) counts[u.role] += 1;
      else counts[u.role] = 1;
    });
    return counts;
  }, [users]);

  // ---------- Mutations ----------
  const toggleUserStatus = async (u) => {
    const next =
      (u.status || "Inactive").toLowerCase() === "active" ? "Inactive" : "Active";
    await update(ref(database, `users/${u.id}`), { status: next });
  };

  const setUserRole = async (u, role) => {
    await update(ref(database, `users/${u.id}`), { role });
  };

  const cancelInterview = async (iv) => {
    await update(ref(database, `interviews/${iv.id}`), { status: "Cancelled" });
  };

  const toggleTwoFA = async () => {
    await set(ref(database, "security/twoFAEnabled"), !twoFAEnabled);
  };

  // ---------- Views ----------
  const DashboardView = () => (
    <motion.div className="dashboard-view" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      {/* Stats Row */}
      <div className="stats-row">
        <div className="stat-card">👥 Users: {stats.totalUsers || users.length}</div>
        <div className="stat-card">📅 Interviews: {stats.upcomingInterviews || interviews.filter(i => (i.status||"").toLowerCase()==="scheduled").length}</div>
        <div className="stat-card">🖥️ Ongoing: {stats.ongoingSessions}</div>
        <div className="stat-card">⚡ Server: {stats.serverLoad}</div>
      </div>

      {/* User Management Snapshot */}
      <div className="table-section">
        <h3>👥 User Management Overview</h3>
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Email ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Active</th>
            </tr>
          </thead>
          <tbody>
            {(users.slice(0, 5)).map((u) => (
              <tr key={u.id}>
                 <td>{u.email || "-"}</td> 
                <td>{u.fullName || u.name || "-"}</td>
                <td>{u.role || "-"}</td>
                <td className={`status ${((u.status||"").toLowerCase())}`}>{u.status || "-"}</td>
                <td>{u.lastActive || "-"}</td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan="5" className="muted">No users yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Upcoming Interviews Snapshot */}
      <div className="table-section">
        <h3>📅 Upcoming Interviews</h3>
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Email ID</th>
              <th>Candidate</th>
              <th>Interviewer</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {(interviews
              .filter(i => (i.status||"").toLowerCase()==="scheduled")
              .sort((a,b)=> (a.date||"") > (b.date||"") ? 1 : -1)
              .slice(0,5)
            ).map((iv) => (
              <tr key={iv.id}>
                <td>#{iv.id}</td>
                <td>{getUserName(iv.candidate)}</td>
                <td>{getUserName(iv.interviewer)}</td>
                <td>{iv.date || "-"}</td>
                <td className="status pending">{iv.status || "-"}</td>
              </tr>
            ))}
            {interviews.filter(i => (i.status||"").toLowerCase()==="scheduled").length === 0 && (
              <tr>
                <td colSpan="5" className="muted">No upcoming interviews.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );

  const UsersView = () => {
    const [filterRole, setFilterRole] = useState("All");
    const filtered = users.filter(u => (filterRole==="All" ? true : (u.role===filterRole)));

    return (
      <motion.div className="module-view" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="module-header">
          <h2>👥 User Management</h2>
          <div className="filters">
            <label>Filter Role:</label>
            <select value={filterRole} onChange={(e)=>setFilterRole(e.target.value)}>
              <option>All</option>
              <option>Admin</option>
              <option>Interviewer</option>
              <option>Candidate</option>
            </select>
          </div>
        </div>

        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Email ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u)=>(
              <tr key={u.id}>
               <td>{u.email || "-"}</td>
                <td>{u.fullName || u.name || "-"}</td>
                <td>
                  <select
                    className="role-select"
                    value={u.role || "Candidate"}
                    onChange={(e)=>setUserRole(u, e.target.value)}
                  >
                    <option>Admin</option>
                    <option>Interviewer</option>
                    <option>Candidate</option>
                  </select>
                </td>
                <td className={`status ${((u.status||"").toLowerCase())}`}>{u.status || "-"}</td>
                <td>{u.lastActive || "-"}</td>
                <td>
                  <button className="btn outline" onClick={()=>toggleUserStatus(u)}>
                    {((u.status||"").toLowerCase()==="active") ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length===0 && (
              <tr>
                <td colSpan="6" className="muted">No users match the filter.</td>
              </tr>
            )}
          </tbody>
        </table>
      </motion.div>
    );
  };
 
    const InterviewsView = () => {
    // helper to get user email by uid
    const getUserEmail = (uid) => {
      const u = users.find((user) => user.id === uid);
      return u ? u.email || "-" : "-";
    };

    return (
      <motion.div
        className="module-view"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="module-header">
          <h2>📅 Interview Management</h2>
        </div>
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Candidate Email</th>
              <th>Interviewer Email</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {interviews.map((iv) => (
              <tr key={iv.id}>
                <td>{getUserEmail(iv.candidate)}</td>
                <td>{getUserEmail(iv.interviewer)}</td>
                <td>{iv.date || "-"}</td>
                <td
                  className={`status ${(iv.status || "").toLowerCase()}`}
                >
                  {iv.status || "-"}
                </td>
                <td className="row-actions">
                  <button
                    className="btn outline"
                    onClick={() => cancelInterview(iv)}
                  >
                    Cancel
                  </button>
                </td>
              </tr>
            ))}
            {interviews.length === 0 && (
              <tr>
                <td colSpan="5" className="muted">
                  No interviews yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </motion.div>
    );
  };


  const ReportsView = () => (
    <motion.div className="module-view" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="module-header">
        <h2>📈 Reports & Analytics</h2>
      </div>

      <div className="stats-row">
        <div className="stat-card">Active Users: {stats.activeUsers || users.filter(u => (u.status||"").toLowerCase()==="active").length}</div>
        <div className="stat-card">Completed Interviews: {stats.completedInterviews || interviews.filter(i => (i.status||"").toLowerCase()==="completed").length}</div>
        <div className="stat-card">By Role — Admin: {roleCounts.Admin||0}</div>
        <div className="stat-card">Interviewer: {roleCounts.Interviewer||0} | Candidate: {roleCounts.Candidate||0}</div>
      </div>

      <div className="chart-grid">
        <div className="chart-card">
          <h3>User Growth (Placeholder)</h3>
          <div className="chart-placeholder">[Add Line Chart]</div>
        </div>
        <div className="chart-card">
          <h3>Interview Volume (Placeholder)</h3>
          <div className="chart-placeholder">[Add Bar Chart]</div>
        </div>
        <div className="chart-card">
          <h3>Role Distribution (Placeholder)</h3>
          <div className="chart-placeholder">[Add Pie Chart]</div>
        </div>
      </div>
    </motion.div>
  );

  const SecurityView = () => (
    <motion.div className="module-view" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="module-header">
        <h2>🛡️ Security & Access Control</h2>
        <div className="filters">
          <label>Two-Factor Auth:</label>
          <button className="btn" onClick={toggleTwoFA}>
            {twoFAEnabled ? "Disable 2FA" : "Enable 2FA"}
          </button>
        </div>
      </div>

      <h3 className="section-title">Audit / Security Logs</h3>
      <table className="dashboard-table">
        <thead>
          <tr>
            <th>Log ID</th>
            <th>Type</th>
            <th>Message</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {securityLogs.map((l)=>(
            <tr key={l.id}>
              <td>#{l.id}</td>
              <td>{l.type || "-"}</td>
              <td>{l.message || "-"}</td>
              <td>{l.timestamp ? new Date(l.timestamp).toLocaleString() : "-"}</td>
            </tr>
          ))}
          {securityLogs.length===0 && (
            <tr>
              <td colSpan="4" className="muted">No logs yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </motion.div>
  );
  

  return (
    <div className="admin-container">
      {/* Sidebar */}
      <motion.aside
        className="admin-sidebar"
        initial={{ x: -200, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="sidebar-title">Admin Panel</h2>

        <button
          className={`sidebar-item ${activeTab==="dashboard" ? "active":""}`}
          onClick={()=>setActiveTab("dashboard")}
        >
          <FaTachometerAlt /> Dashboard
        </button>

        <button
          className={`sidebar-item ${activeTab==="users" ? "active":""}`}
          onClick={()=>setActiveTab("users")}
        >
          <FaUsers /> User Management
        </button>

        <button
          className={`sidebar-item ${activeTab==="interviews" ? "active":""}`}
          onClick={()=>setActiveTab("interviews")}
        >
          <FaCalendarAlt /> Interview Management
        </button>

        <button
          className={`sidebar-item ${activeTab==="reports" ? "active":""}`}
          onClick={()=>setActiveTab("reports")}
        >
          <FaChartBar /> Reports & Analytics
        </button>

        <button
          className={`sidebar-item ${activeTab==="security" ? "active":""}`}
          onClick={()=>setActiveTab("security")}
        >
          <FaShieldAlt /> Security & Access
        </button>

        <div className="sidebar-footer">
          <FaCog /> Settings
        </div>
      </motion.aside>

      {/* Main */}
      <motion.main
        className="admin-main"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="main-title">Welcome, Admin 👩‍💻</h1>

        {activeTab === "dashboard" && <DashboardView />}
        {activeTab === "users" && <UsersView />}
        {activeTab === "interviews" && <InterviewsView />}
        {activeTab === "reports" && <ReportsView />}
        {activeTab === "security" && <SecurityView />}
      </motion.main>
      

       {/* Internal CSS — neon dark theme */}
      <style>{`
        /* Base */
        .admin-container {
          display: flex;
          height: 100vh;
          background: #0d1117;
          color: #e6edf3;
          font-family: monospace;
        }

        /* Sidebar */
        .admin-sidebar {
          width: 260px;
          background: #161b22;
          padding: 1.5rem 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          border-right: 1px solid #30363d;
          box-shadow: 2px 0 15px rgba(0, 255, 170, 0.12);
        }
        .sidebar-title {
          font-size: 1.6rem;
          font-weight: bold;
          color: #00ffaa;
          text-align: center;
          letter-spacing: 1px;
          margin-bottom: 1rem;
        }
        .sidebar-item {
          background: transparent;
          border: 1px solid #30363d;
          color: #e6edf3;
          padding: 0.75rem 0.9rem;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          transition: background 0.25s, color 0.25s, transform 0.1s;
          text-align: left;
        }
        .sidebar-item:hover {
          background: #00ffaa;
          color: #0d1117;
          transform: translateY(-1px);
        }
        .sidebar-item.active {
          background: #00ffaa;
          color: #0d1117;
          font-weight: 700;
          box-shadow: 0 0 12px rgba(0,255,170,0.25);
        }
        .sidebar-footer {
          margin-top: auto;
          color: #8b949e;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0.5rem 0.8rem;
          border-top: 1px solid #30363d;
          padding-top: 1rem;
        }

        /* Main area */
        .admin-main {
          flex: 1;
          padding: 2rem;
          overflow-y: auto;
        }
        .main-title {
          font-size: 2rem;
          margin-bottom: 1.5rem;
          color: #00ffaa;
          text-shadow: 0 0 8px rgba(0, 255, 170, 0.5);
          letter-spacing: 1px;
        }

        /* Reusable */
        .module-view, .dashboard-view {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .module-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #161b22;
          border: 1px solid #30363d;
          padding: 1rem;
          border-radius: 10px;
          box-shadow: 0 0 12px rgba(0,255,170,0.12);
        }
        .module-header h2 {
          color: #00ffaa;
          margin: 0;
        }
        .filters {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }
        select, .role-select {
          background: #0d1117;
          color: #e6edf3;
          border: 1px solid #30363d;
          border-radius: 6px;
          padding: 0.45rem 0.6rem;
          outline: none;
        }
        .btn {
          background: #00ffaa;
          color: #0d1117;
          border: none;
          border-radius: 6px;
          padding: 0.5rem 0.9rem;
          cursor: pointer;
          font-weight: 700;
        }
        .btn:hover {
          filter: brightness(1.05);
        }
        .btn.outline {
          background: transparent;
          color: #00ffaa;
          border: 1px solid #00ffaa;
        }
        .row-actions {
          display: flex;
          gap: 0.5rem;
        }

        /* Stats Row */
        .stats-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1rem;
        }
        .stat-card {
          background: #161b22;
          padding: 1rem;
          border-radius: 10px;
          border: 1px solid #30363d;
          box-shadow: 0 0 12px rgba(0, 255, 170, 0.15);
          color: #00ffaa;
          font-weight: 700;
          text-align: center;
        }

        /* Tables */
        .table-section {
          background: #161b22;
          padding: 1.2rem;
          border-radius: 10px;
          border: 1px solid #30363d;
          box-shadow: 0 0 12px rgba(0,255,170,0.15);
        }
        .table-section h3, .section-title {
          color: #00ffaa;
          margin: 0 0 0.8rem 0;
          letter-spacing: 0.5px;
        }
        .dashboard-table {
          width: 100%;
          border-collapse: collapse;
          overflow: hidden;
          border-radius: 8px;
        }
        .dashboard-table th, .dashboard-table td {
          padding: 0.8rem 0.9rem;
          border-bottom: 1px solid #30363d;
          text-align: left;
        }
        .dashboard-table th {
          color: #00ffaa;
          font-weight: 700;
          letter-spacing: 0.5px;
        }
        .dashboard-table tr:hover {
          background: rgba(0,255,170,0.05);
        }
        .muted {
          color: #8b949e;
          text-align: center;
        }

        /* Status Pills */
        .status {
          font-weight: 700;
          padding: 4px 8px;
          border-radius: 6px;
          display: inline-block;
        }
        .status.active { background: #00ffaa; color: #0d1117; }
        .status.pending { background: #facc15; color: #0d1117; }
        .status.inactive { background: #ef4444; color: #fff; }
        .status.completed { background: #22c55e; color: #0d1117; }
        .status.cancelled { background: #ef4444; color: #fff; }
        .status.scheduled { background: #3b82f6; color: #0d1117; }

        /* Charts Placeholder */
        .chart-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1rem;
        }
        .chart-card {
          background: #161b22;
          padding: 1rem;
          border-radius: 10px;
          border: 1px solid #30363d;
          box-shadow: 0 0 12px rgba(0,255,170,0.12);
        }
        .chart-card h3 {
          color: #00ffaa;
          margin-top: 0;
          margin-bottom: 0.6rem;
        }
        .chart-placeholder {
          height: 200px;
          border: 1.5px dashed #00ffaa;
          border-radius: 8px;
          display: grid;
          place-items: center;
          color: #8b949e;
          font-style: italic;
        }

        @media (max-width: 960px) {
          .admin-sidebar { width: 220px; }
        }
        @media (max-width: 720px) {
          .admin-sidebar { display: none; }
          .admin-main { padding: 1rem; }
        }
      `}</style>
    </div>
  );
};

export default AdminPanel;
