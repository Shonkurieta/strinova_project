import React, { useState } from "react";
import "./AuthModal.css";

export default function AuthModal({
  isRegistering,
  toggleRegistration,
  toggleModal,
  updateUserData
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  // Валидация пароля
  const isStrongPassword = (pass) => {
    return (
      /[A-Z]/.test(pass) &&               // хотя бы одна заглавная
      /[a-z]/.test(pass) &&               // хотя бы одна строчная
      /[0-9]/.test(pass) &&               // хотя бы одна цифра
      /[^A-Za-z0-9]/.test(pass) &&        // хотя бы один спецсимвол
      pass.length >= 8                    // минимум 8 символов
    );
  };

  // Обработчик входа
  const handleLogin = async () => {
    setError("");
    if (!email || !password) {
      return setError("Введите email и пароль");
    }

    try {
      const response = await fetch("http://localhost:3001/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      console.log("Статус ответа:", response.status);
      
      const data = await response.json();
      console.log("Ответ от сервера:", data);

      if (response.status === 404) {
        setError(data.message);
        setTimeout(() => {
          toggleRegistration(); // автоматически включает режим регистрации
        }, 1500);
        return;
      }

      if (!response.ok) {
        setError(data.message || "Ошибка входа");
        return;
      }

      if (data.success) {
        // Сохраняем токен в localStorage
        localStorage.setItem("token", data.token);
        
        // Создаем объект с данными пользователя
        const userData = { email };
        
        // Сохраняем в localStorage
        localStorage.setItem("user", JSON.stringify(userData));
        
        // Обновляем состояние в родительском компоненте
        updateUserData(userData);
        
        // Закрываем модальное окно
        toggleModal();
      } else {
        setError(data.message || "Ошибка входа");
      }
    } catch (error) {
      console.error("Ошибка при входе:", error);
      setError("Ошибка сервера. Проверьте консоль для деталей.");
    }
  };

  // Обработчик регистрации
  const handleRegister = async () => {
    setError("");
    if (!email || !password || !confirmPassword) {
      return setError("Заполните все поля");
    }
    
    if (password !== confirmPassword) {
      return setError("Пароли не совпадают");
    }
    
    if (!isStrongPassword(password)) {
      return setError("Пароль слишком слабый. Он должен содержать минимум 8 символов, включая заглавные и строчные буквы, цифры и спецсимволы.");
    }
    
    try {
      const response = await fetch("http://localhost:3001/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data.error || "Ошибка при регистрации");
        return;
      }
      
      alert(`Регистрация успешна! Ваш никнейм: ${data.nickname}`);
      
      // После успешной регистрации переключаемся на форму входа
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      toggleRegistration();
    } catch (err) {
      console.error("Ошибка при регистрации:", err);
      setError("Ошибка сервера");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{isRegistering ? "Регистрация" : "Вход"}</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {isRegistering && (
          <input
            type="password"
            placeholder="Подтвердите пароль"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        )}
        {error && <div className="error-message">{error}</div>}
        <button onClick={isRegistering ? handleRegister : handleLogin}>
          {isRegistering ? "Зарегистрироваться" : "Войти"}
        </button>
        <button className="close-modal" onClick={toggleModal}>
          Закрыть
        </button>
        <div className="toggle-auth">
          <span onClick={toggleRegistration}>
            {isRegistering
              ? "Уже есть аккаунт? Войти"
              : "Нет аккаунта? Зарегистрируйтесь"}
          </span>
        </div>
      </div>
    </div>
  );
}