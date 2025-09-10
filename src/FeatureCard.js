import React, { useState } from "react";

function FeatureCard({ children }) {
  const [isHovered, setIsHovered] = useState(false);

  const cardStyle = {
    background: isHovered ? "#53535eff" : "#0a0a0aff", // background changes
    padding: "1.5rem",
    border: "1px solid #30363d",
    borderRadius: "8px",
    transition: "0.3s",
    color: isHovered ? "#0a21b5ff" : "#717677ff", // text color changes
    cursor: "pointer",
  };

  return (
    <div
      style={cardStyle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
    </div>
  );
}

export default FeatureCard;
