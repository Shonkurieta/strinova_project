require("dotenv").config();
console.log("Значение JWT_SECRET:", process.env.JWT_SECRET);
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const { Pool } = require("pg");
const passwordValidator = require("password-validator");

// Настроим сервер
const app = express();
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

app.use(express.json());
// Update your existing CORS configuration
app.use(cors({
  origin: 'http://localhost:5173', // Your frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], // Add all methods you need
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true // Allow cookies if needed
}));

// Настройка валидатора пароля
const schema = new passwordValidator();
schema
  .is().min(8)                                    // Минимум 8 символов
  .is().max(20)                                   // Максимум 20 символов
  .has().uppercase()                              // Должен быть хотя бы один заглавный символ
  .has().lowercase()                              // Должен быть хотя бы один строчный символ
  .has().digits()                                 // Должен быть хотя бы один цифровой символ
  .has().not().spaces()                           // Без пробелов
  .has().symbols();                               // И хотя бы один спецсимвол

// Генерация уникального никнейма
const generateUniqueNickname = async () => {
  let nickname = `user${Math.floor(Math.random() * 10000)}`;
  
  const result = await pool.query('SELECT * FROM user_profiles WHERE nickname = $1', [nickname]);
  if (result.rows.length > 0) {
    return generateUniqueNickname(); // Если никнейм уже есть, генерируем новый
  }

  return nickname;
};

// Регистрация
app.post("/api/register", async (req, res) => {
  const { email, password } = req.body;

  // Проверка пароля
  if (!schema.validate(password)) {
    return res.status(400).json({ success: false, message: "Пароль слишком слабый. Он должен содержать минимум 8 символов, включая заглавные и строчные буквы, цифры и спецсимволы." });
  }

  const hash = await bcrypt.hash(password, 10);
  try {
    // Генерация уникального никнейма
    const nickname = await generateUniqueNickname();

    // Сохранение пользователя
    const result = await pool.query('INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id', [email, hash]);
    const userId = result.rows[0].id;

    // Сохранение профиля с уникальным никнеймом
    await pool.query('INSERT INTO user_profiles (user_id, nickname) VALUES ($1, $2)', [userId, nickname]);

    res.status(201).json({ success: true, nickname });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Пользователь с таким email уже существует' });
  }
});

// Логин
app.post("/api/login", async (req, res) => {
  console.log("Запрос на логин:", req.body);
  const { email, password } = req.body;

  try {
    // Поиск пользователя
    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = userResult.rows[0];

    if (!user) {
      return res.status(404).json({ success: false, message: "Пользователь с таким email не найден. Пожалуйста, зарегистрируйтесь." });
    }

    // Проверка пароля
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Неверный пароль" });
    }

    // Создание токена (без isAdmin)
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Ответ
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Ошибка сервера" });
  }
});


// Проверка токена и получение данных о пользователе
app.get("/api/user", async (req, res) => {
  try {
    const token = req.headers.authorization.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    res.json({ 
      success: true, 
      user: {
        id: decoded.id,
        email: decoded.email,
        isAdmin: decoded.isAdmin
      }
    });
  } catch (err) {
    console.error(err);
    res.status(401).json({ success: false, message: "Невалидный токен" });
  }
});

// Updated server routes with better error handling and debugging

// Middleware для проверки авторизации (unchanged)
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ success: false, message: 'Токен не предоставлен' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ success: false, message: 'Невалидный или истекший токен' });
    req.user = user;
    next();
  });
};

// Получение данных профиля
app.get("/api/profile", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('Fetching profile for user ID:', userId);
    
    const profileResult = await pool.query(
      'SELECT nickname, avatar, birthday, description FROM user_profiles WHERE user_id = $1',
      [userId]
    );
    
    if (profileResult.rows.length === 0) {
      console.log('Profile not found for user ID:', userId);
      return res.status(404).json({ success: false, message: "Профиль не найден" });
    }
    
    const profile = profileResult.rows[0];
    
    // Форматируем дату, если она есть
    if (profile.birthday) {
      profile.birthday = profile.birthday.toISOString().split('T')[0];
    }
    
    console.log('Profile data retrieved successfully');
    res.json(profile);
  } catch (err) {
    console.error('Ошибка при получении профиля:', err);
    res.status(500).json({ success: false, message: "Ошибка сервера при получении профиля" });
  }
});

// Обновление профиля (with fixed avatar handling)
app.put("/api/profile", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { nickname, avatar, birthday, description } = req.body;
    
    console.log('Updating profile for user ID:', userId);
    console.log('Profile data received:', { 
      nickname, 
      avatar: avatar ? 'Avatar data received (too large to log)' : 'No avatar', 
      birthday, 
      description 
    });
    
    // Handle potential large avatar data or null values
    const avatarValue = avatar || null; // Ensure null is used if avatar is empty
    const birthdayValue = birthday || null; // Ensure null is used if birthday is empty
    
    // Check if profile exists
    const profileCheck = await pool.query(
      'SELECT id FROM user_profiles WHERE user_id = $1',
      [userId]
    );
    
    if (profileCheck.rows.length === 0) {
      console.log('Creating new profile for user ID:', userId);
      // Create profile if it doesn't exist
      await pool.query(
        'INSERT INTO user_profiles (user_id, nickname, avatar, birthday, description) VALUES ($1, $2, $3, $4, $5)',
        [userId, nickname, avatarValue, birthdayValue, description]
      );
    } else {
      console.log('Updating existing profile for user ID:', userId);
      // Update existing profile
      await pool.query(
        'UPDATE user_profiles SET nickname = $1, avatar = $2, birthday = $3, description = $4 WHERE user_id = $5',
        [nickname, avatarValue, birthdayValue, description, userId]
      );
    }
    
    console.log('Profile updated successfully');
    res.json({ 
      success: true, 
      message: "Профиль успешно обновлен",
      data: { nickname, birthday: birthdayValue, description }
    });
  } catch (err) {
    console.error('Ошибка при обновлении профиля:', err);
    // More specific error message
    if (err.code === '22001') {
      res.status(400).json({ success: false, message: "Ошибка: Слишком большой размер данных" });
    } else if (err.code === '23505') {
      res.status(400).json({ success: false, message: "Ошибка: Никнейм уже занят" });
    } else {
      res.status(500).json({ success: false, message: `Ошибка сервера: ${err.message}` });
    }
  }
});

// Проверка доступности никнейма
app.post("/api/check-nickname", authenticateToken, async (req, res) => {
  try {
    const { nickname } = req.body;
    const userId = req.user.id;
    
    console.log('Checking nickname availability:', nickname);
    
    // Проверяем, использует ли кто-то другой этот никнейм
    const result = await pool.query(
      'SELECT id FROM user_profiles WHERE nickname = $1 AND user_id != $2',
      [nickname, userId]
    );
    
    const available = result.rows.length === 0;
    console.log('Nickname available:', available);
    
    res.json({ available });
  } catch (err) {
    console.error('Ошибка при проверке никнейма:', err);
    res.status(500).json({ success: false, message: "Ошибка сервера при проверке никнейма" });
  }
});

// Запуск сервера
app.listen(3001, () => {
  console.log("Server is running on http://localhost:3001");
});