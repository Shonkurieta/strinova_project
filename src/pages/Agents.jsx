import React, { useState } from "react";
import "./Agents.css";

import flavia from "../assets/flavia.png";
import kokona from "../assets/kokona.png";
import michele from "../assets/michele.png";
import nobunaga from "../assets/nobunaga.png";
import yvette from "../assets/yvette.png";
import yugiri from "../assets/yugiri.png";
import leona from "../assets/leona.png";
import eika from "../assets/eika.png";
import kanami from "../assets/kanami.png";
import fragrans from "../assets/fragrans.png";
import lawine from "../assets/lawine.png";
import meredith from "../assets/meredith.png";
import ming from "../assets/ming.png";
import reiichi from "../assets/reiichi.png";
import audrey from "../assets/audrey.png";
import baiMo from "../assets/baiMo.png";
import celestia from "../assets/celestia.png";
import fuchsia from "../assets/fuchsia.png";
import maddelena from "../assets/maddelena.png";
import galatea from "../assets/galatea.png";

const roles = {
  ALL: [
    { name: "FLAVIA", image: flavia },
    { name: "KOKONA", image: kokona },
    { name: "MICHELE", image: michele },
    { name: "NOBUNAGA", image: nobunaga },
    { name: "YVETTE", image: yvette },
    { name: "YUGIRI", image: yugiri },
    { name: "LEONA", image: leona },
    { name: "EIKA", image: eika },
    { name: "KANAMI", image: kanami },
    { name: "FRAGRANS", image: fragrans },
    { name: "LAWINE", image: lawine },
    { name: "MEREDITH", image: meredith },
    { name: "MING", image: ming },
    { name: "REIICHI", image: reiichi },
    { name: "AUDREY", image: audrey },
    { name: "BAI MO", image: baiMo },
    { name: "CELESTIA", image: celestia },
    { name: "FUCHSIA", image: fuchsia },
    { name: "MADDELENA", image: maddelena },
    { name: "GALATEA", image: galatea },
  ],
  SENTINEL: [
    { name: "MICHELE", image: michele },
    { name: "NOBUNAGA", image: nobunaga },
    { name: "LEONA", image: leona },
    { name: "AUDREY", image: audrey },
  ],
  DUELIST: [
    { name: "FLAVIA", image: flavia },
    { name: "EIKA", image: eika },
    { name: "MING", image: ming },
    { name: "BAI MO", image: baiMo },
    { name: "FUCHSIA", image: fuchsia },
  ],
  CONTROLLER: [
    { name: "YVETTE", image: yvette },
    { name: "YUGIRI", image: yugiri },
    { name: "MEREDITH", image: meredith },
    { name: "REIICHI", image: reiichi },
    { name: "MADDELENA", image: maddelena },
  ],
  SUPPORT: [
    { name: "KOKONA", image: kokona },
    { name: "FRAGRANS", image: fragrans },
    { name: "CELESTIA", image: celestia },
  ],
  VANGUARD: [
    { name: "KANAMI", image: kanami },
    { name: "LAWINE", image: lawine },
    { name: "GALATEA", image: galatea },
  ],
};

export default function Agents() {
  const [selectedRole, setSelectedRole] = useState("ALL");

  const handleRoleChange = (role) => {
    setSelectedRole(role);
  };

  return (
    <div className="agents-container">
      <div className="role-buttons">
        {Object.keys(roles).map((role) => (
          <button
            key={role}
            onClick={() => handleRoleChange(role)}
            className={selectedRole === role ? "active" : ""}
          >
            {role}
          </button>
        ))}
      </div>
      <div className="agents-list">
        {roles[selectedRole].map((agent, index) => (
          <div key={index} className="agent-card">
            <img src={agent.image} alt={agent.name} className="agent-image" />
            <div className="agent-footer">
              <div className="agent-name">{agent.name}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}