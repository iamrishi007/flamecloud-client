import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/home.css";

const Home = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/register"); // redirect to register route
  };

  return (
    <div className="home-container">
      <div className="home-content">
        <h1>Welcome to My Finance App</h1>
        <p>Track your expenses, manage your budget, and take control of your finances.</p>
        <button className="get-started-btn" onClick={handleGetStarted}>
          Get Started
        </button>
      </div>
    </div>
  );
};

export default Home;
