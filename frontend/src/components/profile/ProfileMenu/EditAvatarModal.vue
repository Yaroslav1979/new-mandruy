<template>
  <div class="avatar-overlay" @click.self="$emit('close')">
    <div class="avatar-modal">
      <button class="close-btn" @click="$emit('close')" :disabled="loading">
        ×
      </button>

      <h3>Зміна аватара</h3>

      <div class="avatar-preview">
        <img v-if="preview" :src="preview" alt="Попередній перегляд аватара" />

        <div v-else class="avatar-placeholder">
          {{ userInitial }}
        </div>
      </div>

      <label class="select-btn">
        Вибрати фотографію
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          @change="handleFile"
          hidden
          :disabled="loading"
        />
      </label>

      <p v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </p>

      <button
        class="save-btn"
        :disabled="!selectedFile || loading"
        @click="saveAvatar"
      >
        {{ loading ? "Завантаження..." : "Зберегти аватар" }}
      </button>

      <button class="cancel-btn" @click="$emit('close')" :disabled="loading">
        Скасувати
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from "vue";
import { useStore } from "vuex";

/* global defineEmits */

const emit = defineEmits(["close", "success"]);

const store = useStore();

const selectedFile = ref(null);
const preview = ref("");
const loading = ref(false);
const errorMessage = ref("");

const userInitial = computed(() => {
  return store.getters["auth/user"]?.name?.[0]?.toUpperCase() || "";
});

const handleFile = (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  errorMessage.value = "";

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    errorMessage.value = "Оберіть зображення JPEG, PNG або WEBP";
    event.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    errorMessage.value = "Розмір фотографії не повинен перевищувати 5 МБ";
    event.target.value = "";
    return;
  }

  if (preview.value) {
    URL.revokeObjectURL(preview.value);
  }

  selectedFile.value = file;
  preview.value = URL.createObjectURL(file);
};

const saveAvatar = async () => {
  if (!selectedFile.value || loading.value) return;

  loading.value = true;
  errorMessage.value = "";

  try {
    const formData = new FormData();

    formData.append("avatar", selectedFile.value);

    const data = await store.dispatch("auth/changeAvatar", formData);

    emit("success", data.message);
    emit("close");
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || "Не вдалося змінити аватар";
  } finally {
    loading.value = false;
  }
};

onBeforeUnmount(() => {
  if (preview.value) {
    URL.revokeObjectURL(preview.value);
  }
});
</script>

<style scoped>
.avatar-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px;
}

.avatar-modal {
  position: relative;
  width: 350px;
  max-width: 100%;
  padding: 30px 20px;
  background: #fff;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  box-sizing: border-box;
}

.avatar-modal h3 {
  font-size: 18px;
  font-weight: 500;
  margin: 0;
}

.close-btn {
  position: absolute;
  top: 10px;
  right: 12px;
  border: none;
  background: transparent;
  font-size: 28px;
  cursor: pointer;
}

.avatar-preview {
  width: 130px;
  height: 130px;
  border-radius: 50%;
  overflow: hidden;
  background: #007bff;
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 45px;
}

.select-btn,
.save-btn,
.cancel-btn {
  width: 100%;
  padding: 11px;
  border-radius: 20px;
  border: none;
  font-family: e-Ukraine, sans-serif;
  font-size: 13px;
  text-align: center;
  cursor: pointer;
  box-sizing: border-box;
}

.select-btn {
  background: #eee;
  color: #111;
}

.save-btn {
  background: #007bff;
  color: white;
}

.cancel-btn {
  background: transparent;
  color: #555;
}

.save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.error-message {
  color: #d32f2f;
  font-size: 12px;
  text-align: center;
  margin: 0;
}
</style>
