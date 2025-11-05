import React, { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useNavigate,
} from "react-router-dom";
import "./App.css";
import "./login/AuthModal.css";
import "./pages/Home.css";
import logo from "./assets/strinova logo.png";
import pfp from "./assets/pfp.png";
import Home from "./pages/Home";
import About from "./pages/About";
import Agents from "./pages/Agents";
import Roles from "./pages/Roles";
import Maps from "./pages/Maps";
import Profile from "./profile/Profile";
import AuthModal from "./login/AuthModal";

function AppContent() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (token) {
      fetch("http://localhost:3001/api/profile", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (!res.ok) throw new Error("Ошибка при получении профиля");
          return res.json();
        })
        .then((profile) => {
          const parsedStoredUser = storedUser ? JSON.parse(storedUser) : {};
          const fullUser = { ...parsedStoredUser, ...profile };
          localStorage.setItem("user", JSON.stringify(fullUser));
          setUser(fullUser);
          setIsAuthenticated(true);
        })
        .catch((err) => {
          console.error("Ошибка при загрузке профиля:", err);
          if (storedUser) {
            setUser(JSON.parse(storedUser));
            setIsAuthenticated(true);
          }
        });
    } else if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const toggleModal = () => setIsModalOpen(!isModalOpen);
  const toggleRegistration = () => setIsRegistering(!isRegistering);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setIsAuthenticated(false);
    navigate("/");
  };

  const updateUserAvatar = (avatar) => {
    const updatedUser = { ...user, avatar };
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const updateUserData = (userData) => {
    if (!userData.avatar && userData.id) {
      const token = localStorage.getItem("token");

      fetch("http://localhost:3001/api/profile", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.avatar) {
            userData.avatar = data.avatar;
          }
          localStorage.setItem("user", JSON.stringify(userData));
          setUser(userData);
          setIsAuthenticated(true);
        })
        .catch((error) => {
          console.error("Ошибка при получении данных профиля:", error);
          localStorage.setItem("user", JSON.stringify(userData));
          setUser(userData);
          setIsAuthenticated(true);
        });
    } else {
      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);
      setIsAuthenticated(true);
    }
  };

  return (
    <div className="hero">
      <header>
        <div className="nav-container">
          <div className="logo">
            <Link to="/">
              <img src={logo} alt="Logo" className="logo-image" />
            </Link>
          </div>
          <nav>
            <Link to="/about">ОБ ИГРЕ</Link>
            <Link to="/roles">РОЛИ</Link>
            <Link to="/agents">АГЕНТЫ</Link>
            <Link to="/maps">КАРТЫ</Link>
          </nav>
          <div className="auth-buttons">
            {isAuthenticated ? (
              <Link to="/profile">
                <img
                  src={user?.avatar || pfp}
                  alt="Profile"
                  className="profile-icon"
                />
              </Link>
            ) : (
              <button className="login" onClick={toggleModal}>
                ВОЙТИ
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/roles" element={<Roles />} />
          <Route path="/agents" element={<Agents />} />
          <Route path="/maps" element={<Maps />} />
          <Route
            path="/profile"
            element={
              user ? (
                <Profile
                  user={user}
                  updateUserAvatar={updateUserAvatar}
                  handleLogout={handleLogout}
                />
              ) : (
                <Home />
              )
            }
          />
        </Routes>
      </main>

      {isModalOpen && (
        <AuthModal
          isRegistering={isRegistering}
          toggleRegistration={toggleRegistration}
          toggleModal={toggleModal}
          updateUserData={updateUserData}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
