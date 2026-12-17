<template>
  <div class="head">
    <HeaderAllPages @openAddModal="openAddModal" @edit-place="openEditModal" />
  </div>

  <main class="place-page">
    <PlaceFormModal
      :visible="isModalOpen"
      :place-to-edit="editingPlace"
      @close="closeModal"
      @added="handleNewPlace"
      @updated="handlePlaceUpdated"
    />

    <SectionWithHeaderSpacer>
      <PlacesFilterForm class="places-filter" @submit="filter" />

      <p v-if="!filteredPlaces.length">Нічого не знайдено</p>

      <PlacesList v-else :items="visiblePlaces">
        <template v-slot:place="{ place }">
          <PlacesItem
            :key="place._id"
            :id="place._id"
            :descr="place.descr"
            :rating="place.rating"
            :imgSrc="place.imgUrls"
            :title="place.title"
            :is-favorite="favoriteIds.includes(place._id)"
            @toggle-favorite="toggleFavorite"
          />
        </template>
      </PlacesList>

      <div v-if="filteredPlaces.length > 10" class="places-pagination">
        <button
          v-if="visiblePlaces.length < filteredPlaces.length"
          class="places-pagination__button"
          type="button"
          @click="showMore"
        >
          Показати більше
        </button>

        <button
          v-else
          class="places-pagination__button"
          type="button"
          @click="collapsePlaces"
        >
          Згорнути
        </button>
      </div>
    </SectionWithHeaderSpacer>
  </main>
</template>

<script>
import SectionWithHeaderSpacer from "../components/shared/SectionWithHeaderSpacer.vue";
import PlaceFormModal from "../components/shared/PlaceFormModal.vue";
import HeaderAllPages from "../components/shared/HeaderAllPages.vue";
import PlacesList from "../components/place/PlacesList.vue";
import PlacesItem from "../components/place/PlacesItem.vue";
import PlacesFilterForm from "../components/place/PlaceFilterForm.vue";
import axiosInstance from "../utils/axios.js";

