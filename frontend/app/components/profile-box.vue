<script setup lang="ts">

const { clearToken, isAuthorized} = useToken();
</script>

<template>


<div class="profile-box">
  <NuxtLink to="/races"><button>Races</button></NuxtLink>
  <NuxtLink to="/drivers"><button>Drivers</button></NuxtLink>
<div v-if="isAuthorized" >authorized <button @click="clearToken">Sign out</button></div>
  <div v-else>Not authorized <NuxtLink to="/auth"><button>login / signup</button></NuxtLink></div>
</div>
</template>

<style scoped>
.profile-box {
  display: flex;
  justify-content: end;
  gap: 32px;
}
</style>