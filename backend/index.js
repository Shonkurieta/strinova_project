import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import pg from 'pg';
import bcrypt from 'bcrypt';

const app = express();
const port = 3001;

// Подключение к PostgreSQL
const pool = new pg.Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'project_DB',
  password: '1234567',
  port: 5432,
});

app.use(cors());
app.use(bodyParser.json());

// Регистрация пользователя
app.post('/register', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    // Проверка, существует ли пользователь с таким email
    const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ error: 'Пользователь с такой почтой уже существует' });
    }

    // Хеширование пароля
    const hashedPassword = await bcrypt.hash(password, 10);

    // Вставка нового пользователя в БД
    console.log('Registering user:', email, hashedPassword);
    const result = await pool.query(
      'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id',
      [email, hashedPassword]
    );    
      

    // Отправляем ответ с ID нового пользователя
    res.status(201).json({ message: 'Пользователь зарегистрирован', userId: result.rows[0].id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка регистрации' });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
