<script setup lang="ts">
import type {DriverCreate, DriverUpdate} from "~/types";
import {clamp} from "~/utils";
import Toast from "~/components/toast.vue";

const toast = useTemplateRef<InstanceType<typeof Toast>>('toast');

const {isAuthorized} = useToken()


const api = useApi()
const driverCreate = ref<DriverCreate>({
  name: "",
  country: "",
  team: "",
  number: 0,
})
watch(() => driverCreate.value.number, (newVal) => {
  if (newVal === null || newVal === undefined) return;
  driverCreate.value.number = clamp(newVal, 1, 99)
})

const createDriver = async () => {
  const response = await api.drivers.post(driverCreate.value)
  toast.value?.catchApiError(response)
  if (response.raw.ok && response.data) {
    await navigateTo(`/drivers/${response.data.id}`);
  }
}

</script>

<template>
  <div v-if="!isAuthorized" class="main">
    <h1>401: Not authorized</h1>
  </div>
  <div v-else class="main">
    <h1>Creating new driver</h1>
    <form @submit.prevent="createDriver()">
      <table>
        <tbody>
        <tr>
          <td>Name</td>
          <td><input required v-model="driverCreate.name" minlength="1" maxlength="255" type="text"></td>
        </tr>
        <tr>
          <td>Country</td>
          <td><input required v-model="driverCreate.country" type="text"></td>
        </tr>
        <tr>
          <td>Team</td>
          <td><input required v-model="driverCreate.team" minlength="1" maxlength="255" type="text"></td>
        </tr>
        <tr>
          <td>Number</td>
          <td><input required v-model="driverCreate.number" type="number"></td>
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