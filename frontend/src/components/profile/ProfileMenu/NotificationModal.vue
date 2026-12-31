<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="notification-modal">
      <button class="close-btn" @click="$emit('close')">×</button>

      <div class="modal-header">
        <h2 class="modal-title">Сповіщення</h2>

        <button
          v-if="unreadCount > 0"
          class="read-all-btn"
          :disabled="markingAll"
          @click="markAllAsRead"
        >
          {{ markingAll ? "Обробка..." : "Всі прочитати" }}
        </button>
      </div>

      <div class="notification-count" v-if="!loading && notifications.length">
        Непрочитаних сповіщень: {{ unreadCount }}
      </div>

      <!-- Завантаження -->
      <div v-if="loading" class="status-message">Завантаження сповіщень...</div>

      <!-- Помилка -->
      <div v-else-if="error" class="status-message error-message">
        {{ error }}

        <button class="retry-btn" @click="loadNotifications">
          Спробувати ще раз
        </button>
      </div>

      <!-- Список сповіщень -->
      <div v-else-if="notifications.length" class="notifications-list">
        <div
          v-for="notification in notifications"
          :key="notification._id"
          class="notification-card"
          :class="{
            'notification-card--unread': !notification.isRead,
          }"
          @click="markAsRead(notification)"
        >
          <div class="notification-card__header">
            <h3 class="notification-card__title">
              {{ notification.title }}
            </h3>

            <span
              v-if="!notification.isRead"
              class="unread-indicator"
              title="Непрочитане сповіщення"
            ></span>
          </div>

          <p class="notification-card__message">
            {{ notification.message }}
          </p>

          <div class="notification-card__footer">
            <span class="notification-date">
              {{ formatDate(notification.createdAt) }}
            </span>

            <span v-if="notification.isRead" class="read-status">
              <span class="check-icon">✓</span>
              Прочитано
            </span>

            <span v-else class="unread-status"> Натисніть, щоб прочитати </span>
          </div>
        </div>

        <!-- Завантажити наступну сторінку -->
        <button
          v-if="currentPage < totalPages"
          class="load-more-btn"
          :disabled="loadingMore"
          @click="loadMore"
        >
          {{ loadingMore ? "Завантаження..." : "Показати ще" }}
        </button>
      </div>

      <!-- Порожній список -->
      <div v-else class="empty-state">
        <div class="empty-icon">🔔</div>
        <p>У вас поки немає сповіщень.</p>
      </div>
    </div>
  </div>
</template>

<script>
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../../services/notification.service";

export default {
  name: "NotificationModal",

  emits: ["close", "unread-count-updated"],

  data() {
    return {
      notifications: [],
      unreadCount: 0,

      currentPage: 1,
      totalPages: 1,
      limit: 20,

      loading: false,
      loadingMore: false,
      markingAll: false,

      error: "",
    };
  },

  created() {
    this.loadNotifications();
  },

  methods: {
    // Завантаження сповіщень
    async loadNotifications() {
      this.loading = true;
      this.error = "";

      try {
        const response = await getNotifications(1, this.limit);
        const data = response.data;

        this.notifications = data.notifications || [];
        this.unreadCount = data.unreadCount || 0;

        this.currentPage = data.pagination?.page || 1;
        this.totalPages = data.pagination?.totalPages || 1;

        this.$emit("unread-count-updated", this.unreadCount);
      } catch (error) {
        console.error("Помилка завантаження сповіщень:", error);

        this.error =
          error.response?.data?.message ||
          "Не вдалося завантажити сповіщення. Спробуйте ще раз.";
      } finally {
        this.loading = false;
      }
    },

    // Завантаження наступної сторінки
    async loadMore() {
      if (this.loadingMore || this.currentPage >= this.totalPages) {
        return;
      }

      this.loadingMore = true;

      try {
        const nextPage = this.currentPage + 1;
        const response = await getNotifications(nextPage, this.limit);
        const data = response.data;

        this.notifications = [
          ...this.notifications,
          ...(data.notifications || []),
        ];

        this.currentPage = data.pagination?.page || nextPage;
        this.totalPages = data.pagination?.totalPages || this.totalPages;
        this.unreadCount = data.unreadCount ?? this.unreadCount;

        this.$emit("unread-count-updated", this.unreadCount);
      } catch (error) {
        console.error("Помилка завантаження наступної сторінки:", error);

        this.error =
          error.response?.data?.message ||
          "Не вдалося завантажити наступні сповіщення.";
      } finally {
        this.loadingMore = false;
      }
    },

    // Позначити одне сповіщення прочитаним
    async markAsRead(notification) {
      if (notification.isRead) {
        return;
      }

      try {
        await markNotificationAsRead(notification._id);

        notification.isRead = true;
        this.unreadCount = Math.max(0, this.unreadCount - 1);

        this.$emit("unread-count-updated", this.unreadCount);
      } catch (error) {
        console.error("Помилка прочитання сповіщення:", error);

        this.error =
          error.response?.data?.message ||
          "Не вдалося позначити сповіщення прочитаним.";
      }
    },

    // Позначити всі сповіщення прочитаними
    async markAllAsRead() {
      if (this.markingAll || this.unreadCount === 0) {
        return;
      }

      this.markingAll = true;
      this.error = "";

      try {
        await markAllNotificationsAsRead();

        this.notifications = this.notifications.map((notification) => ({
          ...notification,
          isRead: true,
        }));

        this.unreadCount = 0;

        this.$emit("unread-count-updated", 0);
      } catch (error) {
        console.error("Помилка прочитання всіх сповіщень:", error);

        this.error =
          error.response?.data?.message ||
          "Не вдалося позначити всі сповіщення прочитаними.";
      } finally {
        this.markingAll = false;
      }
    },

    // Форматування дати
    formatDate(date) {
      if (!date) return "";

      return new Intl.DateTimeFormat("uk-UA", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(date));
    },
  },
};
</script>

