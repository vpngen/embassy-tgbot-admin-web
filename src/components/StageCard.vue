<script setup>
import { ref } from 'vue'

const props = defineProps({
  stage: Object,
  stageIds: Array,
  collapsed: { type: Boolean, default: true },
  isDragging: { type: Boolean, default: false },
})

const emit = defineEmits([
  'toggle-collapse',
  'field-change',
  'add-button',
  'remove-button',
  'reorder-buttons',
  'remove',
  'move-up',
  'move-down',
  'dragstart',
  'dragenter',
  'dragend',
])

const btnDragFrom = ref(null)
const btnDragTo = ref(null)

function onBtnDragStart(bIdx) {
  btnDragFrom.value = bIdx
  btnDragTo.value = bIdx
}

function onBtnDragEnter(bIdx) {
  btnDragTo.value = bIdx
}

function onBtnDragEnd() {
  if (btnDragFrom.value !== null && btnDragTo.value !== null && btnDragFrom.value !== btnDragTo.value) {
    emit('reorder-buttons', { fromIdx: btnDragFrom.value, toIdx: btnDragTo.value })
  }
  btnDragFrom.value = null
  btnDragTo.value = null
}
</script>

<template>
  <div
    class="card stage-card"
    :class="{ 'card-collapsed': collapsed, 'dragging': isDragging }"
    draggable="true"
    @dragstart.stop="$emit('dragstart')"
    @dragenter.prevent="$emit('dragenter')"
    @dragover.prevent
    @dragend="$emit('dragend')"
  >
    <div class="card-header card-toggle" @click="$emit('toggle-collapse')">
      <div class="card-title-row">
        <span class="collapse-icon">{{ collapsed ? '▸' : '▾' }}</span>
        <span class="drag-handle" @mousedown.stop>⠿</span>
        <code>{{ stage.id }}</code>
        <span v-if="collapsed && stage.message" class="card-preview">
          — {{ stage.message.substring(0, 60) }}{{ stage.message.length > 60 ? '…' : '' }}
        </span>
      </div>
      <div class="inline-actions" @click.stop>
        <button class="btn btn-ghost btn-sm" @click="$emit('move-up')" title="Move up">↑</button>
        <button class="btn btn-ghost btn-sm" @click="$emit('move-down')" title="Move down">↓</button>
        <button class="btn btn-danger btn-sm" @click="$emit('remove')" title="Remove">×</button>
      </div>
    </div>

    <div v-show="!collapsed" class="card-body">
      <div class="form-group">
        <label>Stage ID</label>
        <input
          :value="stage.id"
          @input="$emit('field-change', { field: 'id', value: $event.target.value })"
          placeholder="e.g. welcome"
        />
      </div>

      <div class="form-group">
        <label>Message</label>
        <textarea
          :value="stage.message"
          @input="$emit('field-change', { field: 'message', value: $event.target.value })"
          rows="4"
        ></textarea>
      </div>

      <div class="form-group" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px;">
        <div>
          <label>Input type</label>
          <select
            :value="stage.input || ''"
            @change="$emit('field-change', { field: 'input', value: $event.target.value })"
          >
            <option value="">None</option>
            <option value="text">Text</option>
            <option value="photo">Photo</option>
            <option value="reaction">Reaction</option>
          </select>
        </div>
        <div>
          <label>On Success → Stage</label>
          <select
            :value="stage.on_success || ''"
            @change="$emit('field-change', { field: 'on_success', value: $event.target.value })"
          >
            <option value="">—</option>
            <option v-for="sid in stageIds" :key="sid" :value="sid">{{ sid }}</option>
          </select>
        </div>
        <div>
          <label>On Failure → Stage</label>
          <select
            :value="stage.on_failure || ''"
            @change="$emit('field-change', { field: 'on_failure', value: $event.target.value })"
          >
            <option value="">—</option>
            <option v-for="sid in stageIds" :key="sid" :value="sid">{{ sid }}</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label>Action</label>
        <input
          :value="stage.action || ''"
          @input="$emit('field-change', { field: 'action', value: $event.target.value })"
          placeholder="e.g. call_ministry"
        />
      </div>

      <div class="form-group">
        <label>Document (Telegram file_id or https URL, sent with the text as its caption)</label>
        <input
          :value="stage.document?.file || ''"
          @input="$emit('field-change', { field: 'document', value: $event.target.value })"
          placeholder="e.g. BQACAgIAAxkDAAI... or https://.../guide.pdf"
        />
      </div>

      <div class="buttons-list">
        <label>Buttons</label>
        <div
          v-for="(btn, bIdx) in (stage.buttons || [])"
          :key="bIdx"
          class="button-row"
          :class="{ 'dragging': btnDragFrom === bIdx }"
          draggable="true"
          @dragstart.stop="onBtnDragStart(bIdx)"
          @dragenter.prevent="onBtnDragEnter(bIdx)"
          @dragover.prevent
          @dragend.stop="onBtnDragEnd"
        >
          <span class="drag-handle" @mousedown.stop>⠿</span>
          <input
            :value="btn.label"
            @input="$emit('field-change', { field: 'btn.label', value: $event.target.value, btnIdx: bIdx })"
            placeholder="Label"
          />
          <select
            :value="btn.action"
            @change="$emit('field-change', { field: 'btn.action', value: $event.target.value, btnIdx: bIdx })"
          >
            <option value="goto">goto</option>
            <option value="call">call</option>
            <option value="url">url</option>
          </select>
          <input
            :value="btn.target"
            @input="$emit('field-change', { field: 'btn.target', value: $event.target.value, btnIdx: bIdx })"
            placeholder="Target"
          />
          <button class="btn btn-danger btn-sm" @click="$emit('remove-button', bIdx)">×</button>
        </div>
        <button class="btn btn-ghost btn-sm" @click="$emit('add-button')">+ Add button</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
code {
  background: var(--bg);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 13px;
}
</style>
