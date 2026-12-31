<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <Container class="profile">
      <div class="profile-modal" @click.stop>
        <Title class="profile-modal__title">
          <div class="header-top__avatar-circle">
            <img
              v-if="user?.avatar"
              :src="user.avatar"
              alt="Аватар користувача"
            />
            <span v-else>
              {{ userInitial }}
            </span>
          </div>

          <div class="profile-modal__user-info">
            {{ user.name }}
            <p class="profile-modal__title--sub">
              {{ user.email }}
            </p>
          </div>
        </Title>

        <div class="profile-item">
          <span>Змінити аватар</span>
          <EditIcon @click="showEditAvatarModal = true" />
        </div>

        <div class="profile-item">
          <span>Змінити ім'я/нікнейм</span>
          <EditIcon @click="showEditNameModal = true" />
        </div>

        <div class="profile-item">
          <span>Змінити пароль</span>
          <EditIcon @click="showEditPasswordModal = true" />
        </div>

        <div class="profile-item" @click="showMyPlacesModal = true">
          <span>Мої місця</span>
        </div>

        <div class="profile-item" @click="showFavoritesModal = true">
          <span>Обрані</span>
        </div>

        <div class="profile-item" @click="showHistoryModal = true">
          <span>Історія активності</span>
        </div>

        <!-- Сповіщення з лічильником -->
        <div class="profile-item" @click="openNotificationModal">
          <span>Сповіщення</span>

          <span v-if="unreadCount > 0" class="notification-badge">
            {{ unreadCount > 99 ? "99+" : unreadCount }}
          </span>
        </div>

        <button class="logout-btn" @click="logoutAndClose">
          Вихід з акаунту
        </button>

        <button class="close-btn" @click="$emit('close')">×</button>

        <EditAvatarModal
          v-if="showEditAvatarModal"
          @close="showEditAvatarModal = false"
          @success="showSuccess('Аватар змінено успішно')"
        />

        <EditNameModal
          v-if="showEditNameModal"
          @close="showEditNameModal = false"
          @success="showSuccess('Ваше ім`я/нік змінено успішно')"
        />

        <EditPasswordModal
          v-if="showEditPasswordModal"
          @close="showEditPasswordModal = false"
          @success="showSuccess('Пароль змінено успішно')"
        />

        <MyPlacesModal
          v-if="showMyPlacesModal"
          @close="showMyPlacesModal = false"
          @edit-place="handleEditPlace"
        />

        <FavoritesModal
          v-if="showFavoritesModal"
          @close="showFavoritesModal = false"
        />

        <HistoryModal
          v-if="showHistoryModal"
          @close="showHistoryModal = false"
        />

        <NotificationModal
          v-if="showNotificationModal"
          @close="showNotificationModal = false"
          @unread-count-updated="updateUnreadCount"
        />

        <SuccessModal
          v-if="showSuccessModal"
          :message="successMessage"
          @close="showSuccessModal = false"
        />
      </div>
    </Container>
  </div>
</template>

<script>
import Title from "../shared/MainTitle.vue";
import Container from "../auth/AuthContainer.vue";
import EditAvatarModal from "../profile/ProfileMenu/EditAvatarModal.vue";
import EditNameModal from "../profile/ProfileMenu/EditNameModal.vue";
import EditPasswordModal from "../profile/ProfileMenu/EditPasswordModal.vue";
import EditIcon from "../profile/ProfileMenu/EditIcon.vue";
import SuccessModal from "../shared/SuccessModal.vue";

import MyPlacesModal from "../profile/ProfileMenu/MyPlacesModal.vue";
import FavoritesModal from "../profile/ProfileMenu/FavoritesModal.vue";
import HistoryModal from "../profile/ProfileMenu/HistoryModal.vue";
import NotificationModal from "../profile/ProfileMenu/NotificationModal.vue";

import { getUnreadCount } from "../../services/notification.service";

