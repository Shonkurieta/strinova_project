import { useState } from "react";
import "./Maps.css";

import snowveil from "../assets/snowveil.png";
import factory from "../assets/factory.png";
import zone from "../assets/zone.png";
import dojo from "../assets/dojo.png";
import pier from "../assets/pier.png";
import power from "../assets/power.png";
import district from "../assets/district.png";
import depot from "../assets/depot.png";
import cosmite from "../assets/cosmite.png";
import dauchy from "../assets/dauchy.png";
import spacelab from "../assets/spacelab.png";
import windy from "../assets/windy.png";
import port from "../assets/port.png";
import area88 from "../assets/area88.png";
import base404 from "../assets/base404.png";

const modes = {
  "DEMOLITION MODE": [
    { name: "BASE 404", image: base404 },
    { name: "AREA 88", image: area88 },
    { name: "PORT EULER", image: port },
    { name: "WINDY TOWN", image: windy },
    { name: "SPACE LAB", image: spacelab },
    { name: "DAUCHY DISTRICT", image: dauchy },
    { name: "COSMITE", image: cosmite },
  ],
  "TEAM ARENA": [
    { name: "NO.2 DEPOT", image: depot },
    { name: "DISTRICT ARCADIA", image: district },
    { name: "UNDERWATER POWER PLANT", image: power },
    { name: "PIER TOWN", image: pier },
    { name: "BLOSSOM ARCHERY DOJO", image: dojo },
  ],
  "ESCORT MODE": [
    { name: "DEPARTURE ZONE", image: zone },
    { name: "JAKSAA FACTORY", image: factory },
    { name: "SNOWVEIL DISTRICT", image: snowveil },
  ],
};

const Maps = () => {
  const [activeMode, setActiveMode] = useState("DEMOLITION MODE");
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const maps = modes[activeMode];

  const handleNextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % maps.length);
  };

  const handlePrevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + maps.length) % maps.length);
  };

  return (
    <div className="maps-container">
      <div className="mode-selector">
        {Object.keys(modes).map((mode) => (
          <button
            key={mode}
            className={mode === activeMode ? "active-mode" : ""}
            onClick={() => {
              setActiveMode(mode);
              setCurrentIndex(0);
            }}
          >
            {mode}
          </button>
        ))}
      </div>

      <div className="slider-container">
        <button 
          className="slider-arrow slider-arrow-left" 
          onClick={handlePrevSlide}
        >
          &#10094;
        </button>
        
        <div className="slider-image-container">
          <img 
            src={maps[currentIndex].image} 
            alt={maps[currentIndex].name} 
            className="slider-image"
          />
          <div className="slider-map-name">{maps[currentIndex].name}</div>
        </div>
        
        <button 
          className="slider-arrow slider-arrow-right" 
          onClick={handleNextSlide}
        >
          &#10095;
        </button>
      </div>

      <div className="thumbnail-container">
        {maps.map((map, index) => (
          <img
            key={map.name}
            src={map.image}
            alt={map.name}
            className={`thumbnail ${index === currentIndex ? "active-thumbnail" : ""}`}
            onClick={() => setCurrentIndex(index)}
          />
        ))}
      </div>
    </div>
  );
};

export default Maps;