<template>
  <div>
    <div class="page-header">
      <h1>Resumes</h1>
      <p>Upload and manage your resumes</p>
    </div>

    <div class="card mb-2">
      <h2 style="font-size:1rem;font-weight:600;margin-bottom:1rem">Add Resume</h2>

      <div class="tabs">
        <button class="tab" :class="{ active: tab === 'upload' }" @click="tab = 'upload'">📁 PDF Upload</button>
        <button class="tab" :class="{ active: tab === 'text' }" @click="tab = 'text'">✏️ Paste Text</button>
      </div>

      <div v-if="tab === 'upload'">
        <div class="form-group">
          <label>Resume Name</label>
          <input v-model="uploadName" type="text" placeholder="e.g. Senior Developer Resume" />
        </div>
        <div
          class="upload-zone"
          :class="{ 'drag-over': dragging }"
          @click="$refs.fileInput.click()"
          @dragover.prevent="dragging = true"
          @dragleave="dragging = false"
          @drop.prevent="onDrop"
        >
          <input ref="fileInput" type="file" accept=".pdf" @change="onFileChange" />
          <div style="font-size:2rem;margin-bottom:0.5rem">📄</div>
          <p>{{ selectedFile ? selectedFile.name : 'Click or drag a PDF here' }}</p>
          <p class="text-muted text-sm mt-1">PDF only, max 10MB</p>
        </div>
        <div class="alert alert-error mt-1" v-if="uploadError">{{ uploadError }}</div>
        <button class="btn btn-primary mt-2" :disabled="!selectedFile || uploading" @click="submitUpload">
          <span v-if="uploading" class="spinner"></span>
          {{ uploading ? 'Uploading...' : 'Upload Resume' }}
        </button>
      </div>

      <div v-if="tab === 'text'">
        <div class="form-group">
          <label>Resume Name</label>
          <input v-model="textName" type="text" placeholder="e.g. Marketing Resume 2025" />
        </div>
        <div class="form-group">
          <label>Resume Content</label>
          <textarea v-model="textContent" rows="12" placeholder="Paste your resume text here..."></textarea>
        </div>
        <div class="alert alert-error" v-if="textError">{{ textError }}</div>
        <button class="btn btn-primary" :disabled="!textName || !textContent || savingText" @click="submitText">
          <span v-if="savingText" class="spinner"></span>
          {{ savingText ? 'Saving...' : 'Save Resume' }}
        </button>
      </div>
    </div>

    <div class="card">
      <h2 style="font-size:1rem;font-weight:600;margin-bottom:1rem">Saved Resumes</h2>
      <div v-if="loading" class="empty-state"><div class="spinner"></div></div>
      <div v-else-if="resumes.length === 0" class="empty-state">
        <div class="icon">📄</div>
        <p>No resumes yet. Add one above.</p>
      </div>
      <div v-else>
        <div v-for="r in resumes" :key="r._id" class="flex-between" style="padding:0.75rem 0;border-bottom:1px solid var(--border)">
          <div>
            <div style="font-weight:500">{{ r.name }}</div>
            <div class="text-muted text-sm">{{ r.filename || 'Text entry' }} · {{ formatDate(r.createdAt) }}</div>
          </div>
          <button class="btn btn-danger btn-sm" @click="deleteResume(r._id)">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const tab = ref('upload');
const resumes = ref([]);
const loading = ref(true);

const uploadName = ref('');
const selectedFile = ref(null);
const dragging = ref(false);
const uploading = ref(false);
const uploadError = ref('');

const textName = ref('');
const textContent = ref('');
const savingText = ref(false);
const textError = ref('');

function formatDate(d) {
  return new Date(d).toLocaleDateString();
}

function onFileChange(e) {
  selectedFile.value = e.target.files[0] || null;
  uploadError.value = '';
}

function onDrop(e) {
  dragging.value = false;
  const file = e.dataTransfer.files[0];
  if (file?.type === 'application/pdf') {
    selectedFile.value = file;
    uploadError.value = '';
  } else {
    uploadError.value = 'Only PDF files are accepted.';
  }
}

async function submitUpload() {
  if (!selectedFile.value) return;
  uploading.value = true;
  uploadError.value = '';
  try {
    const fd = new FormData();
    fd.append('file', selectedFile.value);
    fd.append('name', uploadName.value || selectedFile.value.name.replace('.pdf', ''));
    await axios.post('/api/resumes/upload', fd);
    selectedFile.value = null;
    uploadName.value = '';
    await fetchResumes();
  } catch (e) {
    uploadError.value = e.response?.data?.error || 'Upload failed';
  } finally {
    uploading.value = false;
  }
}

async function submitText() {
  if (!textName.value || !textContent.value) return;
  savingText.value = true;
  textError.value = '';
  try {
    await axios.post('/api/resumes/text', { name: textName.value, content: textContent.value });
    textName.value = '';
    textContent.value = '';
    await fetchResumes();
  } catch (e) {
    textError.value = e.response?.data?.error || 'Save failed';
  } finally {
    savingText.value = false;
  }
}

async function deleteResume(id) {
  if (!confirm('Delete this resume?')) return;
  await axios.delete(`/api/resumes/${id}`);
  await fetchResumes();
}

async function fetchResumes() {
  loading.value = true;
  const { data } = await axios.get('/api/resumes');
  resumes.value = data;
  loading.value = false;
}

onMounted(fetchResumes);
</script>
