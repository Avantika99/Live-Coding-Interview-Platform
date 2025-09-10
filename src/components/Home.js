import React from "react";
import { motion } from "framer-motion";
import HoverLink from "../HoverLink";
import HoverButton from "../HoverButton";
import FeatureCard from "../FeatureCard";// from earlier
import bgimg from "../images/bg-img.jpg";
import { useNavigate } from "react-router-dom"; 


function Home() {
    const navigate = useNavigate();
  const styles = {

  
    app: {
      fontFamily: "Fira Code, monospace",
      backgroundColor: "#0d1117",
      color: "#c9d1d9",
      margin: 0,
      textAlign: "center",
    },

  navbar: {
  position: "sticky",  // sticks only when scrolling
  top: 0,
  left: 0,
 
  display: "flex",
  justifyContent: "space-between",
  flexWrap: "wrap", 
  gap: "1rem",
  padding: "1rem 2rem",
  background: "rgba(22, 27, 34, 0.6)",
  backdropFilter: "blur(8px)",
  borderBottom: "1px solid rgba(48, 54, 61, 0.5)",
  zIndex: 10,
},

    logo: {
      fontSize: "1.5rem",
      fontWeight: "bold",
      color: "#58a6ff",
    },
 

  navLinks: {
  display: "flex",
  gap: "1.5rem",
  listStyle: "none",
  color: "#fff", // brighter for visibility
  cursor: "pointer",
  transition: "0.3s",
},

 hero: {
  height: "100vh", // 👈 full screen height
  width: "100%",   // full width
  backgroundImage: `url(${bgimg})`,
  backgroundSize: "cover",      // cover entire area
  backgroundPosition: "center", // keep image centered
  backgroundRepeat: "no-repeat",
  position: "relative",
  color: "#fff",
  textAlign: "center",
  display: "flex",              // 👇 centers content
  alignItems: "center",
  justifyContent: "center",
  flexDirection: "column",
},

    heroOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      background: "rgba(13, 17, 23, 0.8)", // dark overlay for readability
    },
    heroContent: {
      position: "relative",
      zIndex: 1,
      maxWidth: "700px",
      margin: "0 auto",
    },
    heroTitle: {
      fontSize: "3rem",
      color: "#58a6ff",
    },
    heroText: {
      margin: "1rem auto",
      fontSize: "1.2rem",
      color: "#c9d1d9",
    },

    features: {
      padding: "3rem 2rem",
    },
    featureGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "1rem",
      marginTop: "2rem",
    },

     section: {
      padding: "3rem 2rem",
    },
    sectionTitle: {
      fontSize: "2rem",
      color: "#58a6ff",
      marginBottom: "1rem",
    },
    sectionText: {
      maxWidth: "700px",
      margin: "0 auto",
      fontSize: "1.1rem",
      lineHeight: "1.8",
      color: "#c9d1d9",
    },

    how: {
      padding: "3rem 2rem",
    },
    howList: {
      maxWidth: "600px",
      margin: "1rem auto",
      textAlign: "left",
      lineHeight: "1.8",
    },
    howHighlight: {
      color: "#58a6ff",
      fontWeight: "bold",
    },
    footer: {
      padding: "1rem",
      background: "#161b22",
      borderTop: "1px solid #30363d",
      fontSize: "0.9rem",
      color: "#8b949e",
    },
  };

  return (
    <div style={styles.app}>
      {/* Navbar */}
      <header style={styles.navbar}>
        <div style={styles.logo}>VirtuCode</div>
        <nav style={styles.navLinks}>
          <HoverLink href="#features">Features</HoverLink>
          <HoverLink href="#companies">For Companies</HoverLink>
          <HoverLink href="#candidates">For Candidates</HoverLink>
          <HoverLink href="#contact">Contact</HoverLink>
        </nav>
        <div>
  <HoverButton type="login" onClick={() => navigate("/Login")}>Login</HoverButton>
  <HoverButton type="signup" onClick={() => navigate("/Signup")}>Sign Up</HoverButton>
</div>

      </header>

           {/* Hero */}
      <section style={styles.hero}>
        <div style={styles.heroOverlay}></div>
        <div style={styles.heroContent}>
          <motion.h1
            style={styles.heroTitle}
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            Conduct Smarter Coding Interviews in Real-Time
          </motion.h1>
          <p style={styles.heroText}>
            A collaborative coding environment with live video, whiteboard,
            and evaluation tools for interviewers and candidates.
          </p>
          <div style={styles.heroBtns}>
  <HoverButton type="primary" onClick={() => navigate("/Login")}>Start Interview</HoverButton>
  <HoverButton type="secondary" onClick={() => navigate("/Signup")}>Join Interview</HoverButton>
</div>

        </div>
      </section>

      {/* Features */}
      <section id="features" style={styles.features}>
        <h2>Key Features</h2>
        <div style={styles.featureGrid}>
          <FeatureCard>👨‍💻 Live Coding Editor</FeatureCard>
          <FeatureCard>📹 Built-in Video & Audio Chat</FeatureCard>
          <FeatureCard>⚡ Realtime Code Execution</FeatureCard>
          <FeatureCard>🤝 Interviewer & Candidate Collaboration</FeatureCard>
          <FeatureCard>📝 Question Bank / Custom Questions</FeatureCard>
          <FeatureCard>📑 Automated Feedback & Reports</FeatureCard>
        </div>
      </section>

      {/* For Companies */}
      <section id="companies" style={styles.section}>
        <h2 style={styles.sectionTitle}>For Companies</h2>
        <p style={styles.sectionText}>
          VirtuCode helps companies streamline their technical hiring process
          with **live collaborative coding interviews**, **automated reports**,
          and **secure candidate sessions**.  
          Recruiters can save time, reduce bias, and make smarter hiring
          decisions with data-driven evaluations.
        </p>
      </section>

      {/* For Candidates */}
      <section id="candidates" style={styles.section}>
        <h2 style={styles.sectionTitle}>For Candidates</h2>
        <p style={styles.sectionText}>
          Candidates can experience **real-world coding challenges** in a
          friendly environment.  
          With **built-in video chat, whiteboard, and real-time code execution**,
          they can focus on problem-solving rather than worrying about setup.
          Our platform ensures fairness and transparency in every interview.
        </p>
      </section>

      {/* How It Works */}
      <section style={styles.how}>
        <h2>How It Works</h2>
        <ol style={styles.howList}>
          <li><span style={styles.howHighlight}>Create Interview</span> – Recruiter schedules & invites candidate</li>
          <li><span style={styles.howHighlight}>Join Session</span> – Candidate joins via secure link</li>
          <li><span style={styles.howHighlight}>Code Together</span> – Solve problems in shared coding editor</li>
          <li><span style={styles.howHighlight}>Evaluate & Decide</span> – Interviewer reviews performance & feedback</li>
        </ol>
      </section>

       {/* Contact */}
      <section id="contact" style={styles.section}>
        <h2 style={styles.sectionTitle}>Contact Us</h2>
        <p style={styles.sectionText}>
          Have questions or want a demo?  
          Reach out to our team at{" "}
          <span style={{ color: "#58a6ff" }}>support@virtucode.com</span>  
          &nbsp;or call us at <span style={{ color: "#58a6ff" }}>+91 8308797817</span>.
        </p>
      </section>


      {/* Footer */}
      <footer style={styles.footer} id="contact">
        <p>© 2025 VirtuCode | All rights reserved</p>
      </footer>
    </div>
      
  );
}

export default Home;
