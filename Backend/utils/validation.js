// utils/validation.js - Input validation utilities

// Validate email format
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate password strength
function isValidPassword(password) {
  // At least 6 characters
  return password && password.length >= 6;
}

// Validate username
function isValidUsername(username) {
  // 3-20 characters, alphanumeric and underscore only
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(username);
}

// Validate signup data
function validateSignup(data) {
  const errors = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters');
  }

  if (!data.username || !isValidUsername(data.username)) {
    errors.push('Username must be 3-20 characters and contain only letters, numbers, and underscores');
  }

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Valid email is required');
  }

  if (!data.password || !isValidPassword(data.password)) {
    errors.push('Password must be at least 6 characters');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Validate signin data
function validateSignin(data) {
  const errors = [];

  if (!data.userid) {
    errors.push('User ID, username, or email is required');
  }

  if (!data.password) {
    errors.push('Password is required');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Validate VM creation data
function validateVMCreate(data) {
  const errors = [];

  if (data.name && (data.name.length < 3 || data.name.length > 50)) {
    errors.push('VM name must be between 3 and 50 characters');
  }

  const validSizes = ['Small', 'Medium', 'Large', 'XLarge'];
  if (data.size && !validSizes.includes(data.size)) {
    errors.push(`VM size must be one of: ${validSizes.join(', ')}`);
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = {
  isValidEmail,
  isValidPassword,
  isValidUsername,
  validateSignup,
  validateSignin,
  validateVMCreate
};