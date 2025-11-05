import React, { useState, useEffect } from "react";
import "./Profile.css";
import { fetchProfileData, updateProfile } from "./profileAPI";

export default function Profile({ user, updateUserAvatar, handleLogout }) {
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState("");
  const [birthday, setBirthday] = useState("");
  const [description, setDescription] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [nicknameError, setNicknameError] = useState("");
  const [birthdayError, setBirthdayError] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Получаем текущую дату
  const today = new Date();
  
  // Вычисляем минимальную допустимую дату (100 лет назад от текущей даты)
  const minDate = new Date();
  minDate.setFullYear(today.getFullYear() - 100);
  
  // Форматируем даты для использования в input type="date"
  const maxDateFormatted = today.toISOString().split('T')[0];
  const minDateFormatted = minDate.toISOString().split('T')[0];

  // Maximum avatar size (in bytes) - 1MB
  const MAX_AVATAR_SIZE = 1024 * 1024;

  // Fetch profile data on component mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchProfileData(token)
        .then(data => {
          console.log("Profile data loaded:", data);
          setNickname(data.nickname || "");
          setAvatar(data.avatar || "");
          setBirthday(data.birthday || "");
          setDescription(data.description || "");
          setIsLoading(false);
        })
        .catch(error => {
          console.error("Error fetching profile:", error);
          setMessage("Ошибка при загрузке профиля. Попробуйте позже.");
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const checkNicknameAvailability = async (newNickname) => {
    // Skip check if nickname hasn't changed
    if (newNickname === nickname) {
      setNicknameError("");
      return;
    }
    
    // Skip check if nickname is empty
    if (!newNickname.trim()) {
      setNicknameError("Никнейм не может быть пустым");
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch("http://localhost:3001/api/check-nickname", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ nickname: newNickname }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.available) {
        setNicknameError("Этот никнейм уже занят. Придумайте другой.");
      } else {
        setNicknameError("");
      }
    } catch (error) {
      console.error("Error checking nickname:", error);
      setNicknameError("Ошибка при проверке никнейма");
    }
  };

  const handleNicknameChange = (e) => {
    const newNickname = e.target.value;
    setNickname(newNickname);
    checkNicknameAvailability(newNickname);
  };

  const handleBirthdayChange = (e) => {
    const newBirthday = e.target.value;
    setBirthday(newBirthday);
    
    // Валидация даты
    const selectedDate = new Date(newBirthday);
    
    if (selectedDate > today) {
      setBirthdayError("Дата рождения не может быть в будущем");
    } else if (selectedDate < minDate) {
      setBirthdayError("Возраст не может превышать 100 лет");
    } else {
      setBirthdayError("");
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Reset previous error
      setAvatarError("");
      
      // Check file size
      if (file.size > MAX_AVATAR_SIZE) {
        setAvatarError("Размер аватара не должен превышать 1 МБ");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        // Compress image if needed - or handle in a more sophisticated way
        setAvatar(reader.result);
      };
      reader.onerror = () => {
        setAvatarError("Ошибка при чтении файла");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async () => {
    // Проверяем отсутствие ошибок перед сохранением
    if (nicknameError || birthdayError || avatarError) {
      return;
    }
    
    // Ensure nickname is not empty
    if (!nickname.trim()) {
      setNicknameError("Никнейм не может быть пустым");
      return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      setMessage("Ошибка авторизации. Пожалуйста, войдите снова.");
      return;
    }

    try {
      setIsLoading(true);
      const updatedProfileData = {
        nickname,
        avatar,
        birthday: birthday || null,
        description: description || ""
      };

      console.log("Sending profile update:", {
        ...updatedProfileData,
        avatar: avatar ? "Avatar data included (not logged)" : null
      });

      const result = await updateProfile(updatedProfileData, token);
      console.log("Profile update result:", result);
      
      // Update avatar in parent component if needed
      updateUserAvatar(avatar);
      
      setMessage("Обновление профиля прошло успешно!");
      setTimeout(() => setMessage(""), 5000);
      setIsEditing(false);
    } catch (error) {
      console.error("Update profile error:", error);
      setMessage("Ошибка при обновлении профиля. Попробуйте позже.");
    } finally {
      setIsLoading(false);
    }
  };

  const avatarPreview = avatar ? (
    <img
      src={avatar}
      alt="Avatar preview"
      className="avatar-preview"
    />
  ) : null;

  const formatBirthday = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  if (isLoading) {
    return <div className="profile-loading">Загрузка профиля...</div>;
  }

  return (
    <div className="profile">
      <h2>Ваш профиль</h2>

      {/* Сообщение об успешном обновлении профиля */}
      {message && <div className={message.includes("Ошибка") ? "error-message" : "success-message"}>{message}</div>}

      {!isEditing && (
        <div className="profile-info">
          <div>
            <label>Никнейм:</label>
            <span>{nickname || "Не задан"}</span>
          </div>
          <div>
            <label>Аватарка:</label>
            <img
              src={avatar || "default-avatar.png"}
              alt="Avatar"
              onClick={() => setIsEditing(true)}
              className="profile-avatar"
            />
          </div>
          <div>
            <label>Дата рождения:</label>
            <span>{birthday ? formatBirthday(birthday) : "Не указана"}</span>
          </div>
          <div>
            <label>Описание:</label>
            <span>{description || "Описание отсутствует"}</span>
          </div>
          
          <button onClick={() => setIsEditing(true)}>Редактировать профиль</button>
        </div>
      )}

      {isEditing && (
        <div className="edit-profile">
          <div>
            <label>Никнейм:</label>
            <input
              type="text"
              value={nickname}
              onChange={handleNicknameChange}
              required
            />
            {nicknameError && <div className="error-message">{nicknameError}</div>}
          </div>

          <div>
            <label>Аватарка:</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="file-input"
            />
            {avatarError && <div className="error-message">{avatarError}</div>}
            {avatarPreview}
          </div>

          <div>
            <label>Дата рождения:</label>
            <input
              type="date"
              value={birthday || ""}
              onChange={handleBirthdayChange}
              max={maxDateFormatted}
              min={minDateFormatted}
            />
            {birthdayError && <div className="error-message">{birthdayError}</div>}
          </div>

          <div>
            <label>Описание:</label>
            <textarea
              value={description || ""}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Расскажите что-нибудь о себе..."
            />
          </div>

          <div className="button-group">
            <button 
              onClick={handleUpdateProfile} 
              disabled={nicknameError || birthdayError || avatarError}
              className="save-button"
            >
              Сохранить
            </button>
            <button onClick={() => setIsEditing(false)} className="cancel-button">Отмена</button>
          </div>
        </div>
      )}

      <button onClick={handleLogout} className="logout-button">Выйти из аккаунта</button>
    </div>
  );
}