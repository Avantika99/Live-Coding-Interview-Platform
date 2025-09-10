import React, { useState } from "react";

function HoverLink({ href, children }) {
  const [isHovered, setIsHovered] = useState(false);

  const linkStyle = {
    color: isHovered ? "#58a6ff" : "#c9d1d9",
    textDecoration: "none",
    transition: "0.3s",
  };

  return (
    <a
      href={href}
      style={linkStyle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
    </a>
  );
}

export default HoverLink;
