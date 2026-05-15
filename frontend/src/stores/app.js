import { defineStore } from 'pinia';
import axios from 'axios';

export const useAppStore = defineStore('app', {
  state: () => ({
    resumes: [],
    applications: [],
  }),
  actions: {
    async fetchResumes() {
      const { data } = await axios.get('/api/resumes');
      this.resumes = data;
    },
    async fetchApplications() {
      const { data } = await axios.get('/api/applications');
      this.applications = data;
    },
  },
});
