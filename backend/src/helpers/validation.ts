// Simple validation functions (you can replace with Joi or other validation libraries)

interface ValidationResult {
  error: { details: { message: string }[] } | null;
}

interface ValidationData {
  [key: string]: any;
}

const validateRegistration = (data: ValidationData): ValidationResult => {
  const errors: string[] = [];

  // Username validation
  if (!data.username || data.username.trim().length < 3) {
    errors.push('Username must be at least 3 characters long');
  }

  if (data.username && data.username.length > 30) {
    errors.push('Username must be less than 30 characters');
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email || !emailRegex.test(data.email)) {
    errors.push('Please provide a valid email address');
  }

  // Password validation
  if (!data.password || data.password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (data.password && data.password.length > 100) {
    errors.push('Password must be less than 100 characters');
  }

  return {
    error: errors.length > 0 ? { details: [{ message: errors.join(', ') }] } : null
  };
};

const validateLogin = (data: ValidationData): ValidationResult => {
  const errors: string[] = [];

  // Email validation
  if (!data.email) {
    errors.push('Email is required');
  }

  // Password validation
  if (!data.password) {
    errors.push('Password is required');
  }

  return {
    error: errors.length > 0 ? { details: [{ message: errors.join(', ') }] } : null
  };
};

const validateUserUpdate = (data: ValidationData): ValidationResult => {
  const errors: string[] = [];

  // Username validation (if provided)
  if (data.username !== undefined) {
    if (data.username.trim().length < 3) {
      errors.push('Username must be at least 3 characters long');
    }

    if (data.username.length > 30) {
      errors.push('Username must be less than 30 characters');
    }
  }

  // Email validation (if provided)
  if (data.email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      errors.push('Please provide a valid email address');
    }
  }

  return {
    error: errors.length > 0 ? { details: [{ message: errors.join(', ') }] } : null
  };
};

const validateStory = (data: ValidationData): ValidationResult => {
  const errors: string[] = [];

  // Title validation
  if (!data.title || data.title.trim().length < 1) {
    errors.push('Title is required');
  }

  if (data.title && data.title.length > 200) {
    errors.push('Title must be less than 200 characters');
  }

  // Content validation
  if (!data.content || data.content.trim().length < 10) {
    errors.push('Content must be at least 10 characters long');
  }

  if (data.content && data.content.length > 10000) {
    errors.push('Content must be less than 10,000 characters');
  }

  return {
    error: errors.length > 0 ? { details: [{ message: errors.join(', ') }] } : null
  };
};

const validateComment = (data: ValidationData): ValidationResult => {
  const errors: string[] = [];

  // Content validation
  if (!data.content || data.content.trim().length < 1) {
    errors.push('Comment content is required');
  }

  if (data.content && data.content.length > 1000) {
    errors.push('Comment must be less than 1,000 characters');
  }

  return {
    error: errors.length > 0 ? { details: [{ message: errors.join(', ') }] } : null
  };
};

// Generic validation helper
const validateRequired = (data: ValidationData, requiredFields: string[]): ValidationResult => {
  const errors: string[] = [];

  requiredFields.forEach(field => {
    if (!data[field] || (typeof data[field] === 'string' && data[field].trim().length === 0)) {
      errors.push(`${field} is required`);
    }
  });

  return {
    error: errors.length > 0 ? { details: [{ message: errors.join(', ') }] } : null
  };
};

// Sanitize input data
const sanitizeInput = (data: ValidationData): ValidationData => {
  const sanitized: ValidationData = {};
  
  Object.keys(data).forEach(key => {
    if (typeof data[key] === 'string') {
      sanitized[key] = data[key].trim();
    } else {
      sanitized[key] = data[key];
    }
  });

  return sanitized;
};

export {
  validateRegistration,
  validateLogin,
  validateUserUpdate,
  validateStory,
  validateComment,
  validateRequired,
  sanitizeInput
}; 