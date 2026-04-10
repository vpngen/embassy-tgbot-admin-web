<script setup>
import { ref, watch } from 'vue'
import api from '../api.js'
import StageCard from '../components/StageCard.vue'

const props = defineProps({ id: String })

const LANGUAGES = [
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
]

const leftLang = ref('ru')
const leftFlow = ref(null)
const leftLoading = ref(true)
const leftSaving = ref(false)

const rightLang = ref('en')
const rightFlow = ref(null)
const rightLoading = ref(true)
const rightSaving = ref(false)

const toast = ref(null)
const expandedStages = ref(new Set())
const dragIdx = ref(null)

// Content fields — only affect current pane
const CONTENT_FIELDS = new Set(['message', 'btn.label'])

function stageIds(flow) {
  if (!flow) return []
  return flow.stages.map(s => s.id)
}

// --- Data loading ---
async function loadPane(lang, flowRef, loadingRef) {
  loadingRef.value = true
  try {
    flowRef.value = await api.getFlow(props.id, lang.value)
  } catch (e) {
    showToast('error', `Failed to load ${lang.value}: ${e.message}`)
  } finally {
    loadingRef.value = false
  }
}

async function savePane(lang, flowRef, savingRef) {
  savingRef.value = true
  try {
    const payload = { name: flowRef.value.name, stages: flowRef.value.stages }
    flowRef.value = await api.updateFlow(props.id, payload, lang.value)
    showToast('success', `${lang.value.toUpperCase()} flow saved`)
  } catch (e) {
    showToast('error', `Save ${lang.value} failed: ${e.message}`)
  } finally {
    savingRef.value = false
  }
}

async function publish() {
  try {
    const res = await api.publishFlows()
    showToast('success', res.message || 'Published')
  } catch (e) {
    showToast('error', `Publish failed: ${e.message}`)
  }
}

// --- Field changes with cross-pane sync ---
function applyField(stage, field, value, btnIdx) {
  if (field === 'id') stage.id = value
  else if (field === 'message') stage.message = value
  else if (field === 'input') stage.input = value
  else if (field === 'on_success') stage.on_success = value
  else if (field === 'on_failure') stage.on_failure = value
  else if (field === 'action') stage.action = value
  else if (field.startsWith('btn.') && stage.buttons?.[btnIdx] != null) {
    const prop = field.slice(4)
    stage.buttons[btnIdx][prop] = value
  }
}

function handleFieldChange(currentFlow, otherFlow, idx, { field, value, btnIdx }) {
  applyField(currentFlow.value.stages[idx], field, value, btnIdx)
  if (!CONTENT_FIELDS.has(field) && otherFlow.value?.stages?.[idx]) {
    applyField(otherFlow.value.stages[idx], field, value, btnIdx)
  }
}

// --- Structural operations (always synced to both panes) ---
function addButton(idx) {
  const btn = { label: '', action: 'goto', target: '' }
  for (const f of [leftFlow.value, rightFlow.value]) {
    if (f?.stages?.[idx]) {
      f.stages[idx].buttons = [...(f.stages[idx].buttons || []), { ...btn }]
    }
  }
}

function removeButton(idx, btnIdx) {
  for (const f of [leftFlow.value, rightFlow.value]) {
    if (f?.stages?.[idx]?.buttons) {
      f.stages[idx].buttons.splice(btnIdx, 1)
    }
  }
}

function addStage() {
  const id = `stage_${Date.now()}`
  const base = { id, message: '', buttons: [], input: '', on_success: '', on_failure: '', action: '' }
  for (const f of [leftFlow.value, rightFlow.value]) {
    if (f) f.stages.push({ ...base })
  }
  expandedStages.value.add(id)
  expandedStages.value = new Set(expandedStages.value)
}

function removeStage(idx) {
  const stageId = leftFlow.value?.stages?.[idx]?.id
  for (const f of [leftFlow.value, rightFlow.value]) {
    if (f) f.stages.splice(idx, 1)
  }
  if (stageId) {
    expandedStages.value.delete(stageId)
    expandedStages.value = new Set(expandedStages.value)
  }
}

function moveStage(idx, dir) {
  const target = idx + dir
  for (const f of [leftFlow.value, rightFlow.value]) {
    if (!f || target < 0 || target >= f.stages.length) continue
    ;[f.stages[idx], f.stages[target]] = [f.stages[target], f.stages[idx]]
  }
}

// --- Collapse (shared between panes) ---
function toggleCollapse(stageId) {
  const s = expandedStages.value
  if (s.has(stageId)) s.delete(stageId)
  else s.add(stageId)
  expandedStages.value = new Set(s)
}

