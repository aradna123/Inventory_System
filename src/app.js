const pool = require('./db');

async function setupAndDisplayData() {
  try {
    const client = await pool.connect();
    console.log('✓ Connected to PostgreSQL database successfully!\n');
    
    // Create employ table if not exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS employ (
        id SERIAL PRIMARY KEY,
        fname VARCHAR(50),
        lname VARCHAR(50),
        email VARCHAR(100),
        dep VARCHAR(50),
        salary INTEGER,
        hire_date DATE
      )
    `);
    console.log('✓ Table "employ" created/verified');
    
    // Create users table if not exists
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
    console.log('✓ Table "users" created/verified\n');
    
    // Check if employ data already exists
    const checkEmployData = await client.query('SELECT COUNT(*) FROM employ');
    
    if (checkEmployData.rows[0].count === '0') {
      // Insert employ data
      await client.query(`
        INSERT INTO employ (fname, lname, email, dep, salary, hire_date)
        VALUES 
        ('Ali', 'Rehman', 'ali.rehman@example.com', 'IT', 45000, '2024-05-12'),
        ('Ahsan', 'Shah', 'ahsan.shah@example.com', 'HR', 38000, '2023-08-19'),
        ('Zain', 'Ahmed', 'zain.ahmed@example.com', 'Finance', 52000, '2022-03-10'),
        ('Sara', 'Khan', 'sara.khan@example.com', 'Marketing', 60000, '2024-01-15'),
        ('Hira', 'Sheikh', 'hira.sheikh@example.com', 'IT', 49000, '2025-02-20'),
        ('Usman', 'Malik', 'usman.malik@example.com', 'CSE', 70000, '2023-09-05'),
        ('Farhan', 'Ali', 'farhan.ali@example.com', 'Finance', 51000, '2021-07-18'),
        ('Komal', 'Naseer', 'komal.naseer@example.com', 'HR', 43000, '2023-11-02'),
        ('Raza', 'Hussain', 'raza.hussain@example.com', 'Marketing', 55000, '2024-12-01')
      `);
      console.log('✓ Employ data inserted successfully');
    } else {
      console.log('✓ Employ data already exists (skipped)');
    }
    
    // Check if users data already exists
    const checkUsersData = await client.query('SELECT COUNT(*) FROM users');
    
    if (checkUsersData.rows[0].count === '0') {
      // Insert users data
      await client.query(`
        INSERT INTO users (full_name, email, password, age, city) VALUES
        ('Ali Khan', 'ali.khan1@example.com', 'pass123', 22, 'Karachi'),
        ('Ahmed Raza', 'ahmed.raza@example.com', 'pass123', 24, 'Lahore'),
        ('Bilal Ahmed', 'bilal.ahmed@example.com', 'pass123', 21, 'Islamabad'),
        ('Zain Shah', 'zain.shah@example.com', 'pass123', 25, 'Quetta'),
        ('Usman Haider', 'usman.haider@example.com', 'pass123', 23, 'Peshawar'),
        ('Hammad Qureshi', 'hammad.q@example.com', 'pass123', 26, 'Karachi'),
        ('Saad Ali', 'saad.ali@example.com', 'pass123', 24, 'Multan'),
        ('Farhan Saleem', 'farhan.saleem@example.com', 'pass123', 28, 'Karachi'),
        ('Imran Nazir', 'imran.nazir@example.com', 'pass123', 19, 'Rawalpindi'),
        ('Hamza Tariq', 'hamza.tariq@example.com', 'pass123', 22, 'Sukkur'),
        ('Junaid Iqbal', 'junaid.iqbal@example.com', 'pass123', 27, 'Lahore'),
        ('Rizwan Khan', 'rizwan.khan@example.com', 'pass123', 23, 'Karachi'),
        ('Shahzad Ali', 'shahzad.ali@example.com', 'pass123', 24, 'Hyderabad'),
        ('Asad Mirza', 'asad.mirza@example.com', 'pass123', 20, 'Karachi'),
        ('Adnan Sheikh', 'adnan.sheikh@example.com', 'pass123', 21, 'Faisalabad'),
        ('Talha Mehmood', 'talha.mehmood@example.com', 'pass123', 29, 'Lahore'),
        ('Noman Yousuf', 'noman.yousuf@example.com', 'pass123', 22, 'Karachi'),
        ('Waqas Khan', 'waqas.khan@example.com', 'pass123', 30, 'Sialkot'),
        ('Shahmeer Ali', 'shahmeer.ali@example.com', 'pass123', 26, 'Karachi'),
        ('Hashir Nawaz', 'hashir.nawaz@example.com', 'pass123', 18, 'Peshawar')
      `);
      console.log('✓ Users data inserted successfully\n');
    } else {
      console.log('✓ Users data already exists (skipped)\n');
    }
    
    // Display all employees
    const employResult = await client.query('SELECT * FROM employ ORDER BY id');
    
    console.log('========== EMPLOYEE DATA ==========\n');
    employResult.rows.forEach((emp, index) => {
      console.log(`Employee ${index + 1}:`);
      console.log(`  Name: ${emp.fname} ${emp.lname}`);
      console.log(`  Email: ${emp.email}`);
      console.log(`  Department: ${emp.dep}`);
      console.log(`  Salary: ${emp.salary}`);
      console.log(`  Hire Date: ${emp.hire_date.toISOString().split('T')[0]}`);
      console.log('---');
    });
    
    console.log(`\nTotal Employees: ${employResult.rows.length}\n`);
    
    // Display all users
    const usersResult = await client.query('SELECT * FROM users ORDER BY id');
    
    console.log('========== USERS DATA ==========\n');
    usersResult.rows.forEach((user, index) => {
      console.log(`User ${index + 1}:`);
      console.log(`  Name: ${user.full_name}`);
      console.log(`  Email: ${user.email}`);
      console.log(`  Age: ${user.age}`);
      console.log(`  City: ${user.city}`);
      console.log('---');
    });
    
    console.log(`\nTotal Users: ${usersResult.rows.length}`);
    
    client.release();
  } catch (error) {
    console.error('✗ Error:', error.message);
  } finally {
    await pool.end();
  }
}

setupAndDisplayData();