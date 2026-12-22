const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    // Користувач, якому адресоване сповіщення
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Тип сповіщення
    type: {
      type: String,
      required: true,
      enum: [
        "PLACE_PUBLISHED",
        "PLACE_REJECTED",
        "PLACE_CHANGES_PUBLISHED",
        "PLACE_CHANGES_REJECTED",
        "FAVORITE_ADD",
        "FAVORITE_REMOVE",
        "REVIEW_CREATE",
      ],
    },

    // Заголовок
    title: {
      type: String,
      required: true,
    },

    // Текст сповіщення
    message: {
      type: String,
      required: true,
    },

    // ID пов'язаного місця
    placeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Place",
      default: null,
    },

    // Назва місця на момент створення сповіщення
    placeTitle: {
      type: String,
      default: "",
    },

    // Ім'я користувача, який виконав дію
    actorName: {
      type: String,
      default: "",
    },

    // ID коментаря, якщо сповіщення стосується відгуку
    reviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
      default: null,
    },

    // Статус прочитання
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

// Індекс для швидкого отримання сповіщень користувача
notificationSchema.index({ userId: 1, createdAt: -1 });

// Індекс для підрахунку непрочитаних
notificationSchema.index({ userId: 1, isRead: 1 });

module.exports = mongoose.model("Notification", notificationSchema);
