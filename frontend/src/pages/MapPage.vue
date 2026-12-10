<template>
  <div class="head">
    <HeaderAllPages
      @openAddModal="openAddModal"
      @edit-place="handleEditPlace"
    />
  </div>

  <main>
    <PlaceFormModal
      :visible="isModalOpen"
      :place-to-edit="editingPlace"
      @close="closeModal"
      @added="handleNewPlace"
      @updated="handlePlaceUpdated"
    />

    <ActiveMap :places="places" />
  </main>
</template>

<script>
import PlaceFormModal from "../components/shared/PlaceFormModal.vue";
import HeaderAllPages from "../components/shared/HeaderAllPages.vue";
import ActiveMap from "../components/shared/ActiveMap.vue";
import axios from "axios";

export default {
  name: "MapPage",

  components: {
    HeaderAllPages,
    ActiveMap,
    PlaceFormModal,
  },

  data() {
    return {
      places: [],
      isModalOpen: false,
      editingPlace: null,
    };
  },

  async created() {
    await this.fetchApprovedPlaces();
  },

  methods: {
    // Завантаження затверджених місць для мапи
    async fetchApprovedPlaces() {
      try {
        const response = await axios.get(
          "http://localhost:3000/api/places/approved",
        );

        this.places = response.data;
      } catch (error) {
        console.error("Помилка при завантаженні місць для мапи:", error);
      }
    },

    // Відкриття форми додавання нового місця
    openAddModal() {
      this.editingPlace = null;
      this.isModalOpen = true;
    },

    // Відкриття форми редагування вибраного місця
    handleEditPlace(place) {
      this.editingPlace = place;
      this.isModalOpen = true;
    },

    // Успішне додавання нового місця
    async handleNewPlace() {
      await this.fetchApprovedPlaces();
      this.isSuccess = true;
    },

    // Успішне редагування місця
    async handlePlaceUpdated() {
      await this.fetchApprovedPlaces();
      this.isSuccess = true;
    },

    // Закриття модального вікна
    closeModal() {
      this.isModalOpen = false;
      this.editingPlace = null;
    },
  },
};
</script>

<style lang="scss" scoped>
.head {
  background-color: #111;
}
</style>
