<template>
  <div v-if="loading" class="empty-state"><div class="spinner"></div></div>

  <div v-else-if="!app" class="empty-state card">
    <p>Application not found.</p>
    <router-link to="/applications" class="btn btn-secondary mt-2">← Back</router-link>
  </div>

  <div v-else>
    <!-- Header -->
    <div class="page-header flex-between">
      <div>
        <div class="text-muted text-sm mb-1">
          <router-link to="/applications" style="color:var(--text-muted)">Applications</router-link> /
          {{ app.jobPostingId?.company }}
        </div>
        <h1>{{ app.jobPostingId?.title || 'Untitled Role' }}</h1>
        <div class="flex gap-1 mt-1" style="align-items:center">
          <span class="badge" :class="`badge-${app.status}`">{{ app.status }}</span>
          <span class="text-muted text-sm">{{ app.jobPostingId?.company }}</span>
          <span v-if="app.appliedAt" class="text-muted text-sm">· Applied {{ formatDate(app.appliedAt) }}</span>
        </div>
      </div>
      <div class="score-ring">
        <div class="score-circle" :class="scoreClass">{{ app.alignmentScore }}</div>
        <div class="text-muted" style="font-size:0.75rem">Match %</div>
      </div>
    </div>

    <div class="grid-2 mb-2" style="align-items:start">
      <!-- Left: AI content tabs -->
      <div class="card">
        <div class="tabs">
          <button class="tab" :class="{ active: tab === 'resume' }" @click="tab = 'resume'">Tailored Resume</button>
          <button class="tab" :class="{ active: tab === 'cover' }" @click="tab = 'cover'">Cover Letter</button>
          <button class="tab" :class="{ active: tab === 'analysis' }" @click="tab = 'analysis'">Analysis</button>
        </div>

        <div v-if="tab === 'resume'">
          <textarea v-model="editResume" rows="22" style="font-family:monospace;font-size:0.82rem"></textarea>
        </div>
        <div v-if="tab === 'cover'">
          <textarea v-model="editCover" rows="22"></textarea>
        </div>
        <div v-if="tab === 'analysis'">
          <p class="text-sm mb-2" style="line-height:1.6">{{ app.alignmentSummary }}</p>
          <hr class="divider" />
          <div class="mb-2">
            <div style="font-weight:600;font-size:0.875rem;margin-bottom:0.5rem">Missing Keywords</div>
            <div v-if="!app.missingKeywords.length" class="text-muted text-sm">None detected — great coverage!</div>
            <span v-for="kw in app.missingKeywords" :key="kw" class="chip chip-missing">{{ kw }}</span>
          </div>
          <hr class="divider" />
          <div>
            <div style="font-weight:600;font-size:0.875rem;margin-bottom:0.5rem">Strengths</div>
            <ul style="padding-left:1.2rem;font-size:0.875rem;line-height:1.8">
              <li v-for="s in app.strengths" :key="s">{{ s }}</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Right: tracking panel -->
      <div class="card">
        <h3 style="font-size:0.95rem;font-weight:600;margin-bottom:1rem">Application Tracking</h3>

        <div class="form-group">
          <label>Status</label>
          <select v-model="editStatus">
            <option value="pending">Pending</option>
            <option value="applied">Applied</option>
            <option value="interviewing">Interviewing</option>
            <option value="offered">Offered</option>
            <option value="rejected">Rejected</option>
            <option value="withdrawn">Withdrawn</option>
          </select>
        </div>

        <div class="form-group">
          <label>Applied Date</label>
          <input type="date" v-model="editAppliedAt" />
        </div>

        <div class="form-group">
          <label>Notes</label>
          <textarea v-model="editNotes" rows="6" placeholder="Interview notes, follow-up dates, contacts..."></textarea>
        </div>

        <div class="alert alert-error" v-if="saveError">{{ saveError }}</div>
        <div class="alert alert-success" v-if="saveSuccess">Changes saved.</div>

        <button class="btn btn-primary" :disabled="saving" @click="save" style="width:100%;justify-content:center">
          <span v-if="saving" class="spinner"></span>
          {{ saving ? 'Saving...' : 'Save Changes' }}
        </button>

        <hr class="divider" />

        <div class="text-muted text-sm">
          <div>Resume: <strong>{{ app.resumeId?.name }}</strong></div>
          <div v-if="app.jobPostingId?.url" class="mt-1">
            <a :href="app.jobPostingId.url" target="_blank" style="color:var(--primary)">View original posting ↗</a>
          </div>
          <div class="mt-1">Created {{ formatDate(app.createdAt) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const app = ref(null);
const loading = ref(true);

const tab = ref('resume');
const editResume = ref('');
const editCover = ref('');
const editStatus = ref('pending');
const editAppliedAt = ref('');
const editNotes = ref('');

const saving = ref(false);
const saveError = ref('');
const saveSuccess = ref(false);

const scoreClass = computed(() => {
  if (!app.value) return '';
  const s = app.value.alignmentScore;
  if (s >= 70) return 'score-high';
  if (s >= 40) return 'score-medium';
  return 'score-low';
});

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString();
}

async function save() {
  saving.value = true;
  saveError.value = '';
  saveSuccess.value = false;
  try {
    const { data } = await axios.patch(`/api/applications/${app.value._id}`, {
      status: editStatus.value,
      notes: editNotes.value,
      appliedAt: editAppliedAt.value || undefined,
      tailoredResume: editResume.value,
      coverLetter: editCover.value,
    });
    app.value = data;
    saveSuccess.value = true;
    setTimeout(() => { saveSuccess.value = false; }, 3000);
  } catch (e) {
    saveError.value = e.response?.data?.error || 'Save failed';
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  const { data } = await axios.get(`/api/applications/${route.params.id}`);
  app.value = data;
  editResume.value = data.tailoredResume || '';
  editCover.value = data.coverLetter || '';
  editStatus.value = data.status || 'pending';
  editNotes.value = data.notes || '';
  editAppliedAt.value = data.appliedAt ? new Date(data.appliedAt).toISOString().split('T')[0] : '';
  loading.value = false;
});
</script>
