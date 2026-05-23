const axios = require('axios');

const LM_STUDIO_URL = process.env.LM_STUDIO_URL || 'http://host.docker.internal:1234';
const LM_MODEL = process.env.LM_MODEL || 'lmstudio-community/Qwen3.5-9B-GGUF/Qwen3.5-9B-Q4_K_M.gguf';

const SYSTEM_PROMPT = `You are an expert job application assistant. When given a resume and job posting, you analyze them and return a JSON object with these exact fields:
- tailoredResume: The resume rewritten to highlight experience most relevant to this job, preserving all factual details
- coverLetter: A compelling, professional cover letter tailored to this specific role and company
- alignmentScore: An integer from 0 to 100 representing how well the candidate's background matches the job requirements
- alignmentSummary: 2-3 sentences explaining the score, noting key matches and gaps
- missingKeywords: An array of important skills/technologies/keywords from the job description that are absent from the resume
- strengths: An array of 3-5 specific strengths from the resume that align with this job

Return ONLY valid JSON with no markdown code fences or extra text.`;

async function analyzeApplication(resumeContent, jobContent) {
  const response = await axios.post(`${LM_STUDIO_URL}/v1/chat/completions`, {
    model: LM_MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `RESUME:\n${resumeContent}\n\nJOB POSTING:\n${jobContent}` },
    ],
    max_tokens: 4096,
    temperature: 0.3,
  });

  let text = response.data.choices[0].message.content.trim();
  // Strip markdown code fences that some models add despite instructions
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  return JSON.parse(text);
}

module.exports = { analyzeApplication };
