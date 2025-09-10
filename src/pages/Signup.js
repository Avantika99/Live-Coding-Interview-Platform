import React, { useState } from "react";
import { motion } from "framer-motion";
import { auth, database } from "../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set } from "firebase/database";


const styles = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#0d1117",
    fontFamily: "monospace",
  },
  card: {
    background: "#161b22",
    padding: "2rem",
    borderRadius: "10px",
    border: "1px solid #30363d",
    width: "380px",
    textAlign: "center",
    boxShadow: "0 0 20px rgba(0, 255, 170, 0.2)",
  },
  heading: {
    color: "#00ffaa",
    marginBottom: "1.5rem",
    fontSize: "1.8rem",
    letterSpacing: "1px",
  },
  input: {
    width: "100%",
    padding: "10px",
    margin: "10px 0",
    borderRadius: "5px",
    border: "1px solid #30363d",
    background: "#0d1117",
    color: "#fff",
    outline: "none",
  },
  button: {
    width: "100%",
    padding: "10px",
    marginTop: "1rem",
    border: "none",
    borderRadius: "5px",
    background: "#00ffaa",
    color: "#0d1117",
    fontWeight: "bold",
    cursor: "pointer",
  },
};

function Signup() {
  // State to store form inputs
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("");

  // Handle form submission
  const handleSignup = () => {
    if (!fullName || !email || !password || !confirmPassword || !role) {
      alert("Please fill all fields including role!");
      return;
    }
    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const user = userCredential.user;

        // ✅ Save extra data in Realtime Database
        const userRef = ref(database, "users/" + user.uid);
        return set(userRef, {
          fullName,
          email,
          role, // admin | interviewer | candidate
        });
      })
      .then(() => {
        alert("Signup successful!");
        setFullName("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setRole("");
      })
      .catch((error) => {
        console.error(error);
        alert("Error signing up: " + error.message);
      });
  };


  return (
    <div style={styles.container}>
      <motion.div
        style={styles.card}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <h2 style={styles.heading}>Create Your Account</h2>
        
        <motion.input
          type="text"
          placeholder="Full Name"
          style={styles.input}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          whileFocus={{ borderColor: "#00ffaa", boxShadow: "0 0 8px #00ffaa" }}
        />

        <motion.select
          style={styles.input}
          value={role}
          onChange={(e) => setRole(e.target.value)}
          whileFocus={{ borderColor: "#00ffaa", boxShadow: "0 0 8px #00ffaa" }}
        >
          <option value="" disabled>
            Select Role
          </option>
         
          <option value="candidate">Candidate</option>
          <option value="interviewer">Interviewer</option>
          
        </motion.select>

        <motion.input
          type="email"
          placeholder="Email"
          style={styles.input}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          whileFocus={{ borderColor: "#00ffaa", boxShadow: "0 0 8px #00ffaa" }}
        />

        <motion.input
          type="password"
          placeholder="Password"
          style={styles.input}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          whileFocus={{ borderColor: "#00ffaa", boxShadow: "0 0 8px #00ffaa" }}
        />

        <motion.input
          type="password"
          placeholder="Confirm Password"
          style={styles.input}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          whileFocus={{ borderColor: "#00ffaa", boxShadow: "0 0 8px #00ffaa" }}
        />

        <motion.button
          style={styles.button}
          onClick={handleSignup}
          whileHover={{
            scale: 1.05,
            backgroundColor: "#00ffcc",
            boxShadow: "0 0 15px #00ffaa",
          }}
          whileTap={{ scale: 0.95 }}
        >
          Sign Up
        </motion.button>

        <p style={{ color: "#8b949e", marginTop: "1rem" }}>
          Already have an account?{" "}
          <a href="/login" style={{ color: "#00ffaa" }}>
            Login
          </a>
        </p>
      </motion.div>
    </div>
  );
}

export default Signup;
