<script setup>
import { ref, watch } from 'vue'
import api from '../api.js'

const LANGUAGES = [
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
]

const MESSAGE_LABELS = {
  grant_message: 'Grant Message (has %s for name)',
  grant_message_vip: 'Grant VIP Message (has %s for name)',
  person_description: 'Person Description (has %s %s %s)',
  seed_desc: 'Seed Description (6 words intro)',
  words_message: 'Words Message (has %s for words)',
  outline_access: 'Outline Access Key Message',
  configs_message: 'Configs Activation Message',
  proto0_config: 'Proto0 / Reality Config Message',
  restore_grant: 'Restore Grant Message',
  restore_configs: 'Restore Configs Activation Message',
  restore_too_early: 'Restore Too Early (has %s for date)',
  outline_download_short: 'Outline Download Short (Step 1)',
  outline_download_full: 'Outline Download Full Message',
  push_not_activated: 'Push: Not Activated',
  push_low_users_1d: 'Push: Low Users (1 day)',
  push_low_users_3d: 'Push: Low Users (3 days)',
  push_last_chance: 'Push: Last Chance',
  push_brigade_deleted: 'Push: Brigade Deleted',
  push_vip_buy_key: 'Push VIP: Buy Key',
  push_vip_renewal_failed: 'Push VIP: Renewal Failed',
  push_vip_last_chance: 'Push VIP: Last Chance',
  push_vip_expired: 'Push VIP: Subscription Expired',
}

const MESSAGE_KEYS = Object.keys(MESSAGE_LABELS)

const leftLang = ref('ru')
const leftData = ref(null)
const leftLoading = ref(true)
const leftSaving = ref(false)

const rightLang = ref('en')
const rightData = ref(null)
const rightLoading = ref(true)
const rightSaving = ref(false)

const toast = ref(null)
const expandedMessages = ref(new Set())

// All fields are content (language-specific), none are structural
// So no cross-pane sync needed — each pane is independent

async function loadPane(lang, dataRef, loadingRef) {
  loadingRef.value = true
  try {
    dataRef.value = await api.getMinistryMessages(lang.value)
  } catch (e) {
    showToast('error', `Failed to load ${lang.value}: ${e.message}`)
  } finally {
    loadingRef.value = false
  }
}

async function savePane(lang, dataRef, savingRef) {
  savingRef.value = true
  try {
    const payload = { messages: dataRef.value.messages }
    dataRef.value = await api.updateMinistryMessages(payload, lang.value)
    showToast('success', `${lang.value.toUpperCase()} ministry messages saved`)
  } catch (e) {
    showToast('error', `Save ${lang.value} failed: ${e.message}`)
  } finally {
    savingRef.value = false
  }
}

function toggleCollapse(key) {
  const s = expandedMessages.value
  if (s.has(key)) s.delete(key)
  else s.add(key)
  expandedMessages.value = new Set(s)
}

function isCollapsed(key) {
  return !expandedMessages.value.has(key)
}

function showToast(type, msg) {
  toast.value = { type, msg }
  setTimeout(() => { toast.value = null }, 3000)
}

function saveLeft() { savePane(leftLang, leftData, leftSaving) }
function saveRight() { savePane(rightLang, rightData, rightSaving) }

watch(leftLang, () => loadPane(leftLang, leftData, leftLoading), { immediate: true })
watch(rightLang, () => loadPane(rightLang, rightData, rightLoading), { immediate: true })
</script>

<template>
  <div class="split-header">
    <h1>Ministry Messages</h1>
  </div>

  <div class="split-container">
    <!-- LEFT PANE -->
    <div class="split-pane">
      <div class="pane-toolbar">
        <select v-model="leftLang" class="lang-select">
          <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.label }}</option>
        </select>
        <button class="btn btn-primary btn-sm" :disabled="leftSaving" @click="saveLeft">
          {{ leftSaving ? 'Saving...' : 'Save' }}
        </button>
      </div>

      <div v-if="leftLoading" class="loading">Loading...</div>
      <template v-else-if="leftData">
        <div
          v-for="key in MESSAGE_KEYS"
          :key="key"
          class="card"
          :class="{ 'card-collapsed': isCollapsed(key) }"
        >
          <div class="card-header card-toggle" @click="toggleCollapse(key)">
            <div class="card-title-row">
              <span class="collapse-icon">{{ isCollapsed(key) ? '▸' : '▾' }}</span>
              <span><code>{{ key }}</code></span>
              <span v-if="isCollapsed(key) && leftData.messages[key]" class="card-preview">
                — {{ leftData.messages[key].substring(0, 50) }}{{ leftData.messages[key].length > 50 ? '…' : '' }}
              </span>
            </div>
          </div>
          <div v-show="!isCollapsed(key)" class="card-body">
            <div class="form-group">
              <label>{{ MESSAGE_LABELS[key] }}</label>
              <textarea
                v-model="leftData.messages[key]"
                rows="4"
              ></textarea>
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- RIGHT PANE -->
    <div class="split-pane">
      <div class="pane-toolbar">
        <select v-model="rightLang" class="lang-select">
          <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.label }}</option>
        </select>
        <button class="btn btn-primary btn-sm" :disabled="rightSaving" @click="saveRight">
          {{ rightSaving ? 'Saving...' : 'Save' }}
        </button>
      </div>

      <div v-if="rightLoading" class="loading">Loading...</div>
      <template v-else-if="rightData">
        <div
          v-for="key in MESSAGE_KEYS"
          :key="key"
          class="card"
          :class="{ 'card-collapsed': isCollapsed(key) }"
        >
          <div class="card-header card-toggle" @click="toggleCollapse(key)">
            <div class="card-title-row">
              <span class="collapse-icon">{{ isCollapsed(key) ? '▸' : '▾' }}</span>
              <span><code>{{ key }}</code></span>
              <span v-if="isCollapsed(key) && rightData.messages[key]" class="card-preview">
                — {{ rightData.messages[key].substring(0, 50) }}{{ rightData.messages[key].length > 50 ? '…' : '' }}
              </span>
            </div>
          </div>
          <div v-show="!isCollapsed(key)" class="card-body">
            <div class="form-group">
              <label>{{ MESSAGE_LABELS[key] }}</label>
              <textarea
                v-model="rightData.messages[key]"
                rows="4"
              ></textarea>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>

  <div v-if="toast" :class="['toast', 'toast-' + toast.type]">{{ toast.msg }}</div>
</template>

<style scoped>
code {
  background: var(--bg);
  padding: 1px 4px;
  border-radius: 3px;
  font-size: 12px;
}
</style>
