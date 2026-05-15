<template>
  <div>
    <div class="page-header">
      <h1>Analyze Job</h1>
      <p>Let AI tailor your resume, write a cover letter, and score your fit</p>
    </div>

    <div v-if="!result" class="grid-2" style="align-items:start">
      <!-- Resume selection -->
      <div class="card">
        <h2 style="font-size:1rem;font-weight:600;margin-bottom:1rem">📄 Your Resume</h2>
        <div class="tabs">
          <button class="tab" :class="{ active: resumeTab === 'saved' }" @click="resumeTab = 'saved'">Saved Resume</button>
          <button class="tab" :class="{ active: resumeTab === 'paste' }" @click="resumeTab = 'paste'">Paste Text</button>
        </div>

        <div v-if="resumeTab === 'saved'">
          <div v-if="resumesLoading" class="text-muted text-sm">Loading...</div>
          <div v-else-if="resumes.length === 0" class="empty-state" style="padding:1.5rem">
            <p>No resumes saved. <router-link to="/resumes">Add one</router-link>.</p>
          </div>
          <div v-else>
            <div
              v-for="r in resumes"
              :key="r._id"
              class="resume-option"
              :class="{ selected: selectedResumeId === r._id }"
              @click="selectedResumeId = r._id"
            >
              <div style="font-weight:500">{{ r.name }}</div>
              <div class="text-muted text-sm">{{ formatDate(r.createdAt) }}</div>
            </div>
          </div>
        </div>

        <div v-if="resumeTab === 'paste'">
          <textarea v-model="pastedResume" rows="10" placeholder="Paste your resume text here..."></textarea>
        </div>
      </div>

      <!-- Job posting -->
      <div class="card">
        <h2 style="font-size:1rem;font-weight:600;margin-bottom:1rem">💼 Job Posting</h2>
        <div class="tabs">
          <button class="tab" :class="{ active: jobTab === 'url' }" @click="jobTab = 'url'">Paste URL</button>
          <button class="tab" :class="{ active: jobTab === 'text' }" @click="jobTab = 'text'">Paste Text</button>
        </div>

        <div v-if="jobTab === 'url'">
          <div class="form-group">
            <label>Job Posting URL</label>
            <input v-model="jobUrl" type="url" placeholder="https://jobs.example.com/..." />
          </div>
          <div class="form-group">
            <label>Job Title (optional)</label>
            <input v-model="jobTitle" type="text" placeholder="e.g. Senior Software Engineer" />
          </div>
          <div class="form-group">
            <label>Company (optional)</label>
            <input v-model="jobCompany" type="text" placeholder="e.g. Acme Corp" />
          </div>
        </div>

        <div v-if="jobTab === 'text'">
          <div class="form-group">
            <label>Job Title (optional)</label>
            <input v-model="jobTitle" type="text" placeholder="e.g. Senior Software Engineer" />
          </div>
          <div class="form-group">
            <label>Company (optional)</label>
            <input v-model="jobCompany" type="text" placeholder="e.g. Acme Corp" />
          </div>
          <div class="form-group">
            <label>Job Description</label>
            <textarea v-model="jobText" rows="8" placeholder="Paste the job description here..."></textarea>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!result" class="mt-2">
      <div class="alert alert-error" v-if="error">{{ error }}</div>
      <button class="btn btn-primary" :disabled="!canAnalyze || analyzing" @click="runAnalysis" style="width:100%;justify-content:center;padding:0.75rem">
        <span v-if="analyzing" class="spinner"></span>
        {{ analyzing ? 'Analyzing with AI...' : '✨ Analyze & Generate' }}
      </button>
      <p class="text-muted text-sm mt-1" style="text-align:center">This may take 15–30 seconds</p>
    </div>

    <!-- Results -->
    <div v-if="result">
      <div class="flex-between mb-2">
        <h2 style="font-size:1.1rem;font-weight:700">Analysis Results</h2>
        <button class="btn btn-secondary btn-sm" @click="reset">← New Analysis</button>
      </div>

      <div class="grid-2 mb-2" style="align-items:start">
        <!-- Score -->
        <div class="card" style="text-align:center">
          <div class="text-muted text-sm mb-2">Alignment Score</div>
          <div class="score-ring" style="margin:0 auto">
            <div class="score-circle" :class="scoreClass">{{ result.alignmentScore }}</div>
          </div>
          <p class="text-sm mt-2" style="color:var(--text-muted)">{{ result.alignmentSummary }}</p>
        </div>

        <!-- Keywords & strengths -->
        <div class="card">
          <div class="mb-2">
            <div style="font-weight:600;margin-bottom:0.5rem;font-size:0.9rem">Missing Keywords</div>
            <div v-if="result.missingKeywords.length === 0" class="text-muted text-sm">None — great coverage!</div>
            <span v-for="kw in result.missingKeywords" :key="kw" class="chip chip-missing">{{ kw }}</span>
          </div>
          <hr class="divider" />
          <div>
            <div style="font-weight:600;margin-bottom:0.5rem;font-size:0.9rem">Key Strengths</div>
            <ul style="padding-left:1.2rem;font-size:0.875rem;line-height:1.7">
              <li v-for="s in result.strengths" :key="s">{{ s }}</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Tailored resume & cover letter tabs -->
      <div class="card">
        <div class="tabs">
          <button class="tab" :class="{ active: resultTab === 'resume' }" @click="resultTab = 'resume'">Tailored Resume</button>
          <button class="tab" :class="{ active: resultTab === 'cover' }" @click="resultTab = 'cover'">Cover Letter</button>
        </div>

        <div v-if="resultTab === 'resume'">
          <textarea v-model="result.tailoredResume" rows="20" style="font-family:monospace;font-size:0.82rem"></textarea>
        </div>
        <div v-if="resultTab === 'cover'">
          <textarea v-model="result.coverLetter" rows="20"></textarea>
        </div>
      </div>

      <!-- Save as application -->
      <div class="card mt-2">
        <h3 style="font-size:0.95rem;font-weight:600;margin-bottom:1rem">Track This Application</h3>
        <div class="grid-2">
          <div class="form-group">
            <label>Status</label>
            <select v-model="saveStatus">
              <option value="pending">Pending (haven't applied yet)</option>
              <option value="applied">Applied</option>
              <option value="interviewing">Interviewing</option>
            </select>
          </div>
          <div class="form-group">
            <label>Applied Date</label>
            <input type="date" v-model="saveAppliedAt" />
          </div>
        </div>
        <div class="form-group">
          <label>Notes</label>
          <textarea v-model="saveNotes" rows="3" placeholder="Any notes about this application..."></textarea>
        </div>
        <div class="alert alert-error" v-if="saveError">{{ saveError }}</div>
        <div class="alert alert-success" v-if="saved">Saved! <router-link :to="`/applications/${savedId}`">View application →</router-link></div>
        <button v-if="!saved" class="btn btn-primary" :disabled="saving" @click="saveApplication">
          <span v-if="saving" class="spinner"></span>
          {{ saving ? 'Saving...' : 'Save Application' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';

const resumes = ref([]);
const resumesLoading = ref(true);
const resumeTab = ref('saved');
const jobTab = ref('url');

const selectedResumeId = ref('');
const pastedResume = ref('');
const jobUrl = ref('');
const jobTitle = ref('');
const jobCompany = ref('');
const jobText = ref('');

const analyzing = ref(false);
const error = ref('');
const result = ref(null);
const resultTab = ref('resume');
const savedJobId = ref('');
const savedResumeId = ref('');

const saveStatus = ref('pending');
const saveAppliedAt = ref('');
const saveNotes = ref('');
const saving = ref(false);
const saveError = ref('');
const saved = ref(false);
const savedId = ref('');

const canAnalyze = computed(() => {
  const hasResume = resumeTab.value === 'saved' ? !!selectedResumeId.value : !!pastedResume.value.trim();
  const hasJob = jobTab.value === 'url' ? !!jobUrl.value.trim() : !!jobText.value.trim();
  return hasResume && hasJob;
});

const scoreClass = computed(() => {
  if (!result.value) return '';
  const s = result.value.alignmentScore;
  if (s >= 70) return 'score-high';
  if (s >= 40) return 'score-medium';
  return 'score-low';
});

function formatDate(d) {
  return new Date(d).toLocaleDateString();
}

function reset() {
  result.value = null;
  saved.value = false;
  error.value = '';
}

async function runAnalysis() {
  analyzing.value = true;
  error.value = '';
  try {
    // 1. Ensure we have a resume ID
    let resumeId = selectedResumeId.value;
    if (resumeTab.value === 'paste') {
      const { data } = await axios.post('/api/resumes/text', {
        name: 'Pasted Resume (temp)',
        content: pastedResume.value,
      });
      resumeId = data._id;
    }
    savedResumeId.value = resumeId;

    // 2. Ensure we have a job posting ID
    let jobId;
    if (jobTab.value === 'url') {
      const { data } = await axios.post('/api/jobs/parse-url', {
        url: jobUrl.value,
        title: jobTitle.value,
        company: jobCompany.value,
      });
      jobId = data._id;
    } else {
      const { data } = await axios.post('/api/jobs/text', {
        title: jobTitle.value,
        company: jobCompany.value,
        content: jobText.value,
      });
      jobId = data._id;
    }
    savedJobId.value = jobId;

    // 3. Run AI analysis
    const { data } = await axios.post('/api/analyze', { resumeId, jobPostingId: jobId });
    result.value = data;
    savedId.value = data._id;
    saved.value = true;
  } catch (e) {
    error.value = e.response?.data?.error || 'Analysis failed. Please try again.';
  } finally {
    analyzing.value = false;
  }
}

async function saveApplication() {
  if (!result.value) return;
  saving.value = true;
  saveError.value = '';
  try {
    const { data } = await axios.patch(`/api/applications/${result.value._id}`, {
      status: saveStatus.value,
      notes: saveNotes.value,
      appliedAt: saveAppliedAt.value || undefined,
      tailoredResume: result.value.tailoredResume,
      coverLetter: result.value.coverLetter,
    });
    savedId.value = data._id;
    saved.value = true;
  } catch (e) {
    saveError.value = e.response?.data?.error || 'Save failed';
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  const { data } = await axios.get('/api/resumes');
  resumes.value = data;
  resumesLoading.value = false;
});
</script>

<style scoped>
.resume-option {
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  cursor: pointer;
  margin-bottom: 0.5rem;
  transition: all 0.15s;
}
.resume-option:hover { border-color: var(--primary); }
.resume-option.selected { border-color: var(--primary); background: rgba(108,99,255,0.08); }
</style>
