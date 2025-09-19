import React from "react";

const Loading = ({ message = "Please wait..." }) => (
  <div style={{
    display: "flex", flexDirection: "column",
    justifyContent: "center", alignItems: "center",
    height: "100vh", color: "#1e90ff", fontFamily: "Inter, sans-serif"
  }}>
    <div style={{
      border: "4px solid #2d2d2d",
      borderTop: "4px solid #1e90ff",
      borderRadius: "50%",
      width: "40px",
      height: "40px",
      animation: "spin 1s linear infinite",
      marginBottom: "15px"
    }} />
    <p>{message}</p>
    <style>
      {`@keyframes spin {0% {transform: rotate(0deg);}100% {transform: rotate(360deg);}}`}
    </style>
  </div>
);

export default Loading;
