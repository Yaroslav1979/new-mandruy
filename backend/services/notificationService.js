const Notification = require("../models/Notification");

// Створення сповіщення
const createNotification = async ({
  userId,
  type,
  title,
  message,
  placeId = null,
  placeTitle = "",
  actorName = "",
  reviewId = null,
}) => {
  try {
    // Не створюємо сповіщення без отримувача
    if (!userId) return;

    await Notification.create({
      userId,
      type,
      title,
      message,
      placeId,
      placeTitle,
      actorName,
      reviewId,
    });
  } catch (error) {
    // Помилка сповіщення не повинна ламати основну дію
    console.error("Помилка створення сповіщення:", error);
  }
};

module.exports = {
  createNotification,
};
