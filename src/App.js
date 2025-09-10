import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminPanel from "./pages/AdminPanel";
import InterviewPanel from "./pages/InterviewPanel";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />        {/* Homepage */}
        <Route path="/login" element={<Login />} />  {/* Login */}
        <Route path="/signup" element={<Signup />} />{/* Signup */}
        <Route path="/adminpanel" element={<AdminPanel />} />
        <Route path="/interviewerpanel" element={<InterviewPanel />} />
        {/* <Route path="/candidatepanel" element={<CandidatePanel />} /> */}

      </Routes>
    </Router>
  );
}

export default App;
