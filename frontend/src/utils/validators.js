export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export function getPasswordChecklist(password) {
  return [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'One uppercase letter (A-Z)', met: /[A-Z]/.test(password) },
    { label: 'One lowercase letter (a-z)', met: /[a-z]/.test(password) },
    { label: 'One number (0-9)', met: /\d/.test(password) },
    { label: 'One special character (!@#$...)', met: /[^A-Za-z0-9]/.test(password) },
  ];
}

export function validateRegistrationForm({ full_name, email, phone, password, confirm_password }) {
  const errors = {};

  if (!full_name || full_name.trim().length < 2) {
    errors.full_name = 'Full name must be at least 2 characters.';
  }

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (phone && phone.trim() && !/^[+\d\s()-]{7,25}$/.test(phone.trim())) {
    errors.phone = 'Please enter a valid phone number (7-25 characters).';
  }

  if (!password || !PASSWORD_REGEX.test(password)) {
    errors.password =
      'Password must be 8+ characters with uppercase, lowercase, number, and special character.';
  }

  if (password !== confirm_password) {
    errors.confirm_password = 'Passwords do not match.';
  }

  return errors;
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  }
  return errors;
}
