// ── Validation helpers (mirrors backend rules) ────────────────

export const validateName = (value) => {
  if (!value || value.trim().length < 20) return 'Name must be at least 20 characters.';
  if (value.trim().length > 60)           return 'Name cannot exceed 60 characters.';
  return '';
};

export const validateEmail = (value) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!value || !re.test(value.trim())) return 'Please enter a valid email address.';
  return '';
};

export const validatePassword = (value) => {
  if (!value || value.length < 8)  return 'Password must be at least 8 characters.';
  if (value.length > 16)           return 'Password cannot exceed 16 characters.';
  if (!/[A-Z]/.test(value))        return 'Password must contain at least one uppercase letter.';
  if (!/[!@#$%^&*()\-_=+\[\]{};:'",.<>/?\\|`~]/.test(value))
                                   return 'Password must contain at least one special character.';
  return '';
};

export const validateAddress = (value) => {
  if (value && value.trim().length > 400) return 'Address cannot exceed 400 characters.';
  return '';
};

export const validateRating = (value) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 5) return 'Rating must be between 1 and 5.';
  return '';
};
