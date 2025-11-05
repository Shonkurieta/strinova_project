import React, { useState } from "react";
import "./Profile.css";
import pfp from "../assets/pfp.png"; // default profile picture

const Profile = ({ user, setUser, handleLogout }) => {
  const [nickname, setNickname] = useState(user.nickname || "User123");
  const [birthdate, setBirthdate] = useState(user.birthdate || "");
  const [newPfp, setNewPfp] = useState(user.profilePicture || pfp);

  const handleNicknameChange = (e) => {
    setNickname(e.target.value);
  };

  const handleBirthdateChange = (e) => {
    setBirthdate(e.target.value);
  };

  const handlePfpChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPfp(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    setUser({
      ...user,
      nickname: nickname,
      birthdate: birthdate,
      profilePicture: newPfp, // Сохраняем новую аватарку, если она была изменена
    });
    localStorage.setItem("user", JSON.stringify({ ...user, nickname, birthdate, profilePicture: newPfp }));
    alert("Profile updated!");
  };

  return (
    <div className="profile-container">
      <h2>Edit Profile</h2>
      <div className="profile-info">
        <div className="profile-picture">
          <img
            src={newPfp}
            alt="Profile"
            className="profile-icon"
          />
          <input type="file" accept="image/*" onChange={handlePfpChange} />
        </div>
        <div className="profile-details">
          <label>
            Nickname:
            <input
              type="text"
              value={nickname}
              onChange={handleNicknameChange}
              className="profile-input"
            />
          </label>
          <label>
            Birthdate:
            <input
              type="date"
              value={birthdate}
              onChange={handleBirthdateChange}
              className="profile-input"
            />
          </label>
          <button onClick={handleSave} className="save-btn">Save</button>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
