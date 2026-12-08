import express from 'express';
import { DatabaseSync } from 'node:sqlite'; // Используем ВСТРОЕННЫЙ модуль Node.js!

const app = express();
const port = 3000;

// Создаем базу данных в памяти
const db = new DatabaseSync(':memory:');

// Заполняем базу
db.exec(`
    CREATE TABLE users (id INT, username TEXT, password TEXT, role TEXT);
    INSERT INTO users VALUES (1, 'admin', 'supersecret123', 'admin');
    INSERT INTO users VALUES (2, 'oleksii', 'password123', 'user');
    INSERT INTO users VALUES (3, 'john', 'qwerty', 'user');
`);

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Vulnerable API is running. Try to find the SQLi on /api/users?username=...');
});

// 🛑 VULNERABLE ENDPOINT (Raw SQL query)
app.get('/api/users', (req, res) => {
    const { username } = req.query;
    const query = `SELECT id, username, role FROM users WHERE username = '${username}'`;
    console.log(`Executing Query: ${query}`); 

    try {
        const stmt = db.prepare(query);
        const rows = stmt.all();
        res.json({ data: rows });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log(`Test endpoint: http://localhost:${port}/api/users?username=oleksii`);
});