export const validatePhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^(\+212|0)?[6-7]\d{8}$/;
  return phoneRegex.test(phone);
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateNationalId = (id: string): boolean => {
  return id.length >= 6 && id.length <= 20;
};

export const validateAmount = (amount: string): boolean => {
  const numAmount = Number(amount);
  return !isNaN(numAmount) && numAmount > 0;
};

export const validatePin = (pin: string): boolean => {
  return /^\d{4}$/.test(pin);
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 8;
};
