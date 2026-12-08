<template>
  <button
    v-bind="attrs"
    :type="type"
    :class="['btn', { 'btn--outlined': outlined }]"
    :disabled="loading || disabled"
    @click="handleClick"
  >
    <div class="btn__inner">
      <CircleLoader v-if="loading" width="24" height="24" class="btn__loader" />

      <span v-else class="btn__content">
        <slot></slot>
      </span>
    </div>
  </button>
</template>

<script>
import CircleLoader from "../loaders/CircleLoader.vue";

export default {
  name: "MainButton",

  components: {
    CircleLoader,
  },

  props: {
    type: {
      type: String,
      default: "button",
    },
    outlined: {
      type: Boolean,
      default: false,
    },
    loading: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },

  inheritAttrs: false,

  emits: ["click"],

  computed: {
    attrs() {
      return Object.fromEntries(
        Object.entries(this.$attrs).filter(([key]) => key !== "onClick"),
      );
    },
  },

  methods: {
    handleClick(event) {
      if (this.loading || this.disabled) return;

      this.$emit("click", event);
    },
  },
};
</script>

<style lang="scss" scoped>
.btn {
  position: relative;
  border: none;
  background-color: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  font-size: 16px;
  transition: all 0.2s ease;
  border-radius: 6px;

  &:hover:not(:disabled) {
    cursor: pointer;
    opacity: 0.8;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  &--outlined {
    background: none;
    border: 1px solid #ff662d;
    color: #ff662d;
  }

  &__inner {
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }

  &__loader {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__content {
    display: inline-block;
  }
}
</style>
