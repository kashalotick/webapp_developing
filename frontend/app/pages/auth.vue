<script setup lang="ts">

import {useToken} from "#imports";
import Toast from "~/components/toast.vue";

const toast = useTemplateRef<InstanceType<typeof Toast>>('toast');
const username = ref("");
const password = ref("");

const {isAuthorized} = useToken()
const api = useApi()


const userPost = computed(() => ({login: username.value, password: password.value}))

const login = async () => {
  const res = await api.auth.login(userPost.value)
  if (res.error) {
    console.log(res.error)
    console.log(userPost)

    toast.value?.open(res.error.message)
  }
}
const register = async () => {
  const res = await api.auth.register(userPost.value)
  if (res.error) {
    toast.value?.error(res.error.message)
  }
}

const handleSubmit = async (e: SubmitEvent) => {
  const action = (e.submitter as HTMLButtonElement)?.name

  const res = action === 'register'
      ? await api.auth.register(userPost.value)
      : await api.auth.login(userPost.value)

  if (res.error) {
    toast.value?.error(res.error.message)
  }
}
</script>

<template>
  <div v-if="isAuthorized" class="form">
    <h1>You are already logged in</h1>
    <NuxtLink to="/">
      <button>Main</button>
    </NuxtLink>
  </div>
  <form v-else class="form" @submit.prevent="handleSubmit">
    <h1>Login / Sign up</h1>
    <label for="username">
      Username
      <input required v-model="username" minlength="2" type="text" id="username"/>
    </label>
    <label for="password">
      Password
      <input required v-model="password" type="password" id="password"/>
    </label>
    <div class="buttons">
      <button type="submit" name="login">Login</button>
      <button type="submit" name="register">Sign up</button>
    </div>
  </form>

  <Toast ref="toast"/>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  max-width: 320px;
  margin: 0 auto;
}

.buttons {
  display: flex;
  gap: 1rem;

  button {
    flex: 1;
  }
}

</style>