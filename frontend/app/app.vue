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
  <ApiProcessing/>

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


.delete {
  background-color: red;
  color: white;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;

  &:hover {
    opacity: 0.5;
  }
}

.edit {
  background-color: orange;
  color: white;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  &:hover {
    opacity: 0.5;
  }
}

.add {
  background-color: green;
  color: white;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  &:hover {
    opacity: 0.5;
  }
}

.main {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.flex-horizontal {
  display: flex;
  flex-direction: row;
  gap: 8px;
}
</style>