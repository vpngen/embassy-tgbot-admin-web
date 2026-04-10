<script setup>
const props = defineProps({
  decision: Object,
  collapsed: { type: Boolean, default: true },
})

const emit = defineEmits(['toggle-collapse', 'field-change'])
</script>

<template>
  <div class="card" :class="{ 'card-collapsed': collapsed }">
    <div class="card-header card-toggle" @click="$emit('toggle-collapse')">
      <div class="card-title-row">
        <span class="collapse-icon">{{ collapsed ? '▸' : '▾' }}</span>
        <h3 style="margin: 0;">
          <span style="font-size: 18px;">{{ decision.button?.split(' ')[0] }}</span>
          {{ decision.key }}
          <span style="color: var(--text-muted); font-weight: 400;">(code {{ decision.code }})</span>
        </h3>
      </div>
    </div>

    <div v-show="!collapsed" class="card-body">
      <div class="form-group">
        <label>Button Label</label>
        <input
          :value="decision.button"
          @input="$emit('field-change', { field: 'button', value: $event.target.value })"
        />
      </div>

      <div class="form-group">
        <label>Response Template</label>
        <textarea
          :value="decision.template"
          @input="$emit('field-change', { field: 'template', value: $event.target.value })"
          rows="3"
        ></textarea>
        <small style="color: var(--text-muted); font-size: 12px;">
          Use <code v-pre>{{support_link}}</code> for the full support sentence,
          <code v-pre>{{support_url}}</code> for a raw URL.
        </small>
      </div>

      <div class="checkbox-row">
        <input
          type="checkbox"
          :checked="decision.has_support_link"
          @change="$emit('field-change', { field: 'has_support_link', value: $event.target.checked })"
        />
        <span style="font-size: 13px;">Contains <code v-pre>{{support_link}}</code> placeholder</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
code {
  background: var(--bg);
  padding: 1px 4px;
  border-radius: 3px;
  font-size: 12px;
}
</style>
