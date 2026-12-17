<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="history-modal">
      <button class="close-btn" @click="$emit('close')">×</button>

      <h2 class="modal-title">Історія активності</h2>

      <!-- Завантаження -->
      <p v-if="loading && activities.length === 0" class="message">
        Завантаження історії активності...
      </p>

      <!-- Помилка -->
      <p v-else-if="error && activities.length === 0" class="message error">
        {{ error }}
      </p>

      <!-- Історія -->
      <template v-else>
        <div v-if="activities.length" class="history-list">
          <div
            v-for="activity in activities"
            :key="activity._id"
            class="history-item"
          >
            <div class="history-icon">
              {{ getActivityIcon(activity.type) }}
            </div>

            <div class="history-content">
              <p class="history-text">
                {{ activity.message }}
              </p>

              <div class="history-date">
                {{ formatDate(activity.createdAt) }}
              </div>
            </div>
          </div>
        </div>

        <!-- Порожня історія -->
        <p v-else class="message">Історія активності поки що порожня.</p>

        <!-- Помилка завантаження наступної сторінки -->
        <p v-if="error && activities.length" class="error load-error">
          {{ error }}
        </p>

        <!-- Показати ще -->
        <button
          v-if="hasMore"
          class="history-btn"
          :disabled="loading"
          @click="fetchHistory"
        >
          {{ loading ? "Завантаження..." : "Показати ще" }}
        </button>

        <!-- Згорнути -->
        <button
          v-else-if="activities.length > initialLimit"
          class="history-btn"
          @click="collapseHistory"
        >
          Згорнути
        </button>
      </template>
    </div>
  </div>
</template>

<script>
import axiosInstance from "../../../utils/axios.js";

export default {
  name: "HistoryModal",

  emits: ["close"],

  data() {
    return {
      activities: [],

      currentPage: 1,
      limit: 20,
      initialLimit: 20,

      hasMore: false,

      loading: false,
      error: "",
    };
  },

  mounted() {
    this.fetchHistory();
  },

  methods: {
    async fetchHistory() {
      if (this.loading || (!this.hasMore && this.activities.length > 0)) {
        return;
      }

      this.loading = true;
      this.error = "";

      try {
        const response = await axiosInstance.get("/auth/activity", {
          params: {
            page: this.currentPage,
            limit: this.limit,
          },
        });

        const data = response.data;

        this.activities = [...this.activities, ...data.activities];

        this.currentPage = data.currentPage + 1;
        this.hasMore = data.hasMore;
      } catch (error) {
        console.error("Помилка завантаження історії:", error);

        this.error =
          error.response?.data?.message ||
          "Не вдалося завантажити історію активності.";
      } finally {
        this.loading = false;
      }
    },

    collapseHistory() {
      this.activities = this.activities.slice(0, this.initialLimit);

      // Повертаємо можливість повторного завантаження
      this.currentPage = 2;
      this.hasMore = this.activities.length < this.total;
      this.error = "";
    },

    getActivityIcon(type) {
      const icons = {
        REGISTER: "👤",
        LOGIN: "🔑",
        LOGOUT: "🚪",

        PASSWORD_CHANGE: "🔒",
        NAME_CHANGE: "✏️",
        AVATAR_CHANGE: "🖼️",

        PLACE_CREATE: "📍",
        PLACE_PUBLISHED: "✅",
        PLACE_EDIT: "📝",
        PLACE_CHANGES_PUBLISHED: "🎉",
        PLACE_DELETE: "🗑️",

        FAVORITE_ADD: "❤️",
        FAVORITE_REMOVE: "💔",

        REVIEW_CREATE: "⭐",
        REVIEW_EDIT: "✍️",
        REVIEW_DELETE: "🗑️",
      };

      return icons[type] || "📋";
    },

    formatDate(date) {
      if (!date) return "";

      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) {
        return "";
      }

      return new Intl.DateTimeFormat("uk-UA", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(parsedDate);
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

.history-modal {
  position: relative;
  width: 100%;
  max-width: 850px;
  max-height: 85vh;
  overflow-y: auto;
  padding: 30px;
  background: #fff;
  border-radius: 16px;
}

.modal-title {
  margin: 0 35px 25px 0;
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

.message {
  text-align: center;
  padding: 25px 0;
  color: #666;
}

.error {
  color: #c62828;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-item {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 16px;
  background: #f5f5f5;
  border-radius: 12px;
}

.history-icon {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 50%;
  font-size: 19px;
}

.history-content {
  flex: 1;
  min-width: 0;
}

.history-text {
  margin: 0 0 8px;
  font-size: 15px;
  line-height: 1.5;
  color: #333;
}

.history-date {
  font-size: 12px;
  color: #888;
}

.history-btn {
  display: block;
  margin: 20px auto 0;
  padding: 10px 25px;
  border: none;
  border-radius: 8px;
  background: #d8cba0;
  color: #333;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}

.history-btn:hover {
  background: #c9b77f;
}

.history-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.load-error {
  text-align: center;
  margin-top: 12px;
}

@media (max-width: 600px) {
  .history-modal {
    padding: 25px 12px;
  }

  .history-item {
    gap: 10px;
    padding: 12px;
  }

  .history-icon {
    width: 32px;
    height: 32px;
    font-size: 16px;
  }

  .history-text {
    font-size: 14px;
  }
}
</style>
