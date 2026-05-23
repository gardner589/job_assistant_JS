<template>
  <div>
    <div class="page-header">
      <h1>Logs</h1>
      <p>Recent backend activity — auto-refreshes every 3 seconds</p>
    </div>

    <div class="toolbar">
      <button class="btn btn-secondary btn-sm" @click="fetchLogs">Refresh</button>
      <button class="btn btn-secondary btn-sm" @click="filter = filter === 'error' ? 'all' : 'error'">
        {{ filter === 'error' ? 'Show All' : 'Errors Only' }}
      </button>
      <span class="text-muted text-sm">{{ filtered.length }} entries</span>
    </div>

    <div class="card log-card">
      <div v-if="filtered.length === 0" class="empty-state">
        <p class="text-muted">No log entries yet.</p>
      </div>
      <div v-for="entry in filtered" :key="entry.ts + entry.message" class="log-row" :class="entry.level">
        <span class="log-ts">{{ formatTs(entry.ts) }}</span>
        <span class="log-badge" :class="entry.level">{{ entry.level }}</span>
        <span class="log-msg">{{ entry.message }}</span>
        <span v-if="entry.status" class="log-meta">{{ entry.status }}</span>
        <span v-if="entry.ms" class="log-meta">{{ entry.ms }}ms</span>
        <span v-if="entry.detail" class="log-meta log-detail">{{ JSON.stringify(entry.detail) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import axios from 'axios';

const logs = ref([]);
const filter = ref('all');
let interval;

const filtered = computed(() =>
  filter.value === 'error' ? logs.value.filter(e => e.level === 'error') : logs.value
);

function formatTs(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

async function fetchLogs() {
  const { data } = await axios.get('/api/logs');
  logs.value = data;
}

onMounted(() => {
  fetchLogs();
  interval = setInterval(fetchLogs, 3000);
});

onUnmounted(() => clearInterval(interval));
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.log-card {
  padding: 0;
  overflow: hidden;
  font-family: monospace;
  font-size: 0.8rem;
}
.log-row {
  display: flex;
  align-items: baseline;
  gap: 0.6rem;
  padding: 0.45rem 1rem;
  border-bottom: 1px solid var(--border);
  flex-wrap: wrap;
}
.log-row:last-child { border-bottom: none; }
.log-row.error { background: rgba(220, 38, 38, 0.05); }
.log-ts { color: var(--text-muted); white-space: nowrap; flex-shrink: 0; }
.log-badge {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
  text-transform: uppercase;
  flex-shrink: 0;
}
.log-badge.info  { background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
.log-badge.error { background: rgba(220, 38, 38, 0.15);  color: #dc2626; }
.log-msg  { flex: 1; }
.log-meta { color: var(--text-muted); white-space: nowrap; }
.log-detail { color: #dc2626; white-space: pre-wrap; word-break: break-all; width: 100%; padding-left: 10rem; }
</style>
