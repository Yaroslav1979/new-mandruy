<template>
  <div class="head">
    <!-- <HeaderAllPages @openAddModal="openAddModal" @edit-place="openEditModal" /> -->
    <HeaderAllPages
      @openAddModal="openAddModal"
      @edit-place="handleEditPlace"
    />
    <!-- <HeaderAllPages @openAddModal="isModalOpen = true" /> -->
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
      <Container>
        <p v-if="isChangesPreview" class="changes-preview-label">
          Попередній перегляд запропонованих змін. Ця версія ще не опублікована.
        </p>
        <div v-if="place" class="place-page__content">
          <PlaceMainInfo
            :place="place"
            :rating="place.rating"
            :show-rating="!isAdminPreview"
          />
          <div class="place-page__additional-info">
            <ReviewsAll
              v-if="!isAdminPreview"
              :reviews="reviewsList"
              :placeId="place._id"
              @review-added="fetchReviews"
            />
          </div>
        </div>
        <div v-else class="place-page__loading">
          <p>Завантаження місця...</p>
        </div>
      </Container>
    </SectionWithHeaderSpacer>
  </main>
</template>

<script>
import { getPlaceById } from "../services/places.service.js";
import { getReviewsByPlaceId } from "../services/reviews.service.js";
import Container from "../components/shared/Container.vue";
import SectionWithHeaderSpacer from "../components/shared/SectionWithHeaderSpacer.vue";
import PlaceMainInfo from "../components/place/PlaceMainInfo.vue";
import HeaderAllPages from "../components/shared/HeaderAllPages.vue";
import ReviewsAll from "../components/reviews/index.vue";
import PlaceFormModal from "../components/shared/PlaceFormModal.vue";
import axiosInstance from "../utils/axios.js";

export default {
  name: "PlacePage",
  components: {
    Container,
    PlaceMainInfo,
    HeaderAllPages,
    ReviewsAll,
    SectionWithHeaderSpacer,
    PlaceFormModal,
  },
  data() {
    return {
      place: null,
      editingPlace: null,
      reviewsList: [], // оголошено для відгуків
      isModalOpen: false, // ДЛЯ МОДАЛКИ
      isChangesPreview: false,
      isAdminPreview: false,
    };
  },

  async created() {
    try {
      console.log("🧭 Route params:", this.$route.params);

      const { id } = this.$route.params;

      // Перевіряємо, чи відкрито режим перегляду запропонованих змін
      this.isChangesPreview = this.$route.query.previewChanges === "true";

      // Визначаємо, чи це адміністративний попередній перегляд
      this.isAdminPreview =
        this.isChangesPreview || this.$route.query.previewNew === "true";

      // Отримуємо основні дані опублікованого місця
      const { data } = await getPlaceById(id);

      let placeData = data;

      // Якщо це перегляд запропонованих змін
      if (this.isChangesPreview) {
        const response = await axiosInstance.get("/places/pending-changes");

        const pendingPlace = response.data.find(
          (item) => String(item._id) === String(id),
        );

        if (!pendingPlace || !pendingPlace.pendingChanges) {
          throw new Error("Запропоновані зміни цього місця не знайдено.");
        }

        // Поєднуємо основний документ із запропонованими змінами
        placeData = {
          ...data,
          ...pendingPlace.pendingChanges,
          _id: data._id,
          rating: data.rating,
        };
      }

      this.place = placeData;

      console.log(
        this.isChangesPreview
          ? "Перегляд запропонованих змін:"
          : "Дані опублікованого місця:",
        this.place,
      );

      // Завантажуємо відгуки лише для звичайного перегляду
      if (!this.isAdminPreview) {
        const { data: reviewsData } = await getReviewsByPlaceId(id);
        this.reviewsList = reviewsData;
      }
    } catch (error) {
      console.error("❌ Помилка при завантаженні даних:", error);
    }
  },

  methods: {
    async fetchReviews() {
      try {
        console.log(
          "Подія review-added отримана! 🔄 Оновлення відгуків та рейтингу...",
        );

        const { id } = this.$route.params;

        const [reviewsResponse, placeResponse] = await Promise.all([
          getReviewsByPlaceId(id),
          getPlaceById(id),
        ]);

        this.reviewsList = reviewsResponse.data;
        this.place = placeResponse.data;

        console.log("Відгуки та рейтинг оновлено:", this.place.rating);
      } catch (err) {
        console.error("❌ Помилка при оновленні відгуків та рейтингу:", err);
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
      // За потреби тут можна виконати додаткові дії після додавання.
    },

    // Успішне редагування місця
    async handlePlaceUpdated() {
      // За потреби тут можна виконати додаткові дії після редагування.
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
  background-color: black;
}

.place-page {
  &__content {
    display: flex;
    align-items: flex-start;
    gap: 30px;
  }

  &__additional-info {
    // width: 30%;
    max-width: 350px;
    flex: 0 0 30%;
  }

  .changes-preview-label {
    padding: 12px 16px;
    margin-bottom: 20px;
    background: #fff3cd;
    border: 1px solid #ffe69c;
    border-radius: 6px;
    color: #664d03;
    font-size: 14px;
  }
}

@media (max-width: 900px) {
  .place-page {
    &__content {
      flex-direction: column;
      align-items: stretch;
      gap: 30px;
    }

    &__additional-info {
      width: 100%;
      max-width: 100%;
      flex: none;
      margin: 0;
    }
  }
}

/* =========================
   СМАРТФОН
   ========================= */

@media (max-width: 600px) {
  .place-page {
    &__content {
      width: 100%;
    }

    &__additional-info {
      width: 100%;
      max-width: 100%;
    }
  }
}
</style>
