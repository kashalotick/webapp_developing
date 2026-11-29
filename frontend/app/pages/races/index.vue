<script setup lang="ts">
import type {RaceRead} from "~/types";

const {isAuthorized} = useToken()
const api = useApi()

const races = ref<RaceRead[]>([])
const page = ref(1)
const fetchRaces = async () => {
  const response = await api.races.getAllByPage(page.value)
  if (response.raw.ok && response.data) {
    races.value = response.data
  }
}
const prevPage = () => {
  if (page.value === 1) return
  page.value--
  fetchRaces()
}
const nextPage = () => {
  page.value++
  fetchRaces()
}
fetchRaces()
</script>

<template>
  <div class="main"><h1>Races</h1>
    <button @click="fetchRaces()">Refresh</button>
    <table>
      <thead>
      <tr>
        <th>ID</th>
        <th>Name</th>
        <th>Championship</th>
        <th>Duration</th>
        <th>Track</th>
        <th>Start date</th>
        <th></th>
      </tr>
      </thead>
      <tbody>
      <RaceRow v-for="race in races" :key="race.id" :race="race"/>
      </tbody>
    </table>
    <NuxtLink to="/races/new">
      <button v-if="isAuthorized" class="add">Add new race</button>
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