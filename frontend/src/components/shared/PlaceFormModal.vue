<template>
  <div v-if="visible" class="modal-overlay" @click.self="closeModal">
    <div class="modal-content">
      <template v-if="!isSuccess">
        <AddPlaceForm
          :place-to-edit="placeToEdit"
          @added="handleNewPlace"
          @updated="handlePlaceUpdated"
          @close="closeModal"
        />
      </template>

      <template v-else>
        <div class="success-message">
          <p>
            {{
              placeToEdit
                ? "Зміни успішно збережено!"
                : "Місце успішно надіслано адміністратору на погодження. Очікуйте на повідомлення про результат"
            }}
          </p>

          <button @click="closeModal">Добре</button>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import AddPlaceForm from "./AddPlaceForm.vue";

export default {
  name: "PlaceFormModal",

  components: {
    AddPlaceForm,
  },

  props: {
    visible: {
      type: Boolean,
      default: false,
    },

    placeToEdit: {
      type: Object,
      default: null,
    },
  },

  emits: ["close", "added", "updated"],

  data() {
    return {
      isSuccess: false,
    };
  },

  watch: {
    visible(newValue) {
      if (newValue) {
        this.isSuccess = false;
      }
    },
  },

  methods: {
    handleNewPlace(response) {
      this.isSuccess = true;
      this.$emit("added", response);
    },

    handlePlaceUpdated(updatedPlace) {
      this.isSuccess = true;
      this.$emit("updated", updatedPlace);
    },

    closeModal() {
      this.isSuccess = false;
      this.$emit("close");
    },
  },
};
</script>

<style lang="scss" scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
  padding: 1rem;
  box-sizing: border-box;
}

.modal-content {
  background: #fff;
  padding: 2rem;
  border-radius: 16px;
  max-width: 1300px;
  width: 100%;
  box-sizing: border-box;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
  overflow-y: auto;
  max-height: 90vh;
}

.success-message {
  text-align: center;
  font-family: e-Ukraine, sans-serif;
  font-size: 18px;
}

.success-message button {
  margin-top: 20px;
  padding: 12px 24px;
  background-color: black;
  color: white;
  border-radius: 5px;
  border: none;
  cursor: pointer;
}

/* =========================
   СМАРТФОН
   ========================= */

@media (max-width: 600px) {
  .modal-content {
    padding: 1rem;
  }
}
</style>
