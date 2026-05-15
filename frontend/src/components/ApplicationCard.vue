<template>
  <div class="app-card" @click="goToDetail">
    <div class="app-card-main">
      <div>
        <div class="app-title">{{ application.jobPostingId?.title || 'Untitled Role' }}</div>
        <div class="app-meta">
          {{ application.jobPostingId?.company || 'Unknown Company' }}
          <span v-if="application.appliedAt"> · Applied {{ formatDate(application.appliedAt) }}</span>
          <span> · {{ formatDate(application.createdAt) }}</span>
        </div>
        <div class="app-resume text-muted text-sm">{{ application.resumeId?.name }}</div>
      </div>
      <div class="app-right">
        <div class="score-mini" :class="scoreClass">{{ application.alignmentScore ?? '?' }}</div>
        <span class="badge" :class="`badge-${application.status}`">{{ application.status }}</span>
        <button
          class="btn btn-danger btn-sm"
          @click.stop="deleteApp"
        >✕</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const props = defineProps({ application: Object });
const emit = defineEmits(['deleted']);
const router = useRouter();

const scoreClass = computed(() => {
  const s = props.application.alignmentScore;
  if (s == null) return '';
  if (s >= 70) return 'high';
  if (s >= 40) return 'medium';
  return 'low';
});

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString();
}

function goToDetail() {
  router.push(`/applications/${props.application._id}`);
}

async function deleteApp() {
  if (!confirm('Delete this application?')) return;
  await axios.delete(`/api/applications/${props.application._id}`);
  emit('deleted');
}
</script>

<style scoped>
.app-card {
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1rem 1.25rem;
  margin-bottom: 0.6rem;
  cursor: pointer;
  transition: border-color 0.15s;
}
.app-card:hover { border-color: var(--primary); }
.app-card-main { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
.app-title { font-weight: 600; font-size: 0.95rem; }
.app-meta { color: var(--text-muted); font-size: 0.82rem; margin-top: 0.2rem; }
.app-resume { margin-top: 0.2rem; font-size: 0.8rem; }
.app-right { display: flex; align-items: center; gap: 0.6rem; flex-shrink: 0; }
.score-mini {
  width: 40px; height: 40px;
  border-radius: 50%;
  border: 2px solid;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 700;
}
.score-mini.high   { border-color: var(--success); color: var(--success); }
.score-mini.medium { border-color: var(--warning); color: var(--warning); }
.score-mini.low    { border-color: var(--danger);  color: var(--danger); }
</style>
