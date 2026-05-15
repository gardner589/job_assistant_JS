<template>
  <div>
    <div class="page-header">
      <h1>Dashboard</h1>
      <p>Your AI-powered job application overview</p>
    </div>

    <div class="grid-3 mb-2">
      <div class="card">
        <div class="text-muted text-sm mb-1">Total Applications</div>
        <div style="font-size:2rem;font-weight:800">{{ applications.length }}</div>
      </div>
      <div class="card">
        <div class="text-muted text-sm mb-1">Active (Applied / Interviewing)</div>
        <div style="font-size:2rem;font-weight:800;color:var(--info)">{{ activeCount }}</div>
      </div>
      <div class="card">
        <div class="text-muted text-sm mb-1">Avg. Alignment Score</div>
        <div style="font-size:2rem;font-weight:800;" :style="{ color: scoreColor(avgScore) }">
          {{ avgScore > 0 ? avgScore + '%' : '—' }}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="flex-between mb-2">
        <h2 style="font-size:1rem;font-weight:600">Recent Applications</h2>
        <router-link to="/analyze" class="btn btn-primary btn-sm">+ New Analysis</router-link>
      </div>

      <div v-if="loading" class="empty-state"><div class="spinner"></div></div>

      <div v-else-if="applications.length === 0" class="empty-state">
        <div class="icon">📋</div>
        <p>No applications yet.</p>
        <router-link to="/analyze" class="btn btn-primary mt-2">Analyze your first job</router-link>
      </div>

      <div v-else>
        <ApplicationCard
          v-for="app in applications.slice(0, 5)"
          :key="app._id"
          :application="app"
          @deleted="fetchData"
        />
        <div v-if="applications.length > 5" class="mt-2 text-center">
          <router-link to="/applications" class="btn btn-secondary btn-sm">View all {{ applications.length }} applications</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import ApplicationCard from '../components/ApplicationCard.vue';

const applications = ref([]);
const loading = ref(true);

const activeCount = computed(() =>
  applications.value.filter(a => ['applied', 'interviewing'].includes(a.status)).length
);

const avgScore = computed(() => {
  const scored = applications.value.filter(a => a.alignmentScore != null);
  if (!scored.length) return 0;
  return Math.round(scored.reduce((s, a) => s + a.alignmentScore, 0) / scored.length);
});

function scoreColor(s) {
  if (s >= 70) return 'var(--success)';
  if (s >= 40) return 'var(--warning)';
  return 'var(--danger)';
}

async function fetchData() {
  loading.value = true;
  const { data } = await axios.get('/api/applications');
  applications.value = data;
  loading.value = false;
}

onMounted(fetchData);
</script>
