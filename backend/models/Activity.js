const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },

  type: {
    type: String,
    required: true,
    enum: [
      "REGISTER",
      "LOGIN",
      "LOGOUT",

      "PASSWORD_CHANGE",
      "NAME_CHANGE",
      "AVATAR_CHANGE",

      "PLACE_CREATE",
      "PLACE_PUBLISHED",
      "PLACE_DELETE",
      "PLACE_EDIT",
      "PLACE_CHANGES_PUBLISHED",

      "FAVORITE_ADD",
      "FAVORITE_REMOVE",

      "REVIEW_CREATE",
      "REVIEW_EDIT",
      "REVIEW_DELETE",
    ],
  },

  // Готовий текст події
  message: {
    type: String,
    required: true,
  },

  // Тип пристрою для входу та виходу
  device: {
    type: String,
    enum: ["desktop", "mobile", null],
    default: null,
  },

  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Індекс для отримання історії конкретного користувача
activitySchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Activity", activitySchema);
