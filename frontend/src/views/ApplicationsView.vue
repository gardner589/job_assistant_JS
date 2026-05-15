<template>
  <div>
    <div class="page-header flex-between">
      <div>
        <h1>Applications</h1>
        <p>Track every job you've applied to</p>
      </div>
      <router-link to="/analyze" class="btn btn-primary">+ New Analysis</router-link>
    </div>

    <!-- Filters -->
    <div class="card mb-2">
      <div class="flex gap-2" style="flex-wrap:wrap;align-items:center">
        <select v-model="filterStatus" style="width:auto">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="applied">Applied</option>
          <option value="interviewing">Interviewing</option>
          <option value="offered">Offered</option>
          <option value="rejected">Rejected</option>
          <option value="withdrawn">Withdrawn</option>
        </select>
        <input v-model="search" type="text" placeholder="Search by title or company..." style="flex:1;min-width:200px" />
      </div>
    </div>

    <div v-if="loading" class="empty-state card"><div class="spinner"></div></div>

    <div v-else-if="filtered.length === 0" class="empty-state card">
      <div class="icon">📋</div>
      <p>No applications found.</p>
      <router-link to="/analyze" class="btn btn-primary mt-2">Analyze a job posting</router-link>
    </div>

    <div v-else>
      <ApplicationCard
        v-for="app in filtered"
        :key="app._id"
        :application="app"
        @deleted="fetchApplications"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import ApplicationCard from '../components/ApplicationCard.vue';

const applications = ref([]);
const loading = ref(true);
const filterStatus = ref('');
const search = ref('');

const filtered = computed(() => {
  let list = applications.value;
  if (filterStatus.value) list = list.filter(a => a.status === filterStatus.value);
  if (search.value.trim()) {
    const q = search.value.toLowerCase();
    list = list.filter(a =>
      a.jobPostingId?.title?.toLowerCase().includes(q) ||
      a.jobPostingId?.company?.toLowerCase().includes(q)
    );
  }
  return list;
});

async function fetchApplications() {
  loading.value = true;
  const { data } = await axios.get('/api/applications');
  applications.value = data;
  loading.value = false;
}

onMounted(fetchApplications);
</script>
