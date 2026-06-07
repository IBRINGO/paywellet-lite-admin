import { notificationStore } from '@/store/notificationStore';
import { Notification } from '@/types';

type ToastInput = Omit<Notification, 'id' | 'timestamp'>;

export const useToast = () => {
  const addNotification = notificationStore((s) => s.addNotification);

  const addToast = (notification: ToastInput) => {
    addNotification(notification);
  };

  return { addToast };
};
