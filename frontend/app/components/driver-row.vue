<script setup lang="ts">
import type {DriverRead} from "~/types";

const props = defineProps<{
  driver: DriverRead
}>()

</script>

<template>
  <tr>
    <td>{{ driver.id }}</td>
    <td>{{ driver.name }}</td>
    <td>{{ driver.country }}</td>
    <td>{{ driver.team }}</td>
    <td>{{ driver.number }}</td>
    <td>{{ driver.rating }}</td>
    <td>
      <div class="flex-horizontal">

        <NuxtLink :to="`/drivers/${driver.id}`">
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