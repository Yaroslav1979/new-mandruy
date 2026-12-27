<template>
  <div class="header-top" ref="menuContainer">
    <LogoType />

    <!-- Десктопна навігація -->
    <div class="header-top__desktop">
      <div class="header-top__nav-block">
        <router-link
          v-if="isAdmin"
          :to="{ name: 'admin' }"
          class="header-top__nav"
        >
          Для адміна
        </router-link>

        <router-link :to="{ name: 'home' }" class="header-top__nav">
          Про сервіс
        </router-link>

        <router-link :to="{ name: 'SearchPlacePage' }" class="header-top__nav">
          Пошук місць
        </router-link>

        <router-link :to="{ name: 'MapPage' }" class="header-top__nav">
          Мапа
        </router-link>

        <router-link :to="{ name: 'ContactPage' }" class="header-top__nav">
          Контакти
        </router-link>
      </div>

      <div v-if="!isAuthenticated" class="header-top__controls">
        <router-link
          :to="{ name: 'registration-page' }"
          class="header-top__login"
        >
          Реєстрація
        </router-link>

        <span>/</span>

        <router-link :to="{ name: 'login-page' }" class="header-top__login">
          Вхід
        </router-link>
      </div>
    </div>

    <!-- Спільний блок: додати місце, аватар, бургер -->
    <div class="header-top__controls">
      <!-- Кнопка додавання місця на десктопі -->
      <button
        v-if="isAuthenticated"
        class="header-top__add"
        @click="$emit('openAddModal')"
      >
        Додати місце
      </button>

      <!-- Кнопка бургеру -->
      <button
        class="header-top__burger"
        @click="showMenu = !showMenu"
        :aria-expanded="showMenu"
        aria-label="Відкрити меню"
      >
        <img src="../../../src/assets/png/burger-menu-67.png" alt="Меню" />
      </button>

      <!-- Аватар авторизованого користувача -->
      <div v-if="isAuthenticated" class="header-top__user">
        <div class="header-top__avatar-circle" @click="showProfileModal = true">
          <img
            v-if="user?.avatar"
            :src="user.avatar"
            alt="Аватар користувача"
          />
          <span v-else>
            {{ userInitial }}
          </span>
        </div>

        <ProfileModal
          v-if="showProfileModal"
          :user="user"
          @close="showProfileModal = false"
          @logout="handleLogout"
          @edit-place="handleEditPlace"
        />
      </div>
    </div>

    <!-- Мобільне і планшетне меню -->
    <div v-if="showMenu" class="header-top__mobile-menu">
      <router-link
        v-if="isAdmin"
        :to="{ name: 'admin' }"
        class="header-top__mobile-link"
        @click="showMenu = false"
      >
        Адмінсторінка
      </router-link>

      <router-link
        :to="{ name: 'home' }"
        class="header-top__mobile-link"
        @click="showMenu = false"
      >
        Про сервіс
      </router-link>

      <router-link
        :to="{ name: 'SearchPlacePage' }"
        class="header-top__mobile-link"
        @click="showMenu = false"
      >
        Пошук місць
      </router-link>

      <router-link
        :to="{ name: 'MapPage' }"
        class="header-top__mobile-link"
        @click="showMenu = false"
      >
        Мапа
      </router-link>

      <router-link
        :to="{ name: 'ContactPage' }"
        class="header-top__mobile-link"
        @click="showMenu = false"
      >
        Контакти
      </router-link>

      <!-- Додати місце для авторизованого користувача -->
      <button
        v-if="isAuthenticated"
        class="header-top__mobile-add"
        @click="
          $emit('openAddModal');
          showMenu = false;
        "
      >
        Додати місце
      </button>

      <!-- Реєстрація / Вхід -->
      <div v-if="!isAuthenticated" class="header-top__mobile-auth">
        <router-link
          :to="{ name: 'registration-page' }"
          class="header-top__mobile-link"
          @click="showMenu = false"
        >
          Реєстрація
        </router-link>

        <router-link
          :to="{ name: 'login-page' }"
          class="header-top__mobile-link"
          @click="showMenu = false"
        >
          Вхід
        </router-link>
      </div>
    </div>
  </div>
</template>

<script>
import LogoType from "./LogoType";
import ProfileModal from "../profile/ProfileModal.vue";

export default {
  name: "HeaderAllPages",

  components: {
    LogoType,
    ProfileModal,
  },

  emits: ["openAddModal", "edit-place"],

  data() {
    return {
      showProfileModal: false,
      showMenu: false,
    };
  },

  computed: {
    user() {
      return this.$store.state.auth.user;
    },

    isAuthenticated() {
      return !!this.$store.state.auth.token;
    },

    isAdmin() {
      return this.user?.role === "admin";
    },

    userInitial() {
      return this.user?.name?.[0]?.toUpperCase() || "";
    },
  },

  methods: {
    handleLogout() {
      this.$store.dispatch("auth/logout");
      this.showProfileModal = false;
      this.showMenu = false;
      this.$router.push({ name: "home" });
    },

    handleEditPlace(place) {
      this.showProfileModal = false;
      this.$emit("edit-place", place);
    },

    handleClickOutside(event) {
      if (
        this.showMenu &&
        this.$refs.menuContainer &&
        !this.$refs.menuContainer.contains(event.target)
      ) {
        this.showMenu = false;
      }
    },
  },

  mounted() {
    document.addEventListener("click", this.handleClickOutside);
  },

  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
  },
};
</script>

