const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Notification = require("../models/Notification");
const { verifyToken } = require("../middleware/auth.js");

// Отримати список сповіщень користувача
router.get("/", verifyToken, async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20),
    );

    const skip = (page - 1) * limit;

    const filter = {
      userId: req.user.id,
    };

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Notification.countDocuments(filter),

      Notification.countDocuments({
        ...filter,
        isRead: false,
      }),
    ]);

    return res.json({
      notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      unreadCount,
    });
  } catch (error) {
    console.error("Помилка отримання сповіщень:", error);

    return res.status(500).json({
      message: "Не вдалося отримати сповіщення",
    });
  }
});

// Отримати кількість непрочитаних сповіщень
router.get("/unread-count", verifyToken, async (req, res) => {
  try {
    const unreadCount = await Notification.countDocuments({
      userId: req.user.id,
      isRead: false,
    });

    return res.json({ unreadCount });
  } catch (error) {
    console.error("Помилка отримання кількості сповіщень:", error);

    return res.status(500).json({
      message: "Не вдалося отримати кількість непрочитаних сповіщень",
    });
  }
});

// Позначити одне сповіщення прочитаним
router.patch("/:id/read", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Некоректний ID сповіщення",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: id,
        userId: req.user.id,
      },
      {
        $set: { isRead: true },
      },
      {
        new: true,
      },
    );

    if (!notification) {
      return res.status(404).json({
        message: "Сповіщення не знайдено",
      });
    }

    return res.json({
      message: "Сповіщення позначено як прочитане",
      notification,
    });
  } catch (error) {
    console.error("Помилка оновлення сповіщення:", error);

    return res.status(500).json({
      message: "Не вдалося оновити сповіщення",
    });
  }
});

// Позначити всі сповіщення прочитаними
router.patch("/read-all", verifyToken, async (req, res) => {
  try {
    const result = await Notification.updateMany(
      {
        userId: req.user.id,
        isRead: false,
      },
      {
        $set: { isRead: true },
      },
    );

    return res.json({
      message: "Усі сповіщення позначено як прочитані",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Помилка позначення всіх сповіщень:", error);

    return res.status(500).json({
      message: "Не вдалося оновити сповіщення",
    });
  }
});

module.exports = router;