export default {
  name: "ProfileModal",

  props: ["user"],

  emits: ["close", "logout", "edit-place"],

  components: {
    EditAvatarModal,
    EditNameModal,
    EditPasswordModal,
    EditIcon,
    SuccessModal,
    MyPlacesModal,
    FavoritesModal,
    HistoryModal,
    Title,
    Container,
    NotificationModal,
  },

  data() {
    return {
      showEditAvatarModal: false,
      showEditNameModal: false,
      showEditPasswordModal: false,
      showMyPlacesModal: false,
      showFavoritesModal: false,
      showHistoryModal: false,
      showSuccessModal: false,
      showNotificationModal: false,

      unreadCount: 0,

      successMessage: "",
    };
  },

  computed: {
    userInitial() {
      return this.user?.name?.[0]?.toUpperCase() || "";
    },
  },

  created() {
    this.fetchUnreadCount();
  },

  methods: {
    // Отримати кількість непрочитаних сповіщень
    async fetchUnreadCount() {
      try {
        const response = await getUnreadCount();

        this.unreadCount = response.data.unreadCount || 0;
      } catch (error) {
        console.error(
          "Помилка отримання кількості непрочитаних сповіщень:",
          error,
        );
      }
    },

    // Відкрити сповіщення
    async openNotificationModal() {
      await this.fetchUnreadCount();
      this.showNotificationModal = true;
    },

    // Оновити лічильник після змін у NotificationModal
    updateUnreadCount(count) {
      this.unreadCount = count;
    },

    logoutAndClose() {
      this.$emit("logout");
      this.$emit("close");
    },

    showSuccess(message) {
      this.successMessage = message;

      this.showEditAvatarModal = false;
      this.showEditNameModal = false;
      this.showEditPasswordModal = false;

      this.showSuccessModal = true;
    },

    handleEditPlace(place) {
      this.showMyPlacesModal = false;
      this.$emit("edit-place", place);
    },
  },
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 80px 20px 20px;
  box-sizing: border-box;
}

.profile {
  display: flex;
  width: 350px;
  max-width: 100%;
  max-height: calc(100dvh - 100px);
  border-radius: 20px;
  overflow-y: auto;
  box-sizing: border-box;
}

.profile-modal {
  position: relative;
  width: 100%;
  min-width: 0;
  padding: 20px;
  background-color: #fff;
  border-radius: 20px;
  box-sizing: border-box;
}

.header-top__avatar-circle {
  width: 50px;
  height: 50px;
  flex-shrink: 0;
  background: #007bff;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-modal__title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 12px;
  margin: 20px 0;
  min-width: 0;
}

.profile-modal__user-info {
  min-width: 0;
  overflow-wrap: anywhere;
}

.profile-modal__title--sub {
  font-size: 12px;
  margin-top: 8px;
  font-weight: 400;
  overflow-wrap: anywhere;
}

.profile-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin: 16px 0;
  width: 100%;
  border-bottom: 1px solid #111;
  padding-bottom: 8px;
  box-sizing: border-box;
  cursor: pointer;
}

.profile-item:hover {
  opacity: 0.7;
}

/* Лічильник непрочитаних сповіщень */
.notification-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  box-sizing: border-box;
  border-radius: 50px;
  background-color: #d6aa32;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  flex-shrink: 0;
}

.logout-btn {
  display: flex;
  justify-content: center;
  width: 100%;
  font-family: e-Ukraine, sans-serif;
  background: transparent;
  color: #111;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  padding: 8px;
  margin-top: 20px;
  cursor: pointer;
}

.logout-btn:hover {
  opacity: 0.7;
}

.close-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background: transparent;
  border: none;
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
}

.close-btn:hover {
  font-weight: bold;
}

.header-top__avatar-circle {
  overflow: hidden;
}

.header-top__avatar-circle img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

/* Планшети */
@media (max-width: 900px) {
  .modal-overlay {
    padding: 75px 16px 16px;
  }

  .profile {
    width: 330px;
  }
}

/* Смартфони */
@media (max-width: 750px) {
  .modal-overlay {
    padding: 68px 10px 10px;
  }

  .profile {
    width: min(330px, calc(100vw - 20px));
    max-height: calc(100dvh - 80px);
  }

  .profile-modal {
    padding: 16px;
  }

  .profile-modal__title {
    gap: 10px;
    margin: 18px 0;
  }

  .header-top__avatar-circle {
    width: 44px;
    height: 44px;
  }

  .profile-item {
    margin: 14px 0;
    font-size: 13px;
  }

  .logout-btn {
    font-size: 13px;
  }
}
</style>
