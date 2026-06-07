import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const formatAmount = (amount: string, currency: string = 'MAD'): string => {
  const numAmount = Number(amount);
  if (isNaN(numAmount)) return '0.00 MAD';
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numAmount) + ' ' + currency;
};

export const formatDate = (dateString: string): string => {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    return format(date, 'dd/MM/yyyy HH:mm', { locale: fr });
  } catch {
    return dateString;
  }
};

export const formatShortDate = (dateString: string): string => {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    return format(date, 'dd/MM/yyyy', { locale: fr });
  } catch {
    return dateString;
  }
};

export const formatPhoneNumber = (phone: string): string => {
  if (!phone) return '-';
  if (phone.startsWith('+212')) {
    return phone.replace('+212', '0');
  }
  return phone;
};

export const formatPercentage = (value: string | number): string => {
  const numValue = typeof value === 'string' ? Number(value) : value;
  if (isNaN(numValue)) return '0%';
  return numValue.toFixed(2) + '%';
};
