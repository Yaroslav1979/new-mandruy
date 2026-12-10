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

    <ContactsUs />

    <SocialNet />
  </main>
</template>

<script>
import PlaceFormModal from "../components/shared/PlaceFormModal.vue";
import HeaderAllPages from "../components/shared/HeaderAllPages.vue";
import SocialNet from "../components/shared/SocialNet.vue";
import ContactsUs from "../components/shared/ContactsUs.vue";

export default {
  name: "ContactPage",

  components: {
    HeaderAllPages,
    ContactsUs,
    PlaceFormModal,
    SocialNet,
  },

  data() {
    return {
      isModalOpen: false,

      editingPlace: null,
    };
  },

  methods: {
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
    handleNewPlace() {
      // Повідомлення про успіх відображає PlaceFormModal
    },

    // Успішне оновлення або відправлення змін на модерацію
    handlePlaceUpdated() {
      // Повідомлення про успіх відображає PlaceFormModal
    },

    // Закриття модального вікна та очищення стану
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
