<template>
  <MainHeader @openAddModal="openAddModal" @edit-place="handleEditPlace" />

  <PlaceFormModal
    :visible="isModalOpen"
    :place-to-edit="editingPlace"
    @close="closeModal"
    @added="handleNewPlace"
    @updated="handlePlaceUpdated"
  />

  <main class="homepage">
    <SectionWithHeaderSpacer>
      <AboutService />
    </SectionWithHeaderSpacer>

    <MainQuastions />
  </main>
</template>

<script>
import MainHeader from "../components/shared/MainHeader.vue";
import PlaceFormModal from "../components/shared/PlaceFormModal.vue";
import AboutService from "../components/shared/AboutService.vue";
import SectionWithHeaderSpacer from "../components/shared/SectionWithHeaderSpacer.vue";
import MainQuastions from "../components/questions/MainQuastions.vue";

export default {
  name: "HomePage",

  components: {
    MainHeader,
    PlaceFormModal,
    AboutService,
    MainQuastions,
    SectionWithHeaderSpacer,
  },

  data() {
    return {
      isModalOpen: false,
      editingPlace: null,
    };
  },

  methods: {
    // =========================
    // ВІДКРИТТЯ ФОРМИ ДОДАВАННЯ
    // =========================

    openAddModal() {
      this.editingPlace = null;
      this.isModalOpen = true;
    },

    // =========================
    // ВІДКРИТТЯ ФОРМИ РЕДАГУВАННЯ
    // =========================

    handleEditPlace(place) {
      this.editingPlace = place;
      this.isModalOpen = true;
    },

    // =========================
    // УСПІШНЕ ДОДАВАННЯ МІСЦЯ
    // =========================

    handleNewPlace(response) {
      // HomePage не відображає список місць,
      // тому додаткових дій після додавання не потрібно.
      console.log("Місце успішно додано:", response);
    },

    // =========================
    // УСПІШНЕ РЕДАГУВАННЯ МІСЦЯ
    // =========================

    handlePlaceUpdated(updatedPlace) {
      // HomePage не відображає список місць,
      // тому додаткових дій після редагування не потрібно.
      console.log("Місце успішно відредаговано:", updatedPlace);
    },

    // =========================
    // ЗАКРИТТЯ МОДАЛЬНОГО ВІКНА
    // =========================

    closeModal() {
      this.isModalOpen = false;
      this.editingPlace = null;
    },
  },
};
</script>

<style scoped></style>
