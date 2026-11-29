<script setup lang="ts">
import type {RaceCreate} from "~/types";
import Toast from "~/components/toast.vue";

const toast = useTemplateRef<InstanceType<typeof Toast>>('toast');

const {isAuthorized} = useToken()
const api = useApi()

const raceCreate = ref<RaceCreate>({
  championship: "",
  name: "",
  start_date: "",
  duration: "",
  track: "",
})

const createRace = async () => {
  const response = await api.races.post(raceCreate.value)
  toast.value?.catchApiError(response)
  if (response.raw.ok && response.data) {
    await navigateTo(`/races/${response.data.id}`);
  }
}
</script>

<template>
  <div v-if="!isAuthorized" class="main">
    <h1>401: Not authorized</h1>
  </div>
  <div v-else class="main">
    <h1>Creating new race</h1>
    <form @submit.prevent="createRace()">
      <table>
        <tbody>
        <tr>
          <td>Name</td>
          <td><input required v-model="raceCreate.name" minlength="1" maxlength="255" type="text"></td>
        </tr>
        <tr>
          <td>Championship</td>
          <td><input required v-model="raceCreate.championship" minlength="1" maxlength="255" type="text"></td>
        </tr>
        <tr>
          <td>Track</td>
          <td><input required v-model="raceCreate.track" minlength="1" maxlength="255" type="text"></td>
        </tr>
        <tr>
          <td>Start date</td>
          <td><input required v-model="raceCreate.start_date" type="datetime-local"></td>
        </tr>
        <tr>
          <td>Duration</td>
          <td><input required v-model="raceCreate.duration" type="text" placeholder="PT1H30M"></td>
        </tr>
        </tbody>
      </table>
      <button class="add">Create</button>
    </form>
  </div>
  <Toast ref="toast"/>
</template>

<style scoped>
.main {
  gap: 8px;
}

td:nth-child(1) {
  font-weight: bold;
  width: 60px;
}

td {
  padding: 4px;
}
</style>