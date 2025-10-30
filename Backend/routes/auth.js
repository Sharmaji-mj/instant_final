// // routes/auth.js - Authentication routes
// const express = require('express');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
// const { v4: uuidv4 } = require('uuid');
// const router = express.Router();

// const dataStore = require('../models/datastore');



// const { validateSignup, validateSignin } = require('../utils/validation');

// const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// // Sign Up
// router.post('/signup', async (req, res, next) => {
//   try {
//     const { name, username, email, password } = req.body;

//     // Validate input
//     const validation = validateSignup(req.body);
//     if (!validation.isValid) {
//       return res.status(400).json({ 
//         message: validation.errors.join(', '),
//         errors: validation.errors 
//       });
//     }

//     // Check if user exists by email
//     const existingEmail = dataStore.getUserByEmail(email);
//     if (existingEmail) {
//       return res.status(400).json({ message: 'Email already registered' });
//     }

//     // Check if username exists
//     const existingUsername = dataStore.getUserByUsername(username);
//     if (existingUsername) {
//       return res.status(400).json({ message: 'Username already taken' });
//     }

//     // Hash password
//     const hashedPassword = await bcrypt.hash(password, 10);

//     // Create user
//     const userId = uuidv4();
//     const user = {
//       id: userId,
//       name,
//       username,
//       email,
//       password: hashedPassword,
//       role: 'user',
//       createdAt: new Date().toISOString(),
//       lastLogin: null
//     };

//     dataStore.addUser(user);

//     console.log(`✅ New user created: ${username} (${userId})`);

//     res.status(201).json({
//       message: 'Account created successfully',
//       userId: userId,
//       username: username
//     });
//   } catch (error) {
//     next(error);
//   }
// });

// // Sign In
// router.post('/signin', async (req, res, next) => {
//   try {
//     const { userid, password } = req.body;

//     // Validate input
//     const validation = validateSignin(req.body);
//     if (!validation.isValid) {
//       return res.status(400).json({ 
//         message: validation.errors.join(', '),
//         errors: validation.errors 
//       });
//     }

//     // Find user by userId, username, or email
//     let user = dataStore.getUser(userid);
//     if (!user) {
//       user = dataStore.getUserByUsername(userid);
//     }
//     if (!user) {
//       user = dataStore.getUserByEmail(userid);
//     }

//     if (!user) {
//       return res.status(401).json({ message: 'Invalid credentials' });
//     }

//     // Verify password
//     const validPassword = await bcrypt.compare(password, user.password);
//     if (!validPassword) {
//       return res.status(401).json({ message: 'Invalid credentials' });
//     }

//     // Update last login
//     user.lastLogin = new Date().toISOString();
//     dataStore.addUser(user);

//     // Generate JWT token
//     const token = jwt.sign(
//       { 
//         userId: user.id, 
//         username: user.username,
//         email: user.email,
//         role: user.role 
//       },
//       JWT_SECRET,
//       { expiresIn: '24h' }
//     );

//     console.log(`✅ User signed in: ${user.username}`);

//     res.json({
//       message: 'Sign in successful',
//       token,
//       userId: user.id,
//       username: user.username,
//       name: user.name,
//       email: user.email
//     });
//   } catch (error) {
//     next(error);
//   }
// });

// // Verify Token
// router.get('/verify-token', (req, res) => {
//   const token = req.headers['authorization']?.split(' ')[1];
  
//   if (!token) {
//     return res.status(401).json({ valid: false, message: 'No token provided' });
//   }

//   jwt.verify(token, JWT_SECRET, (err, decoded) => {
//     if (err) {
//       return res.status(401).json({ valid: false, message: 'Invalid token' });
//     }
//     res.json({ valid: true, user: decoded });
//   });
// });

// module.exports = router;


const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

// Generate unique User ID
function generateUserId() {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `USR${timestamp}${random}`;
}

// POST /api/signup
router.post('/signup', async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { name, username, email, password } = req.body;

    // Validation
    if (!name || !username || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if user exists
    const existingUser = await client.query(
      'SELECT * FROM users WHERE email = $1 OR username = $2',
      [email, username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ 
        message: 'User with this email or username already exists' 
      });
    }

    // Generate unique user ID
    let userId = generateUserId();
    let userIdExists = await client.query('SELECT user_id FROM users WHERE user_id = $1', [userId]);
    
    while (userIdExists.rows.length > 0) {
      userId = generateUserId();
      userIdExists = await client.query('SELECT user_id FROM users WHERE user_id = $1', [userId]);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const result = await client.query(
      `INSERT INTO users (user_id, username, name, email, password, role, is_admin) 
       VALUES ($1, $2, $3, $4, $5, 'user', false) 
       RETURNING user_id, username, name, email`,
      [userId, username, name, email, hashedPassword]
    );

    res.status(201).json({
      message: 'User created successfully',
      userId: result.rows[0].user_id,
      username: result.rows[0].username,
      email: result.rows[0].email
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Error creating user', error: error.message });
  } finally {
    client.release();
  }
});

// POST /api/signin
router.post('/signin', async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { userid, password } = req.body;

    if (!userid || !password) {
      return res.status(400).json({ message: 'User ID and password are required' });
    }

    // Find user
    const result = await client.query(
      'SELECT * FROM users WHERE user_id = $1',
      [userid]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Verify password
    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.user_id, username: user.username, isAdmin: user.is_admin },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Sign in successful',
      token,
      userId: user.user_id,
      username: user.username,
      name: user.name,
      isAdmin: user.is_admin
    });

  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ message: 'Error signing in', error: error.message });
  } finally {
    client.release();
  }
});

module.exports = router;