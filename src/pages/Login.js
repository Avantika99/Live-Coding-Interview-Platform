import React, { useState } from "react";
import { motion } from "framer-motion";
import { database } from "../firebase"; 
import { ref, get, child } from "firebase/database";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = () => {
    if (!email || !password) {
      alert("Please fill all fields!");
      return;
    }

    const dbRef = ref(database);

    get(child(dbRef, "users"))
      .then((snapshot) => {
        if (snapshot.exists()) {
          let foundUser = null;

          snapshot.forEach((childSnapshot) => {
            const user = childSnapshot.val();
            if (user.email === email && user.password === password) {
              foundUser = user;
            }
          });

          if (foundUser) {
            alert("Login successful! Welcome " + foundUser.email);

            // ✅ Role-based redirect
            if (foundUser.role === "admin") {
              navigate("/adminpanel");
            } else if (foundUser.role === "interviewer") {
              navigate("/interviewerpanel");
            } else if (foundUser.role === "candidate") {
              navigate("/candidatepanel");
            } else {
              alert("Role not recognized!");
            }

            setEmail("");
            setPassword("");
          } else {
            alert("Incorrect email or password!");
          }
        } else {
          alert("No users found!");
        }
      })
      .catch((error) => {
        console.error(error);
        alert("Error logging in!");
      });
  };

  return (
    <div className="container">
      <motion.div
        className="card"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <h2 className="heading">Login to VirtuCode</h2>
        <motion.input
          type="email"
          placeholder="Email"
          className="input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          whileFocus={{ borderColor: "#00ffaa", boxShadow: "0 0 8px #00ffaa" }}
        />
        <motion.input
          type="password"
          placeholder="Password"
          className="input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          whileFocus={{ borderColor: "#00ffaa", boxShadow: "0 0 8px #00ffaa" }}
        />
        <motion.button
          className="button"
          onClick={handleLogin}
          whileHover={{
            scale: 1.05,
            backgroundColor: "#00ffcc",
            boxShadow: "0 0 15px #00ffaa",
          }}
          whileTap={{ scale: 0.95 }}
        >
          Login
        </motion.button>
        <p className="signup-text">
          Don’t have an account?{" "}
          <a href="/signup" className="signup-link">
            Sign up
          </a>
        </p>
      </motion.div>

      <style>{`
        .container {
          height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #0d1117;
          font-family: monospace;
        }
        .card {
          background: #161b22;
          padding: 2rem;
          border-radius: 10px;
          border: 1px solid #30363d;
          width: 350px;
          text-align: center;
          box-shadow: 0 0 20px rgba(0, 255, 170, 0.2);
        }
        .heading {
          color: #00ffaa;
          margin-bottom: 1.5rem;
          font-size: 1.8rem;
          letter-spacing: 1px;
        }
        .input {
          width: 100%;
          padding: 10px;
          margin: 10px 0;
          border-radius: 5px;
          border: 1px solid #30363d;
          background: #040404ff;
          color: #fff;
          outline: none;
        }
        .button {
          width: 100%;
          padding: 10px;
          margin-top: 1rem;
          border: none;
          border-radius: 5px;
          background: #00ffaa;
          color: #0d1117;
          font-weight: bold;
          cursor: pointer;
        }
        .signup-text {
          color: #8b949e;
          margin-top: 1rem;
        }
        .signup-link {
          color: #00ffaa;
        }
      `}</style>
    </div>
  );
}

export default Login;
