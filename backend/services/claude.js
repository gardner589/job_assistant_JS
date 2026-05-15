const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are an expert job application assistant. When given a resume and job posting, you analyze them and return a JSON object with these exact fields:
- tailoredResume: The resume rewritten to highlight experience most relevant to this job, preserving all factual details
- coverLetter: A compelling, professional cover letter tailored to this specific role and company
- alignmentScore: An integer from 0 to 100 representing how well the candidate's background matches the job requirements
- alignmentSummary: 2-3 sentences explaining the score, noting key matches and gaps
- missingKeywords: An array of important skills/technologies/keywords from the job description that are absent from the resume
- strengths: An array of 3-5 specific strengths from the resume that align with this job

Return ONLY valid JSON with no markdown code fences or extra text.`;

async function analyzeApplication(resumeContent, jobContent) {
  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `RESUME:\n${resumeContent}\n\nJOB POSTING:\n${jobContent}`,
      },
    ],
  });

  const text = message.content[0].text.trim();
  return JSON.parse(text);
}

module.exports = { analyzeApplication };
