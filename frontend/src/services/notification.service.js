import axios from "../utils/axios";

// Отримати список сповіщень
export const getNotifications = (page = 1, limit = 20) => {
  return axios.get("/notifications", {
    params: { page, limit },
  });
};

// Отримати кількість непрочитаних сповіщень
export const getUnreadCount = () => {
  return axios.get("/notifications/unread-count");
};

// Позначити одне сповіщення прочитаним
export const markNotificationAsRead = (id) => {
  return axios.patch(`/notifications/${id}/read`);
};

// Позначити всі сповіщення прочитаними
export const markAllNotificationsAsRead = () => {
  return axios.patch("/notifications/read-all");
};
