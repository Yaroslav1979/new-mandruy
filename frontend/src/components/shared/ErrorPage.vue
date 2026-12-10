<template>
  <main class="error-page">
    <h1>404</h1>
    <p>Сторінку не знайдено</p>
    <router-link to="/">На головну</router-link>
  </main>
</template>

<script>
export default {
  name: "ErrorPage",
};
</script>

<style lang="scss" scoped>
.error {
  &__title {
    font-size: 60px;
    text-align: center;
  }
}
</style>
