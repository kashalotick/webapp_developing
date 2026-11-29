<script setup lang="ts">
import type {DriverUpdate, RaceRead, RaceReadShort} from "~/types";
import {clamp} from "~/utils";
import Toast from "~/components/toast.vue";

const toast = useTemplateRef<InstanceType<typeof Toast>>('toast');

const apiParams = useRoute().params
const id = Number(apiParams.id)
const api = useApi()

const {isAuthorized} = useToken()

const isEditing = ref(false)

const responseDriver = await api.drivers.get(id)
const driver = ref(responseDriver.data)
const driverEdit = ref<DriverUpdate>({...driver.value})


const page = ref(1)
const driverRaces = ref<RaceRead[]>([])

const fetchDriverRaces = async () => {
  const response = await api.drivers.getRacesForDriver(id, page.value)
  if (response.raw.ok && response.data) {
    driverRaces.value = response.data
  }
}
const prevPage = () => {
  if (page.value === 1) return
  page.value--
  fetchDriverRaces()
}
const nextPage = () => {
  page.value++
  fetchDriverRaces()
}
fetchDriverRaces()


const pointDelta = ref(0)
watch(pointDelta, (newVal) => {
  pointDelta.value = clamp(newVal, -100, 100)
})

watch(() => driverEdit.value.number, (newVal) => {
  if (newVal === null || newVal === undefined) return;
  driverEdit.value.number = clamp(newVal, 1, 99)
})


const deleteDriver = async () => {
  if (confirm("Are you sure?")) {
    const response = await api.drivers.delete(id)
    toast.value?.catchApiError(response)
    if (response.raw.ok) {
      await navigateTo('/drivers');
    }
  }
}
const editDriver = () => {
  isEditing.value = true
  driverEdit.value = {...driver.value}
}
const cancelEdit = () => {
  isEditing.value = false
}
const confirmEdit = async () => {
  isEditing.value = false

  const response = await api.drivers.patch(id, driverEdit.value)
  toast.value?.catchApiError(response)
  if (response.raw.ok && response.data) {
    driver.value = {
      ...response.data
    };
  }
}

const addPoints = async () => {
  const ratingDelta = {
    delta: pointDelta.value,
  }
  const response = await api.drivers.addPoints(id, ratingDelta)
  toast.value?.catchApiError(response)
  if (response.raw.ok && response.data) {
    driver.value = {
      ...response.data
    };
    pointDelta.value = 0
  }
}


const raceIdToRegister = ref<null | number>(null)

const unregisteredRaces = ref<RaceReadShort[]>([])
const fetchUnregisteredRaces = async () => {
  const response = await api.drivers.getRacesUnregisteredForDriver(id)
  if (response.raw.ok && response.data) {
    unregisteredRaces.value = response.data
  }
}
const registerForRace = async () => {
  const raceId = raceIdToRegister.value
  if (raceId === null) return
  const response = await api.races.registerForRace(raceId, id)
  toast.value?.catchApiError(response)
  if (response.raw.ok) {
    raceIdToRegister.value = null
    unregisteredRaces.value = unregisteredRaces.value.filter(
        race => race.id !== raceId
    )
    await fetchDriverRaces()
    // page.value = 1
  }

}

const unregisterFromRace = async (radeId: number) => {
  const response = await api.races.unregisterFromRace(radeId, id)
  toast.value?.catchApiError(response)
  if (response.raw.ok) {
    driverRaces.value = driverRaces.value.filter(race => race.id !== radeId)
    await fetchUnregisteredRaces()
  }
}
await fetchUnregisteredRaces()
</script>

<template>
  <div v-if="responseDriver.raw.status == 404" class="main">
    <h1>404: Driver {{ id }} not found</h1>
  </div>
  <div v-else class="main">
    <h1>Driver {{ id }}</h1>

    <table v-if="driver">
      <tbody v-if="isEditing">
      <tr>
        <td>Name</td>
        <td><input v-model="driverEdit.name" minlength="1" maxlength="255" type="text"></td>
      </tr>
      <tr>
        <td>Country</td>
        <td><input v-model="driverEdit.country" type="text"></td>
      </tr>
      <tr>
        <td>Team</td>
        <td><input v-model="driverEdit.team" minlength="1" maxlength="255" type="text"></td>
      </tr>
      <tr>
        <td>Number</td>
        <td><input v-model="driverEdit.number" type="number"></td>
      </tr>
      <tr>
        <td>Rating</td>
        <td>{{ driver.rating }}</td>
      </tr>
      </tbody>

      <tbody v-else>
      <tr>
        <td>Name</td>
        <td>{{ driver.name }}</td>
      </tr>
      <tr>
        <td>Country</td>
        <td>{{ driver.country }}</td>
      </tr>
      <tr>
        <td>Team</td>
        <td>{{ driver.team }}</td>
      </tr>
      <tr>
        <td>Number</td>
        <td>{{ driver.number }}</td>
      </tr>
      <tr>
        <td>Rating</td>
        <td>{{ driver.rating }}</td>
      </tr>
      </tbody>
    </table>


    <div v-if="isAuthorized" class="flex-horizontal">
      <button v-if="!isEditing" class="edit" @click="editDriver()">Edit</button>
      <button v-if="isEditing" class="add" @click="confirmEdit()">Apply</button>
      <button v-if="isEditing" @click="cancelEdit()">Cancel</button>
      <button v-if="!isEditing" class="delete" @click="deleteDriver()">Delete</button>
    </div>

    <div v-if="isAuthorized"><input v-model="pointDelta" type="number" min="-100" max="100" placeholder="Points">
      <button @click="addPoints()">Add points</button>
    </div>
    <h2>Take part in races:</h2>
    <div v-if="isAuthorized"><select v-model="raceIdToRegister">
      <option :value="null" disabled> Select a race</option>
      <option v-for="race in unregisteredRaces" :key="race.id" :value="race.id">{{ race.name }}</option>
    </select>
      <button @click="registerForRace()">Register</button>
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
      </tr>
      </thead>
      <tbody>
      <RaceRow v-for="race in driverRaces" :key="race.id" :race="race">
        <button class="delete" @click="unregisterFromRace(race.id)">Unregister</button>
      </RaceRow>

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