export default {
  name: "SearchPlacePage",

  components: {
    HeaderAllPages,
    SectionWithHeaderSpacer,
    PlaceFormModal,
    PlacesList,
    PlacesItem,
    PlacesFilterForm,
  },

  data() {
    return {
      places: [],

      isModalOpen: false,
      editingPlace: null,

      displayedCount: 10,

      favoriteIds: [],
      favoriteRequests: [],

      filters: {
        title: "",
        region: "",
        categoryIds: [],
        sortBy: "",
      },
    };
  },

  computed: {
    filteredPlaces() {
      let result = this.filterByRegionName(this.places);
      result = this.filterByTitle(result);
      result = this.filterByCategory(result);

      if (this.filters.sortBy === "title") {
        result = this.sortPlacesByTitle(result);
      }

      return result;
    },

    visiblePlaces() {
      return this.filteredPlaces.slice(0, this.displayedCount);
    },
  },

  async created() {
    await this.fetchPlaces();
    await this.fetchFavorites();
  },

  methods: {
    // =========================
    // ЗАВАНТАЖЕННЯ МІСЦЬ
    // =========================

    async fetchPlaces() {
      try {
        const response = await axiosInstance.get("/places/approved");
        this.places = response.data;
      } catch (error) {
        console.error("Помилка при завантаженні місць:", error);
      }
    },

    // =========================
    // ЗАВАНТАЖЕННЯ ОБРАНОГО
    // =========================

    async fetchFavorites() {
      // Якщо користувач не авторизований, обране не завантажуємо
      if (!localStorage.getItem("token")) {
        this.favoriteIds = [];
        return;
      }

      try {
        const response = await axiosInstance.get("/places/favorites");

        const favorites = Array.isArray(response.data)
          ? response.data
          : response.data.favorites || [];

        this.favoriteIds = favorites
          .map((favorite) => {
            // Підтримуємо як Favorite з populated placeId,
            // так і безпосередньо масив місць
            const place = favorite.placeId || favorite.place || favorite;

            return place?._id ? String(place._id) : null;
          })
          .filter(Boolean);
      } catch (error) {
        console.error("Помилка при завантаженні обраного:", error);
      }
    },

    // =========================
    // ДОДАВАННЯ / ВИДАЛЕННЯ ОБРАНОГО
    // =========================

    async toggleFavorite(placeId) {
      const id = String(placeId);

      // Не дозволяємо повторні запити для одного місця
      if (this.favoriteRequests.includes(id)) {
        return;
      }

      // Перевіряємо авторизацію
      if (!localStorage.getItem("token")) {
        alert("Щоб додавати місця в обране, увійдіть у свій акаунт.");
        return;
      }

      const isFavorite = this.favoriteIds.includes(id);

      this.favoriteRequests.push(id);

      try {
        if (isFavorite) {
          await axiosInstance.delete(`/places/${id}/favorite`);

          this.favoriteIds = this.favoriteIds.filter(
            (favoriteId) => favoriteId !== id,
          );
        } else {
          await axiosInstance.post(`/places/${id}/favorite`);

          this.favoriteIds.push(id);
        }
      } catch (error) {
        console.error("Помилка зміни обраного:", error);

        if (error.response?.status === 401) {
          alert("Ваша сесія завершилася. Увійдіть в акаунт повторно.");
        } else if (error.response?.status === 403) {
          alert("У вас немає дозволу виконати цю дію.");
        } else {
          alert("Не вдалося змінити список обраного.");
        }
      } finally {
        this.favoriteRequests = this.favoriteRequests.filter(
          (requestId) => requestId !== id,
        );
      }
    },

    // =========================
    // ФІЛЬТРАЦІЯ
    // =========================

    filter({ region, title, categoryIds, sortBy }) {
      if (region !== undefined) this.filters.region = region;
      if (title !== undefined) this.filters.title = title;

      if (Array.isArray(categoryIds)) {
        this.filters.categoryIds = categoryIds;
      }

      if (sortBy !== undefined) this.filters.sortBy = sortBy;

      this.displayedCount = 10;
    },

    filterByRegionName(places) {
      if (!this.filters.region) return places;

      return places.filter(
        (place) =>
          place.location?.region &&
          place.location.region === this.filters.region,
      );
    },

    filterByTitle(places) {
      if (!this.filters.title) return places;

      return places.filter((place) =>
        place.title.toLowerCase().includes(this.filters.title.toLowerCase()),
      );
    },

    filterByCategory(places) {
      if (!this.filters.categoryIds.length) return places;

      return places.filter(
        (place) =>
          Array.isArray(place.categoryIds) &&
          place.categoryIds.some((cat) =>
            this.filters.categoryIds.includes(cat),
          ),
      );
    },

    sortPlacesByTitle(places) {
      return [...places].sort((a, b) => a.title.localeCompare(b.title));
    },

    // =========================
    // ПАГІНАЦІЯ
    // =========================

    showMore() {
      this.displayedCount += 10;
    },

    collapsePlaces() {
      this.displayedCount = 10;
    },

    // =========================
    // РЕДАГУВАННЯ АВТОРОМ СВОГО МІСЦЯ
    // =========================

    openAddModal() {
      this.editingPlace = null;
      this.isModalOpen = true;
    },

    openEditModal(place) {
      this.editingPlace = { ...place };
      this.isModalOpen = true;
    },

    handlePlaceUpdated(updatedPlace) {
      if (!updatedPlace?._id) return;

      const index = this.places.findIndex(
        (place) => place._id === updatedPlace._id,
      );

      if (index !== -1) {
        this.places.splice(index, 1, updatedPlace);
      }
    },

    // =========================
    // ДОДАВАННЯ МІСЦЯ
    // =========================

    handleNewPlace(response) {
      const newPlace = response?.place || response;

      if (newPlace?._id) {
        this.places.unshift(newPlace);
      }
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

<style lang="scss" scoped>
.head {
  background-color: #111;
}

.place-page {
  &__content {
    display: flex;
    align-items: flex-start;
  }

  &__additional-info {
    margin-left: 30px;
    max-width: 350px;
    flex-grow: 0;
    flex-shrink: 1;
  }

  .places-pagination {
    display: flex;
    justify-content: center;
    margin-top: 30px;
    padding-bottom: 30px;

    &__button {
      padding: 12px 30px;
      border: none;
      border-radius: 6px;
      background-color: #111;
      color: #fff;
      font-family: e-Ukraine, sans-serif;
      font-size: 16px;
      cursor: pointer;
      transition: opacity 0.2s;

      &:hover {
        opacity: 0.8;
      }
    }
  }
}
</style>
