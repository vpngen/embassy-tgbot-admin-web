<script setup>
import { ref, watch } from 'vue'
import api from '../api.js'
import DecisionRow from '../components/DecisionRow.vue'

const LANGUAGES = [
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
]

const leftLang = ref('ru')
const leftConfig = ref(null)
const leftLoading = ref(true)
const leftSaving = ref(false)

const rightLang = ref('en')
const rightConfig = ref(null)
const rightLoading = ref(true)
const rightSaving = ref(false)

const toast = ref(null)
const expandedDecisions = ref(new Set())

// Content fields — only affect current pane
const CONTENT_FIELDS = new Set(['template', 'button'])

async function loadPane(lang, configRef, loadingRef) {
  loadingRef.value = true
  try {
    configRef.value = await api.getDecisions(lang.value)
  } catch (e) {
    showToast('error', `Failed to load ${lang.value}: ${e.message}`)
  } finally {
    loadingRef.value = false
  }
}

async function savePane(lang, configRef, savingRef) {
  savingRef.value = true
  try {
    const payload = {
      decisions: configRef.value.decisions,
      support_link_template: configRef.value.support_link_template,
    }
    configRef.value = await api.updateDecisions(payload, lang.value)
    showToast('success', `${lang.value.toUpperCase()} decisions saved`)
  } catch (e) {
    showToast('error', `Save ${lang.value} failed: ${e.message}`)
  } finally {
    savingRef.value = false
  }
}

// --- Field changes with cross-pane sync ---
function handleFieldChange(currentConfig, otherConfig, idx, { field, value }) {
  currentConfig.value.decisions[idx][field] = value
  if (!CONTENT_FIELDS.has(field) && otherConfig.value?.decisions?.[idx]) {
    otherConfig.value.decisions[idx][field] = value
  }
}

// --- Collapse (shared between panes) ---
function toggleCollapse(code) {
  const s = expandedDecisions.value
  if (s.has(code)) s.delete(code)
  else s.add(code)
  expandedDecisions.value = new Set(s)
}

function isCollapsed(code) {
  return !expandedDecisions.value.has(code)
}

function showToast(type, msg) {
  toast.value = { type, msg }
  setTimeout(() => { toast.value = null }, 3000)
}

watch(leftLang, () => loadPane(leftLang, leftConfig, leftLoading), { immediate: true })
watch(rightLang, () => loadPane(rightLang, rightConfig, rightLoading), { immediate: true })
</script>

<template>
  <div class="split-header">
    <h1>Receipt Decisions</h1>
  </div>

  <div class="split-container">
    <!-- LEFT PANE -->
    <div class="split-pane">
      <div class="pane-toolbar">
        <select v-model="leftLang" class="lang-select">
          <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.label }}</option>
        </select>
        <button class="btn btn-primary btn-sm" :disabled="leftSaving" @click="savePane(leftLang, leftConfig, leftSaving)">
          {{ leftSaving ? 'Saving...' : 'Save' }}
        </button>
      </div>

      <div v-if="leftLoading" class="loading">Loading...</div>
      <template v-else-if="leftConfig">
        <div class="card" style="margin-bottom: 16px;">
          <div class="form-group">
            <label>Support Link Template</label>
            <textarea v-model="leftConfig.support_link_template" rows="2" style="min-height: 80px;"></textarea>
          </div>
        </div>

        <DecisionRow
          v-for="(d, idx) in leftConfig.decisions"
          :key="d.code"
          :decision="d"
          :collapsed="isCollapsed(d.code)"
          @toggle-collapse="toggleCollapse(d.code)"
          @field-change="handleFieldChange(leftConfig, rightConfig, idx, $event)"
        />
      </template>
    </div>

    <!-- RIGHT PANE -->
    <div class="split-pane">
      <div class="pane-toolbar">
        <select v-model="rightLang" class="lang-select">
          <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.label }}</option>
        </select>
        <button class="btn btn-primary btn-sm" :disabled="rightSaving" @click="savePane(rightLang, rightConfig, rightSaving)">
          {{ rightSaving ? 'Saving...' : 'Save' }}
        </button>
      </div>

      <div v-if="rightLoading" class="loading">Loading...</div>
      <template v-else-if="rightConfig">
        <div class="card" style="margin-bottom: 16px;">
          <div class="form-group">
            <label>Support Link Template</label>
            <textarea v-model="rightConfig.support_link_template" rows="2" style="min-height: 80px;"></textarea>
          </div>
        </div>

        <DecisionRow
          v-for="(d, idx) in rightConfig.decisions"
          :key="d.code"
          :decision="d"
          :collapsed="isCollapsed(d.code)"
          @toggle-collapse="toggleCollapse(d.code)"
          @field-change="handleFieldChange(rightConfig, leftConfig, idx, $event)"
        />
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
