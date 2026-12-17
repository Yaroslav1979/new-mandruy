<template>
  <notifications classes="vue-notification" />
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="history-modal">
      <button class="close-btn" @click="$emit('close')">×</button>

      <h2 class="modal-title">Сповіщення</h2>
    </div>
  </div>
</template>

<script>
export default {
  name: "NotificationModal",
};
</script>

<style lang="scss" scoped>
::v-deep .vue-notification {
  padding: 10px;
  margin: 0 5px 5px;
  color: #ffffff;
  background: #44a4fc;
  border-left: 5px solid #187fe7;

  .notification-title {
    font-size: 16px;
    line-height: 1.3;
  }

  .notification-content {
    font-size: 14px;
    margin-top: 5px;
  }

  &.warn {
    background: #ffb648;
    border-left-color: #f48a06;
  }

  &.error {
    background: #e54d42;
    border-left-color: #b82e24;
  }

  &.success {
    background: #68cd86;
    border-left-color: #42a85f;
  }
}

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1001;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.history-modal {
  position: relative;
  width: 100%;
  max-width: 850px;
  max-height: 85vh;
  overflow-y: auto;
  padding: 30px;
  background: #fff;
  border-radius: 16px;
}

.modal-title {
  margin: 0 35px 25px 0;
  font-size: 22px;
  font-weight: 500;
}

.close-btn {
  position: absolute;
  top: 12px;
  right: 18px;
  border: none;
  background: transparent;
  font-size: 28px;
  cursor: pointer;
}
</style>
