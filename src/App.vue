<script setup>
import { useRoute } from 'vue-router'
import api from './api.js'

const route = useRoute()
</script>

<template>
  <div v-if="route.name === 'login'" style="height: 100vh;">
    <router-view />
  </div>
  <div v-else class="app">
    <nav class="sidebar">
      <h2>Admin Panel</h2>
      <ul>
        <li>
          <router-link to="/flows/main">Flow Editor</router-link>
        </li>
        <li>
          <router-link to="/flows/vip">VIP Flow</router-link>
        </li>
        <li>
          <router-link to="/decisions">Decisions</router-link>
        </li>
        <li>
          <router-link to="/ministry">Ministry Messages</router-link>
        </li>
      </ul>
      <button class="btn btn-ghost btn-sm" style="margin-top: auto; width: 100%;" @click="api.logout()">
        Logout
      </button>
    </nav>
    <main class="content">
      <router-view />
    </main>
  </div>
</template>