function isCollapsed(stageId) {
  return !expandedStages.value.has(stageId)
}

// --- Drag & Drop (synced to both panes) ---
function onDragStart(idx) {
  dragIdx.value = idx
}

function onDragEnter(idx) {
  if (dragIdx.value === null || dragIdx.value === idx) return
  const from = dragIdx.value
  for (const f of [leftFlow.value, rightFlow.value]) {
    if (!f) continue
    const [moved] = f.stages.splice(from, 1)
    f.stages.splice(idx, 0, moved)
  }
  dragIdx.value = idx
}

function onDragEnd() {
  dragIdx.value = null
}

// --- Toast ---
function showToast(type, msg) {
  toast.value = { type, msg }
  setTimeout(() => { toast.value = null }, 3000)
}

// --- Watchers ---
watch(() => props.id, () => {
  expandedStages.value = new Set()
  loadPane(leftLang, leftFlow, leftLoading)
  loadPane(rightLang, rightFlow, rightLoading)
}, { immediate: true })

watch(leftLang, () => loadPane(leftLang, leftFlow, leftLoading))
watch(rightLang, () => loadPane(rightLang, rightFlow, rightLoading))
</script>

<template>
  <div class="split-header">
    <h1>Flow: {{ props.id }}</h1>
    <button class="btn btn-success" @click="publish">Publish</button>
  </div>

  <div class="split-container">
    <!-- LEFT PANE -->
    <div class="split-pane">
      <div class="pane-toolbar">
        <select v-model="leftLang" class="lang-select">
          <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.label }}</option>
        </select>
        <button class="btn btn-primary btn-sm" :disabled="leftSaving" @click="savePane(leftLang, leftFlow, leftSaving)">
          {{ leftSaving ? 'Saving...' : 'Save' }}
        </button>
      </div>

      <div v-if="leftLoading" class="loading">Loading...</div>
      <template v-else-if="leftFlow">
        <div class="form-group">
          <label>Flow Name</label>
          <input v-model="leftFlow.name" placeholder="e.g. Main Flow" />
        </div>

        <StageCard
          v-for="(stage, idx) in leftFlow.stages"
          :key="stage.id"
          :stage="stage"
          :stage-ids="stageIds(leftFlow)"
          :collapsed="isCollapsed(stage.id)"
          :is-dragging="dragIdx === idx"
          @toggle-collapse="toggleCollapse(stage.id)"
          @field-change="handleFieldChange(leftFlow, rightFlow, idx, $event)"
          @add-button="addButton(idx)"
          @remove-button="removeButton(idx, $event)"
          @remove="removeStage(idx)"
          @move-up="moveStage(idx, -1)"
          @move-down="moveStage(idx, 1)"
          @dragstart="onDragStart(idx)"
          @dragenter="onDragEnter(idx)"
          @dragend="onDragEnd"
        />
        <button class="btn btn-ghost btn-sm" @click="addStage" style="width: 100%;">+ Add Stage</button>
      </template>
    </div>

    <!-- RIGHT PANE -->
    <div class="split-pane">
      <div class="pane-toolbar">
        <select v-model="rightLang" class="lang-select">
          <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.label }}</option>
        </select>
        <button class="btn btn-primary btn-sm" :disabled="rightSaving" @click="savePane(rightLang, rightFlow, rightSaving)">
          {{ rightSaving ? 'Saving...' : 'Save' }}
        </button>
      </div>

      <div v-if="rightLoading" class="loading">Loading...</div>
      <template v-else-if="rightFlow">
        <div class="form-group">
          <label>Flow Name</label>
          <input v-model="rightFlow.name" placeholder="e.g. Main Flow" />
        </div>

        <StageCard
          v-for="(stage, idx) in rightFlow.stages"
          :key="stage.id"
          :stage="stage"
          :stage-ids="stageIds(rightFlow)"
          :collapsed="isCollapsed(stage.id)"
          :is-dragging="dragIdx === idx"
          @toggle-collapse="toggleCollapse(stage.id)"
          @field-change="handleFieldChange(rightFlow, leftFlow, idx, $event)"
          @add-button="addButton(idx)"
          @remove-button="removeButton(idx, $event)"
          @remove="removeStage(idx)"
          @move-up="moveStage(idx, -1)"
          @move-down="moveStage(idx, 1)"
          @dragstart="onDragStart(idx)"
          @dragenter="onDragEnter(idx)"
          @dragend="onDragEnd"
        />
        <button class="btn btn-ghost btn-sm" @click="addStage" style="width: 100%;">+ Add Stage</button>
      </template>
    </div>
  </div>

  <div v-if="toast" :class="['toast', 'toast-' + toast.type]">{{ toast.msg }}</div>
</template>
