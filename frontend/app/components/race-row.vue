<script setup lang="ts">
import type {RaceRead} from "~/types";

const props = defineProps<{
  race: RaceRead,
}>()

</script>

<template>
  <tr>
    <td>{{ race.id }}</td>
    <td>{{ race.name }}</td>
    <td>{{race.championship}}</td>
    <td>{{race.duration}}</td>
    <td>{{race.track}}</td>
    <td>{{race.start_date}}</td>

    <td>
      <div class="flex-horizontal">
      <NuxtLink :to="`/races/${race.id}`">
        <button>View</button>
      </NuxtLink>
      <slot>

      </slot>
      </div>
    </td>

  </tr>
</template>

<style scoped>
td {
  padding: 4px 8px;
  border-top: 1px solid #ddd;
}


</style>