import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  FaTachometerAlt,
  FaCalendarAlt,
  FaPlay,
  FaUser,
  FaChartBar,
  FaCog,
  FaSignOutAlt,
  FaPlus,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";
import { onAuthStateChanged } from "firebase/auth";
import { auth, database } from "../firebase";
import {
  ref,
  onValue,
  push,
  set,
  update,
  serverTimestamp,
} from "firebase/database";

const InterviewerPanel = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [me, setMe] = useState(null); // current interviewer (auth user)
  const [candidates, setCandidates] = useState([]); // [{id, fullName, email}]
  const [interviews, setInterviews] = useState([]); // mine only
  const [reports, setReports] = useState([]); // my submitted reports

  // ---- Create interview form ----
  const [candidateId, setCandidateId] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [duration, setDuration] = useState(60);

  // ---- Live Session (simple minimal editor placeholders) ----
  const [activeSession, setActiveSession] = useState(null); // interview object (status=Ongoing)
  const [liveCode, setLiveCode] = useState("// Start coding here...");
  const [liveInput, setLiveInput] = useState("");
  const [liveOutput, setLiveOutput] = useState("");

  // ---- Feedback form ----
  const [fbRating, setFbRating] = useState(3);
  const [fbNotes, setFbNotes] = useState("");

  // auth and data listeners
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setMe(user || null);
    });
    return () => unsub();
  }, []);

  // Load candidates + my interviews + my reports
  useEffect(() => {
    if (!me?.uid) return;

    // Candidates list
    const usersRef = ref(database, "users");
    onValue(usersRef, (snap) => {
      if (!snap.exists()) {
        setCandidates([]);
        return;
      }
      const data = snap.val();
      const arr = Object.keys(data)
        .map((id) => ({ id, ...data[id] }))
        .filter((u) => (u.role || "").toLowerCase() === "candidate");
      setCandidates(arr);
    });

    // My interviews (where interviewer === me.uid)
    const ivRef = ref(database, "interviews");
    onValue(ivRef, (snap) => {
      if (!snap.exists()) {
        setInterviews([]);
        return;
      }
      const data = snap.val();
      const arr = Object.keys(data)
        .map((id) => ({ id, ...data[id] }))
        .filter((iv) => iv.interviewer === me.uid)
        .sort((a, b) => (a.date || "").localeCompare(b.date || ""));
      setInterviews(arr);

      // auto-pick an ongoing session if any
      const current = arr.find(
        (iv) => (iv.status || "").toLowerCase() === "ongoing"
      );
      setActiveSession(current || null);
    });

    // My submitted reports
    const repRef = ref(database, "reports");
    onValue(repRef, (snap) => {
      if (!snap.exists()) {
        setReports([]);
        return;
      }
      const data = snap.val();
      const arr = Object.keys(data)
        .map((id) => ({ id, ...data[id] }))
        .filter((r) => r.interviewerId === me.uid)
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setReports(arr);
    });
  }, [me?.uid]);

  // helpers
  const getCandidateById = (id) => candidates.find((c) => c.id === id);
  const getCandidateName = (id) =>
    getCandidateById(id)?.fullName || getCandidateById(id)?.name || "-";
  const getCandidateEmail = (id) => getCandidateById(id)?.email || "-";

  const stats = useMemo(() => {
    const upcoming = interviews.filter(
      (i) => (i.status || "").toLowerCase() === "scheduled"
    ).length;
    const ongoing = interviews.filter(
      (i) => (i.status || "").toLowerCase() === "ongoing"
    ).length;
    const completed = interviews.filter(
      (i) => (i.status || "").toLowerCase() === "completed"
    ).length;
    return { upcoming, ongoing, completed };
  }, [interviews]);

  // actions
  const createInterview = async () => {
    if (!me?.uid) return alert("Not authenticated.");
    if (!dateTime || (!candidateId && !inviteEmail)) {
      return alert("Pick a candidate OR enter invite email, and choose date/time.");
    }

    // If inviting by email (not registered), store the email on the interview.
    const newRef = push(ref(database, "interviews"));
    await set(newRef, {
      id: newRef.key,
      interviewer: me.uid,
      candidate: candidateId || null,
      inviteEmail: candidateId ? null : inviteEmail,
      date: dateTime,
      duration: Number(duration) || 60,
      status: "Scheduled",
      createdAt: serverTimestamp(),
    });

    setCandidateId("");
    setInviteEmail("");
    setDateTime("");
    setDuration(60);
    alert("Interview scheduled!");
  };

  const startInterview = async (iv) => {
    await update(ref(database, `interviews/${iv.id}`), { status: "Ongoing" });
    setActiveSession({ ...iv, status: "Ongoing" });
    setActiveTab("live");
  };

  const cancelInterview = async (iv) => {
    await update(ref(database, `interviews/${iv.id}`), { status: "Cancelled" });
  };

  const completeInterview = async (iv) => {
    await update(ref(database, `interviews/${iv.id}`), { status: "Completed" });
    setActiveSession(null);
    setActiveTab("evaluation");
  };

  const runCode = () => {
    // Local-only placeholder "execute"
    const out = `> pseudo-run\nstdin:\n${liveInput}\n----\nstdout:\n${liveCode
      .split("\n")
      .slice(0, 3)
      .join("\n")} ...\n(exit 0)`;
    setLiveOutput(out);
  };

  const submitFeedback = async () => {
    if (!me?.uid) return;
    const target = interviews
      .slice()
      .reverse()
      .find((iv) => (iv.status || "").toLowerCase() === "completed");
    if (!target) return alert("No recently completed interview to attach report.");

    const repRef = push(ref(database, "reports"));
    await set(repRef, {
      id: repRef.key,
      interviewerId: me.uid,
      candidateId: target.candidate || null,
      candidateEmail: target.candidate ? null : target.inviteEmail,
      interviewId: target.id,
      rating: Number(fbRating),
      notes: fbNotes || "",
      createdAt: serverTimestamp(),
    });

    setFbRating(3);
    setFbNotes("");
    alert("Feedback submitted!");
  };

  // ---- Views ----

  const DashboardView = () => (
    <motion.div
      className="module-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="stats-row">
        <div className="stat-card">📅 Upcoming: {stats.upcoming}</div>
        <div className="stat-card">🟢 Ongoing: {stats.ongoing}</div>
        <div className="stat-card">✅ Completed: {stats.completed}</div>
      </div>

      <div className="table-section">
        <div className="section-head">
          <h3>Today’s Interviews</h3>
          <button className="btn" onClick={() => setActiveTab("interviews")}>
            <FaPlus /> Create New
          </button>
        </div>
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Email</th>
              <th>Date / Time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {interviews
              .filter((i) => (i.date || "").slice(0, 10) === new Date().toISOString().slice(0, 10))
              .map((iv) => (
                <tr key={iv.id}>
                  <td>{iv.candidate ? getCandidateName(iv.candidate) : "-"}</td>
                  <td>
                    {iv.candidate ? getCandidateEmail(iv.candidate) : iv.inviteEmail || "-"}
                  </td>
                  <td>{iv.date || "-"}</td>
                  <td className={`status ${(iv.status || "").toLowerCase()}`}>
                    {iv.status || "-"}
                  </td>
                  <td className="row-actions">
                    {(iv.status || "").toLowerCase() === "scheduled" && (
                      <button className="btn" onClick={() => startInterview(iv)}>
                        <FaPlay /> Start
                      </button>
                    )}
                    {(iv.status || "").toLowerCase() === "ongoing" && (
                      <button className="btn outline" onClick={() => setActiveTab("live")}>
                        Rejoin
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            {interviews.filter(
              (i) => (i.date || "").slice(0, 10) === new Date().toISOString().slice(0, 10)
            ).length === 0 && (
              <tr>
                <td colSpan="5" className="muted">
                  No interviews today.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );

  const InterviewsView = () => (
    <motion.div
      className="module-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="module-header">
        <h2>📅 Interview Management</h2>
      </div>

      {/* Create */}
      <div className="create-card">
        <h3>Schedule Interview</h3>
        <div className="create-grid">
          <div className="form-item">
            <label>Select Candidate (registered)</label>
            <select
              value={candidateId}
              onChange={(e) => setCandidateId(e.target.value)}
            >
              <option value="">— Choose Candidate —</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName || c.name || c.email} — {c.email}
                </option>
              ))}
            </select>
            <small className="muted">or invite by email (next field)</small>
          </div>

          <div className="form-item">
            <label>Invite by Email (if not registered)</label>
            <input
              type="email"
              placeholder="candidate@example.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </div>

          <div className="form-item">
            <label>Date & Time</label>
            <input
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
            />
          </div>

          <div className="form-item">
            <label>Duration (mins)</label>
            <input
              type="number"
              min="15"
              step="15"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>
        </div>

        <div className="actions">
          <button className="btn" onClick={createInterview}>
            <FaPlus /> Create Interview
          </button>
        </div>
      </div>

      {/* Lists */}
      <div className="table-section">
        <h3>My Interviews</h3>
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Email</th>
              <th>Date / Time</th>
              <th>Duration</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {interviews.map((iv) => (
              <tr key={iv.id}>
                <td>{iv.candidate ? getCandidateName(iv.candidate) : "-"}</td>
                <td>{iv.candidate ? getCandidateEmail(iv.candidate) : iv.inviteEmail || "-"}</td>
                <td>{iv.date || "-"}</td>
                <td>{iv.duration || 60} mins</td>
                <td className={`status ${(iv.status || "").toLowerCase()}`}>{iv.status || "-"}</td>
                <td className="row-actions">
                  {(iv.status || "").toLowerCase() === "scheduled" && (
                    <>
                      <button className="btn" onClick={() => startInterview(iv)}>
                        <FaPlay /> Start
                      </button>
                      <button
                        className="btn outline"
                        onClick={() => cancelInterview(iv)}
                      >
                        <FaTimesCircle /> Cancel
                      </button>
                    </>
                  )}
                  {(iv.status || "").toLowerCase() === "ongoing" && (
                    <>
                      <button className="btn" onClick={() => setActiveTab("live")}>
                        Rejoin
                      </button>
                      <button className="btn outline" onClick={() => completeInterview(iv)}>
                        <FaCheckCircle /> Complete
                      </button>
                    </>
                  )}
                  {(iv.status || "").toLowerCase() === "completed" && (
                    <button
                      className="btn outline"
                      onClick={() => setActiveTab("evaluation")}
                    >
                      Add Feedback
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {interviews.length === 0 && (
              <tr>
                <td colSpan="6" className="muted">
                  No interviews yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );

  const LiveSessionView = () => (
    <motion.div
      className="module-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="module-header">
        <h2>🟢 Live Coding Session</h2>
        <div className="filters">
          {activeSession ? (
            <>
              <span className="pill">Candidate: {activeSession.candidate ? getCandidateName(activeSession.candidate) : (activeSession.inviteEmail || "-")}</span>
              <span className="pill">Started</span>
              <button className="btn outline" onClick={() => completeInterview(activeSession)}>
                <FaCheckCircle /> Mark Complete
              </button>
            </>
          ) : (
            <span className="muted">No active session — start an interview from the list.</span>
          )}
        </div>
      </div>

      <div className="live-grid">
        <div className="editor-card">
          <h3>Shared Editor</h3>
          <textarea
            className="code-area"
            value={liveCode}
            onChange={(e) => setLiveCode(e.target.value)}
          />
          <div className="run-row">
            <textarea
              className="stdin-area"
              placeholder="stdin / input"
              value={liveInput}
              onChange={(e) => setLiveInput(e.target.value)}
            />
            <button className="btn" onClick={runCode}>
              Run
            </button>
          </div>
          <pre className="stdout-area">{liveOutput || "Program output will appear here..."}</pre>
        </div>

        <div className="side-card">
          <h3>Chat (placeholder)</h3>
          <div className="chat-box">
            <div className="bubble">Welcome to the session 👋</div>
            <div className="bubble me">Ready when you are.</div>
          </div>
          <input className="chat-input" placeholder="Type a message..." />
        </div>
      </div>
    </motion.div>
  );

  const EvaluationView = () => (
    <motion.div
      className="module-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="module-header">
        <h2>📝 Submit Evaluation</h2>
      </div>

      <div className="create-card">
        <div className="create-grid">
          <div className="form-item">
            <label>Rating (1–5)</label>
            <input
              type="number"
              min="1"
              max="5"
              value={fbRating}
              onChange={(e) => setFbRating(e.target.value)}
            />
          </div>
          <div className="form-item col-span-2">
            <label>Notes / Feedback</label>
            <textarea
              rows={6}
              value={fbNotes}
              onChange={(e) => setFbNotes(e.target.value)}
              placeholder="Strengths, areas to improve, final verdict..."
            />
          </div>
        </div>
        <div className="actions">
          <button className="btn" onClick={submitFeedback}>
            Submit Report
          </button>
        </div>
      </div>

      <div className="table-section">
        <h3>My Reports</h3>
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Interview</th>
              <th>Candidate</th>
              <th>Email</th>
              <th>Rating</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td>#{r.interviewId}</td>
                <td>{r.candidateId ? getCandidateName(r.candidateId) : "-"}</td>
                <td>{r.candidateId ? getCandidateEmail(r.candidateId) : r.candidateEmail || "-"}</td>
                <td>{r.rating}</td>
                <td>{r.createdAt ? new Date(r.createdAt).toLocaleString() : "-"}</td>
              </tr>
            ))}
            {reports.length === 0 && (
              <tr>
                <td colSpan="5" className="muted">
                  No reports yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );

  const ProfileView = () => (
    <motion.div
      className="module-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="module-header">
        <h2>👤 Profile & Availability</h2>
      </div>

      <div className="create-card">
        <div className="create-grid">
          <div className="form-item">
            <label>Name</label>
            <input type="text" value={me?.displayName || ""} readOnly />
          </div>
          <div className="form-item">
            <label>Email</label>
            <input type="email" value={me?.email || ""} readOnly />
          </div>
          <div className="form-item col-span-2">
            <label>Availability (notes)</label>
            <textarea rows={4} placeholder="e.g., Weekdays 2–6 PM IST" />
          </div>
        </div>
        <div className="actions">
          <button className="btn outline" onClick={() => auth.signOut()}>
            <FaSignOutAlt /> Sign Out
          </button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="ip-container">
      {/* Sidebar */}
      <motion.aside
        className="ip-sidebar"
        initial={{ x: -200, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="sidebar-title">Interviewer</h2>

        <button
          className={`sidebar-item ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => setActiveTab("dashboard")}
        >
          <FaTachometerAlt /> Dashboard
        </button>

        <button
          className={`sidebar-item ${activeTab === "interviews" ? "active" : ""}`}
          onClick={() => setActiveTab("interviews")}
        >
          <FaCalendarAlt /> Interviews
        </button>

        <button
          className={`sidebar-item ${activeTab === "live" ? "active" : ""}`}
          onClick={() => setActiveTab("live")}
        >
          <FaPlay /> Live Session
        </button>

        <button
          className={`sidebar-item ${activeTab === "evaluation" ? "active" : ""}`}
          onClick={() => setActiveTab("evaluation")}
        >
          <FaChartBar /> Evaluation
        </button>

        <button
          className={`sidebar-item ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => setActiveTab("profile")}
        >
          <FaUser /> Profile
        </button>

       
      </motion.aside>

      {/* Main */}
      <motion.main
        className="ip-main"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="main-title">
          Welcome{me?.email ? `, ${me.email}` : ""} 👋
        </h1>

        {activeTab === "dashboard" && <DashboardView />}
        {activeTab === "interviews" && <InterviewsView />}
        {activeTab === "live" && <LiveSessionView />}
        {activeTab === "evaluation" && <EvaluationView />}
        {activeTab === "profile" && <ProfileView />}
      </motion.main>

      {/* --- Internal CSS: Neon Dark Theme --- */}
      <style>{`
        .ip-container {
          display: flex;
          height: 100vh;
          background: #0d1117;
          color: #e6edf3;
          font-family: monospace;
        }

        .ip-sidebar {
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

        .ip-main {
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

        .module-view {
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
        .pill {
          background: rgba(0,255,170,0.12);
          border: 1px solid #00ffaa;
          padding: 4px 10px;
          border-radius: 999px;
        }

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

        .create-card, .table-section {
          background: #161b22;
          padding: 1.2rem;
          border-radius: 10px;
          border: 1px solid #30363d;
          box-shadow: 0 0 12px rgba(0,255,170,0.15);
        }
        .section-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: .8rem;
        }
        .create-card h3, .table-section h3 {
          color: #00ffaa;
          margin: 0 0 0.8rem 0;
        }
        .create-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(220px, 1fr));
          gap: 1rem;
        }
        .form-item {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }
        .form-item.col-span-2 {
          grid-column: span 2;
        }
        label {
          color: #8b949e;
          font-size: .9rem;
        }
        input, select, textarea {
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
          padding: 0.55rem 0.9rem;
          cursor: pointer;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: .5rem;
        }
        .btn:hover { filter: brightness(1.05); }
        .btn.outline {
          background: transparent;
          color: #00ffaa;
          border: 1px solid #00ffaa;
        }
        .actions { margin-top: .8rem; }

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
        .dashboard-table tr:hover { background: rgba(0,255,170,0.05); }
        .row-actions { display: flex; gap: .5rem; }
        .muted { color: #8b949e; text-align: center; }

        .status {
          font-weight: 700;
          padding: 4px 8px;
          border-radius: 6px;
          display: inline-block;
        }
        .status.scheduled { background: #3b82f6; color: #0d1117; }
        .status.ongoing { background: #facc15; color: #0d1117; }
        .status.completed { background: #22c55e; color: #0d1117; }
        .status.cancelled { background: #ef4444; color: #fff; }

        .live-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 1rem;
        }
        .editor-card, .side-card {
          background: #161b22;
          padding: 1rem;
          border-radius: 10px;
          border: 1px solid #30363d;
          box-shadow: 0 0 12px rgba(0,255,170,0.12);
        }
        .editor-card h3, .side-card h3 {
          color: #00ffaa;
          margin: 0 0 .6rem 0;
        }
        .code-area {
          width: 100%;
          height: 260px;
          background: #0b1220;
          color: #e6edf3;
          border: 1px solid #233047;
          border-radius: 8px;
          padding: .8rem;
          font-family: "Fira Code", monospace;
          resize: vertical;
        }
        .run-row {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: .6rem;
          margin-top: .6rem;
        }
        .stdin-area {
          height: 80px;
          background: #0b1220;
          color: #e6edf3;
          border: 1px solid #233047;
          border-radius: 8px;
          padding: .6rem;
          resize: vertical;
        }
        .stdout-area {
          margin-top: .6rem;
          background: #0b1220;
          color: #e6edf3;
          border: 1px solid #233047;
          border-radius: 8px;
          padding: .8rem;
          min-height: 120px;
          overflow: auto;
        }

        .chat-box {
          height: 260px;
          overflow: auto;
          background: #0b1220;
          border: 1px solid #233047;
          border-radius: 8px;
          padding: .8rem;
          margin-bottom: .6rem;
        }
        .bubble {
          background: rgba(0,255,170,0.12);
          border: 1px solid #00ffaa;
          padding: .45rem .7rem;
          border-radius: 10px;
          margin-bottom: .4rem;
          width: fit-content;
          max-width: 80%;
        }
        .bubble.me {
          margin-left: auto;
          background: rgba(88,166,255,0.12);
          border-color: #58a6ff;
        }
        .chat-input {
          width: 100%;
          background: #0b1220;
          color: #e6edf3;
          border: 1px solid #233047;
          border-radius: 8px;
          padding: .55rem .7rem;
          outline: none;
        }

        @media (max-width: 960px) {
          .ip-sidebar { width: 220px; }
          .live-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 720px) {
          .ip-sidebar { display: none; }
          .ip-main { padding: 1rem; }
          .create-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default InterviewerPanel;
