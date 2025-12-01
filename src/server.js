const express = require('express');
const pool = require('./db/db');

// Setup Chalk (Handling different import styles)
const _chalk = require('chalk');
const chalk = _chalk.default || _chalk;

const app = express();
const PORT = 3000;

// --- MIDDLEWARE ---

// 1. Parse JSON bodies (for raw JSON in Postman/React)
app.use(express.json());

// 2. Parse URL-encoded bodies (for HTML Forms or x-www-form-urlencoded in Postman)
app.use(express.urlencoded({ extended: true }));

// 3. Debug Logger: Prints every request details to console
app.use((req, res, next) => {
  console.log(chalk.gray(`\n[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl}`));
  if (Object.keys(req.body).length > 0) {
    console.log(chalk.gray(' Body:'), req.body);
  }
  next();
});

// Initialize tables
async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(120) UNIQUE NOT NULL,
        password VARCHAR(200) NOT NULL,
        age INT,
        city VARCHAR(50)
      )
    `);
    console.log(chalk.green('✓ Database initialized successfully'));
  } catch (error) {
    console.error(chalk.red('Database init error:'), error);
  } finally {
    client.release(); 
  }
}

// --- ROUTES ---

// CREATE - Add new user
app.post('/users', async (req, res) => {
  const { full_name, email, password, age, city } = req.body;
  
  // Validation: Check required fields
  if (!full_name || !email || !password) {
    console.log(chalk.yellow('⚠ Missing required fields'));
    return res.status(400).json({ 
      success: false, 
      error: 'Missing required fields: full_name, email, and password are required.' 
    });
  }

  try {
    const result = await pool.query(
      'INSERT INTO users (full_name, email, password, age, city) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [full_name, email, password, age, city]
    );
    console.log(chalk.green('✓ User created:'), result.rows[0].email);
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error(chalk.red('✗ Create error:'), error.message);
    res.status(400).json({ success: false, error: error.message });
  }
});

// READ - Get all users
app.get('/users', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users ORDER BY id ASC');
    console.log(chalk.cyan(`✓ Fetched ${result.rows.length} users`));
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (error) {
    console.error(chalk.red('✗ Read error:'), error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// READ - Get single user by ID
app.get('/users/:id', async (req, res) => {
  const { id } = req.params;

  // Validate ID is a number
  if (isNaN(id)) {
    return res.status(400).json({ success: false, error: 'Invalid ID format' });
  }
  
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      console.log(chalk.yellow(`⚠ User ID ${id} not found`));
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    console.log(chalk.cyan('✓ User fetched:'), result.rows[0].email);
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error(chalk.red('✗ Read error:'), error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// UPDATE - Update user by ID
app.put('/users/:id', async (req, res) => {
  const { id } = req.params;
  const { full_name, email, password, age, city } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ success: false, error: 'Invalid ID format' });
  }
  
  try {
    const result = await pool.query(
      'UPDATE users SET full_name = $1, email = $2, password = $3, age = $4, city = $5 WHERE id = $6 RETURNING *',
      [full_name, email, password, age, city, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    console.log(chalk.green('✓ User updated:'), result.rows[0].email);
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error(chalk.red('✗ Update error:'), error.message);
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE - Delete user by ID
app.delete('/users/:id', async (req, res) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return res.status(400).json({ success: false, error: 'Invalid ID format' });
  }
  
  try {
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    console.log(chalk.magenta('✓ User deleted:'), result.rows[0].email);
    res.json({ success: true, message: 'User deleted', data: result.rows[0] });
  } catch (error) {
    console.error(chalk.red('✗ Delete error:'), error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start server
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(chalk.green.bold(`\n🚀 Server running on http://localhost:${PORT}`));
    console.log(chalk.cyan('API Endpoints:'));
    console.log(chalk.white('  POST   /users     - Create user (Body: JSON or Form)'));
    console.log(chalk.white('  GET    /users     - Get all users'));
    console.log(chalk.white('  GET    /users/:id - Get user by ID (e.g. /users/1)'));
    console.log(chalk.white('  PUT    /users/:id - Update user (Body: JSON or Form)'));
    console.log(chalk.white('  DELETE /users/:id - Delete user (e.g. /users/1)\n'));
  });
});