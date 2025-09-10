// HoverButton.js
import React from "react";

function HoverButton({ type, children, onClick }) {
  const styles = {
    login: {
      backgroundColor: "#4CAF50",
      color: "white",
      padding: "10px 20px",
      borderRadius: "8px",
      border: "none",
      cursor: "pointer",
      margin: "0 5px",
    },
    signup: {
      backgroundColor: "#008CBA",
      color: "white",
      padding: "10px 20px",
      borderRadius: "8px",
      border: "none",
      cursor: "pointer",
      margin: "0 5px",
    },
    primary: {
      backgroundColor: "#f0ad4e",
      color: "white",
      padding: "10px 20px",
      borderRadius: "8px",
      border: "none",
      cursor: "pointer",
      margin: "0 5px",
    },
    secondary: {
      backgroundColor: "#d9534f",
      color: "white",
      padding: "10px 20px",
      borderRadius: "8px",
      border: "none",
      cursor: "pointer",
      margin: "0 5px",
    },
  };

  return (
    <button style={styles[type]} onClick={onClick}>
      {children}
    </button>
  );
}

export default HoverButton;
