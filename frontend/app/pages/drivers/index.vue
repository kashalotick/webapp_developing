<script setup lang="ts">
import type {DriverRead} from "~/types";

const {isAuthorized} = useToken()
const api = useApi()

const drivers = ref<DriverRead[]>([])
const page = ref(1)
const fetchDrivers = async () => {
  const response = await api.drivers.getAllByPage(page.value)
  if (response.raw.ok && response.data) {
    drivers.value = response.data
  }
}
const prevPage = () => {
  if (page.value === 1) return
  page.value--
  fetchDrivers()
}
const nextPage = () => {
  page.value++
  fetchDrivers()
}
fetchDrivers()

</script>

<template>
  <div class="main"><h1>Drivers</h1>
    <button @click="fetchDrivers()">Refresh</button>
    <table>
      <thead>
      <tr>
        <th>ID</th>
        <th>Name</th>
        <th>Country</th>
        <th>Team</th>
        <th>Number</th>
        <th>Rating</th>
      </tr>
      </thead>
      <tbody>
      <DriverRow v-for="driver in drivers" :key="driver.id" :driver="driver"/>
      </tbody>
    </table>
    <NuxtLink to="/drivers/new">
      <button v-if="isAuthorized" class="add">Add new driver</button>
    </NuxtLink>

    <div>
      <button @click="prevPage">Prev</button>
      {{ page }}
      <button @click="nextPage">Next</button>
    </div>
  </div>
</template>

<style scoped>
.add {
  margin: 12px;
}
</style>