<style lang="scss" scoped>
@import "../../assets/scss/variables.scss";

.header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 30px;
  padding: 16px clamp(20px, 3.5vw, 50px);

  background: #212126;
  position: relative;
  z-index: 1000;

  &__nav {
    display: flex;
    align-items: center;
    justify-content: center;

    width: clamp(90px, 9vw, 140px);
    height: clamp(40px, 3.5vw, 52px);
    padding: 0;

    color: #fff;
    text-align: center;
    font-size: clamp(11px, 1vw, 14px);
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
    font-family: e-Ukraine, sans-serif;
    text-decoration: none;
    padding: 0 clamp(10px, 1vw, 8px);
    border-radius: 30px;
    border: 1.5px solid #fafafa;
    box-shadow: 0px 4px 99px 0px #a7a7ad;
    background-color: #444;
    cursor: pointer;

    &:hover {
      color: bisque;
      border: 2px solid bisque;
      opacity: 80%;
    }
  }

  &__login {
    color: #fff;
    font-family: e-Ukraine, sans-serif;
    text-transform: uppercase;
    font-weight: 600;
    font-size: clamp(10px, 1vw, 14px);

    &:hover {
      color: bisque;
      opacity: 80%;
    }
  }
}

.header-top > .header-top__desktop {
  display: flex;
  flex: 1;
  justify-content: flex-end;
  align-items: center;
  gap: clamp(20px, 3vw, 60px);
  margin-right: 20px;
}

.header-top__nav-block {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: clamp(12px, 1.8vw, 24px);
  margin-left: auto;
}

// Спільний блок кнопки додавання місця та аватара
.header-top__controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  flex-shrink: 0;
}
span {
  color: #fff;
}
// Аватар
.header-top__user {
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-top__avatar-circle {
  width: 32px;
  height: 32px;
  background: #007bff;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &:hover {
    opacity: 0.7;
  }
}

// Кнопка додавання місця
.header-top__add {
  border: 1.5px solid #fafafa;
  border-radius: 30px;
  box-shadow: 0px 4px 99px 0px #a7a7ad;
  font-family: e-Ukraine, sans-serif;
  font-size: clamp(10px, 1vw, 14px);
  font-weight: 500;
  width: clamp(90px, 9vw, 140px);
  height: clamp(40px, 3.5vw, 52px);
  padding: 0 clamp(10px, 1vw, 8px);
  background-color: #6b76ff;
  color: white;
  cursor: pointer;

  &:hover {
    opacity: 80%;
  }
}

// Бургер за замовчуванням прихований
.header-top__burger {
  display: none;

  border: none;
  padding: 0;
  margin: 0;
  background: transparent;
  cursor: pointer;

  img {
    display: block;
    width: 32px;
    height: 32px;
    object-fit: contain;
  }
}

// Мобільне меню
.header-top__mobile-menu {
  display: none;
}
// стилі для аватара в шапці:
.header-top__avatar-circle {
  overflow: hidden;
}

.header-top__avatar-circle img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

// =====================================
// ПЛАНШЕТИ: до 900px
// =====================================
@media (max-width: 900px) {
  .header-top {
    position: relative;
    padding: 12px 20px;
  }

  // Приховуємо десктопну навігацію
  .header-top > .header-top__desktop {
    display: none;
  }

  // Кнопка додавання місця прихована в хедері.
  // Вона залишається доступною всередині бургер-меню.
  .header-top__add {
    display: none;
  }

  // Аватар і бургер поруч
  .header-top__controls {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  // Показуємо бургер
  .header-top__burger {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 10px;
  }

  // Випадаюче меню
  .header-top__mobile-menu {
    position: absolute;
    top: 100%;
    right: 0;
    z-index: 1001;

    display: flex;
    flex-direction: column;
    align-items: stretch;

    min-width: 220px;
    padding: 16px;

    background: #212126;
    border-radius: 0 0 10px 10px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
  }

  .header-top__mobile-link {
    padding: 12px 10px;

    color: #fff;
    font-family: e-Ukraine, sans-serif;
    font-size: 14px;
    font-weight: 500;
    text-decoration: none;

    border-bottom: 1px solid rgba(255, 255, 255, 0.2);

    &:hover {
      color: bisque;
    }
  }

  .header-top__mobile-add {
    margin-top: 10px;
    padding: 12px 10px;

    color: #fff;
    font-family: e-Ukraine, sans-serif;
    font-size: 14px;
    font-weight: 500;

    background: #6b76ff;
    border: none;
    border-radius: 6px;
    cursor: pointer;

    &:hover {
      opacity: 0.8;
    }
  }

  .header-top__mobile-auth {
    display: flex;
    flex-direction: column;
  }
}

// =====================================
// СМАРТФОНИ: до 750px
// =====================================
@media (max-width: 750px) {
  .header-top {
    padding: 12px 16px;
  }

  .header-top__controls {
    gap: 12px;
  }

  .header-top__avatar-circle {
    width: 30px;
    height: 30px;
  }

  .header-top__burger img {
    width: 30px;
    height: 30px;
  }

  .header-top__mobile-menu {
    min-width: 220px;
    max-width: calc(100vw - 20px);
  }
}
</style>
