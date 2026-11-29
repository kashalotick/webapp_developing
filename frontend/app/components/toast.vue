<script setup lang="ts">

const isOpened = ref(false);
const text = ref("")

type ToastColorType = 'red' | 'orange' | 'green' | 'gray';
const toastColor = ref<ToastColorType>('gray')

const error = (message: string) => open(message, 'red')
const warning = (message: string) => open(message, 'orange')
const success = (message: string) => open(message, 'green')
const info = (message: string) => open(message, 'gray')


const catchApiError = <T>(response: ApiResponse<T>) => {
  if (response.error) {
    error(response.error.message)
  }
  if (response.raw.status === 405) {
    error("Method not allowed")
  }
}

const open = (message: string, color: ToastColorType = 'gray') => {
  toastColor.value = color;
  text.value = message;
  isOpened.value = true;
}
const close = () => {
  isOpened.value = false;
}
defineExpose({
  open,
  error,
  warning,
  success,
  info,
  catchApiError
})
</script>

<template>

  <Teleport to="#teleports">
    <div v-if="isOpened" class="toast error">
      {{ text }}
      <button @click="close">OK</button>
    </div>
  </Teleport>
</template>

<style scoped>

.toast {
  --color: v-bind(toastColor);
  position: fixed;
  top: 32px;
  background-color: white;
  border: 2px solid var(--color);
  width: 300px;
  display: flex;
  justify-content: space-between;
  padding: 12px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);


  button {
    border-style: none;
    padding: 4px 8px;
    background-color: var(--color);
    color: white;
    font-weight: 600;

    cursor: pointer;

    &:hover {
      opacity: 0.8;
    }
  }

}
</style>