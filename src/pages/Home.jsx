import React from "react";
import videoBg from "../assets/strinova back.mp4";
import logoImg from "../assets/strinova.png"; 

export default function Home() {
  return (
    <div className="video-container">
      <video autoPlay loop muted playsInline className="background-video">
        <source src={videoBg} type="video/mp4" />
        Ваш браузер не поддерживает видео.
      </video>
      <div className="overlay"></div>
      <div className="scanlines"></div>
      
      <div className="content">
        <div className="logo-title">
          <img src={logoImg} alt="STRINOVA" className="main-logo" />
          <p className="subtitle">NEXT-GEN ANIME SHOOTER</p>
        </div>
        
        <a 
          href="https://www.strinova.com/en-US/download" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="download-button"
        >
          DOWNLOAD NOW
        </a>
      </div>
    </div>
  );
}