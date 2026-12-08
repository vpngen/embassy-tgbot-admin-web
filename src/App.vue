<script setup>
import { useRoute } from 'vue-router'
import api from './api.js'

const route = useRoute()

async function downloadZip() {
  try {
    const { blob, filename } = await api.exportFlows()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  } catch (e) {
    alert(`Download failed: ${e.message}`)
  }
}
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
          <router-link to="/flows/pro">PRO Flow</router-link>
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
      <button class="btn btn-primary download-zip-btn" @click="downloadZip">Download ZIP</button>
      <router-view />
    </main>
  </div>
</template>
