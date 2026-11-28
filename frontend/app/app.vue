<script setup lang="ts">
import {useApi} from "#imports";

const api = useApi()
const {getToken} = useToken()
const token = getToken()
if (token) {
  api.auth.me()
}

</script>
<template>
  <div>
    <ProfileBox/>


    <NuxtPage/>
  </div>
</template>

<style>
#teleports {
  display: flex;
  justify-content: center;
}
</style>