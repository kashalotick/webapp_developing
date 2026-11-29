<script setup lang="ts">
import type {DriverRead, DriverReadShort, RaceUpdate} from "~/types";
import Toast from "~/components/toast.vue";

const toast = useTemplateRef<InstanceType<typeof Toast>>('toast');

const apiParams = useRoute().params
const id = Number(apiParams.id)
const api = useApi()

const {isAuthorized} = useToken()

const isEditing = ref(false)

const responseRace = await api.races.get(id)
const race = ref(responseRace.data)
const raceEdit = ref<RaceUpdate>({...race.value})


const page = ref(1)
const raceDrivers = ref<DriverRead[]>([])

const fetchRaceDrivers = async () => {
  const response = await api.races.getDriversForRace(id, page.value)
  if (response.raw.ok && response.data) {
    raceDrivers.value = response.data
  }
}
const prevPage = () => {
  if (page.value === 1) return
  page.value--
  fetchRaceDrivers()
}
const nextPage = () => {
  page.value++
  fetchRaceDrivers()
}
fetchRaceDrivers()


const deleteRace = async () => {
  if (confirm("Are you sure?")) {
    const response = await api.races.delete(id)
    toast.value?.catchApiError(response)
    if (response.raw.ok) {
      await navigateTo('/races');
    }
  }
}
const editRace = () => {
  isEditing.value = true
  raceEdit.value = {
    ...race.value,
    // datetime-local expects "YYYY-MM-DDTHH:mm"
    start_date: race.value?.start_date?.slice(0, 16),
  }
}
const cancelEdit = () => {
  isEditing.value = false
}
const confirmEdit = async () => {
  isEditing.value = false

  const response = await api.races.patch(id, raceEdit.value)
  toast.value?.catchApiError(response)
  if (response.raw.ok && response.data) {
    race.value = {
      ...response.data
    };
  }
}


const driverIdToRegister = ref<null | number>(null)

const unregisteredDrivers = ref<DriverReadShort[]>([])
const fetchUnregisteredDrivers = async () => {
  const response = await api.races.getDriversUnregisteredForRace(id)
  if (response.raw.ok && response.data) {
    unregisteredDrivers.value = response.data
  }
}
const registerDriver = async () => {
  const driverId = driverIdToRegister.value
  if (driverId === null) return
  const response = await api.races.registerForRace(id, driverId)
  toast.value?.catchApiError(response)
  if (response.raw.ok) {
    driverIdToRegister.value = null
    unregisteredDrivers.value = unregisteredDrivers.value.filter(
        driver => driver.id !== driverId
    )
    await fetchRaceDrivers()
  }
}

const unregisterDriver = async (driverId: number) => {
  const response = await api.races.unregisterFromRace(id, driverId)
  toast.value?.catchApiError(response)
  if (response.raw.ok) {
    raceDrivers.value = raceDrivers.value.filter(driver => driver.id !== driverId)
    await fetchUnregisteredDrivers()
  }
}
await fetchUnregisteredDrivers()
</script>

<template>
  <div v-if="responseRace.raw.status == 404" class="main">
    <h1>404: Race {{ id }} not found</h1>
  </div>
  <div v-else class="main">
    <h1>Race {{ id }}</h1>

    <table v-if="race">
      <tbody v-if="isEditing">
      <tr>
        <td>Name</td>
        <td><input v-model="raceEdit.name" minlength="1" maxlength="255" type="text"></td>
      </tr>
      <tr>
        <td>Championship</td>
        <td><input v-model="raceEdit.championship" minlength="1" maxlength="255" type="text"></td>
      </tr>
      <tr>
        <td>Track</td>
        <td><input v-model="raceEdit.track" minlength="1" maxlength="255" type="text"></td>
      </tr>
      <tr>
        <td>Start date</td>
        <td><input v-model="raceEdit.start_date" type="datetime-local"></td>
      </tr>
      <tr>
        <td>Duration</td>
        <td><input v-model="raceEdit.duration" type="text" placeholder="PT1H30M"></td>
      </tr>
      </tbody>

      <tbody v-else>
      <tr>
        <td>Name</td>
        <td>{{ race.name }}</td>
      </tr>
      <tr>
        <td>Championship</td>
        <td>{{ race.championship }}</td>
      </tr>
      <tr>
        <td>Track</td>
        <td>{{ race.track }}</td>
      </tr>
      <tr>
        <td>Start date</td>
        <td>{{ race.start_date }}</td>
      </tr>
      <tr>
        <td>Duration</td>
        <td>{{ race.duration }}</td>
      </tr>
      </tbody>
    </table>


    <div v-if="isAuthorized" class="flex-horizontal">
      <button v-if="!isEditing" class="edit" @click="editRace()">Edit</button>
      <button v-if="isEditing" class="add" @click="confirmEdit()">Apply</button>
      <button v-if="isEditing" @click="cancelEdit()">Cancel</button>
      <button v-if="!isEditing" class="delete" @click="deleteRace()">Delete</button>
    </div>

    <h2>Drivers:</h2>
    <div v-if="isAuthorized"><select v-model="driverIdToRegister">
      <option :value="null" disabled> Select a driver</option>
      <option v-for="driver in unregisteredDrivers" :key="driver.id" :value="driver.id">{{ driver.name }}</option>
    </select>
      <button @click="registerDriver()">Register</button>
    </div>

    <table>
      <thead>
      <tr>
        <th>ID</th>
        <th>Name</th>
        <th>Country</th>
        <th>Team</th>
        <th>Number</th>
        <th>Rating</th>
        <th></th>
      </tr>
      </thead>
      <tbody>
      <DriverRow v-for="driver in raceDrivers" :key="driver.id" :driver="driver">
        <button v-if="isAuthorized" class="delete" @click="unregisterDriver(driver.id)">Unregister</button>
      </DriverRow>
      </tbody>
    </table>
    <div>
      <button @click="prevPage()">Prev</button>
      {{ page }}
      <button @click="nextPage()">Next</button>
    </div>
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