<style lang="scss" scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1001;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.notification-modal {
  position: relative;
  width: 100%;
  max-width: 850px;
  max-height: 85vh;
  overflow-y: auto;
  padding: 30px;
  background: #fff;
  border-radius: 16px;
  box-sizing: border-box;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding-right: 35px;
  margin-bottom: 15px;
}

.modal-title {
  margin: 0;
  font-size: 22px;
  font-weight: 500;
}

.close-btn {
  position: absolute;
  top: 12px;
  right: 18px;
  border: none;
  background: transparent;
  font-size: 28px;
  cursor: pointer;
}

.read-all-btn {
  padding: 9px 14px;
  border: none;
  border-radius: 8px;
  background: #efe7c0;
  color: #111;
  font-family: e-Ukraine, sans-serif;
  font-size: 12px;
  cursor: pointer;
  transition: 0.2s;
}

.read-all-btn:hover {
  background: #e4d9a9;
}

.read-all-btn:disabled,
.load-more-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.notification-count {
  margin-bottom: 18px;
  color: #777;
  font-size: 12px;
}

.notifications-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notification-card {
  padding: 18px;
  border-radius: 12px;
  background: #f0f0f0;
  cursor: pointer;
  transition: background 0.2s;
  overflow-wrap: anywhere;
}

.notification-card--unread {
  background: #fff;
  border: 1px solid #e6e0c8;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.notification-card:hover {
  background: #f7f3e6;
}

.notification-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.notification-card__title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.unread-indicator {
  width: 9px;
  height: 9px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #d6aa32;
}

.notification-card__message {
  margin: 12px 0;
  font-size: 13px;
  line-height: 1.6;
  color: #444;
}

.notification-card__footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.notification-date {
  color: #888;
  font-size: 11px;
}

.read-status {
  color: #777;
  font-size: 11px;
}

.check-icon {
  color: #42a85f;
  font-weight: bold;
}

.unread-status {
  color: #a17c1e;
  font-size: 11px;
}

.load-more-btn,
.retry-btn {
  display: block;
  margin: 15px auto 0;
  padding: 10px 18px;
  border: none;
  border-radius: 8px;
  background: #efe7c0;
  font-family: e-Ukraine, sans-serif;
  font-size: 12px;
  cursor: pointer;
}

.status-message,
.empty-state {
  padding: 45px 15px;
  text-align: center;
  color: #777;
  font-size: 13px;
}

.error-message {
  color: #c0392b;
}

.empty-icon {
  margin-bottom: 12px;
  font-size: 35px;
}

@media (max-width: 600px) {
  .modal-overlay {
    padding: 10px;
  }

  .notification-modal {
    padding: 22px 16px;
    max-height: 90vh;
  }

  .modal-header {
    align-items: flex-start;
    flex-direction: column;
    padding-right: 30px;
  }

  .modal-title {
    font-size: 19px;
  }

  .notification-card {
    padding: 14px;
  }

  .notification-card__title {
    font-size: 13px;
  }

  .notification-card__message {
    font-size: 12px;
  }
}
</style>
