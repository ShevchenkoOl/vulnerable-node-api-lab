# Vulnerable Node.js API (SQL Injection Lab)

This is a deliberately vulnerable Express.js application designed to demonstrate a classic **SQL Injection (SQLi)** vulnerability. 
I built this lab to showcase the shift from a "builder" perspective (writing the code) to an "attacker/defender" perspective (exploiting and fixing it).

## Tech Stack
* Node.js / Express (ES Modules)
* SQLite3 (In-memory database for zero-setup execution)

## How to run
\`\`\`bash
npm install
npm run dev
\`\`\`

## The Vulnerability: SQL Injection
The `/api/users` endpoint takes a `username` query parameter and concatenates it directly into the SQL query string without sanitization or parameterization.

**Vulnerable Code Snippet:**
\`\`\`javascript
const query = \`SELECT id, username, role FROM users WHERE username = '\${username}'\`;
\`\`\`

## How to Exploit (Offensive Perspective)
Normally, an API request looks like this:
\`GET http://localhost:3000/api/users?username=oleksii\`

An attacker can manipulate the query parameter to alter the SQL logic:
\`GET http://localhost:3000/api/users?username=oleksii' OR 1=1 --\`

**What happens on the backend:**
The query becomes:
\`\`\`sql
SELECT id, username, role FROM users WHERE username = 'oleksii' OR 1=1 --'
\`\`\`
Because `1=1` is always true, and `--` comments out the rest of the query, the database returns **all users**, including the admin account, bypassing the intended business logic.

## How to Fix (Defensive Perspective)
To prevent this, we must use **Prepared Statements (Parameterized Queries)**. This ensures that user input is treated strictly as data, not as executable code.

**Secure Code Implementation:**
\`\`\`javascript
// USING PREPARED STATEMENTS (node:sqlite)
const secureQuery = `SELECT id, username, role FROM users WHERE username = ?`;
const stmt = db.prepare(secureQuery);
const rows = stmt.all(username);
\`\`\`