# JobAssist AI

A self-hosted job application assistant that uses a local LLM (via [LM Studio](https://lmstudio.ai)) to tailor your resume, write cover letters, and score your fit for any job posting — no cloud API keys required.

## Features

- **Resume manager** — upload PDFs or paste plain text; store multiple versions
- **Job analysis** — paste a job posting URL or text and get back:
  - A tailored resume rewritten to match the role
  - A custom cover letter
  - An alignment score (0–100) with a plain-English summary
  - Missing keywords from the job description
  - Key strengths from your resume that match the role
- **Application tracker** — save analyses, track status (pending / applied / interviewing), log notes and applied dates

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Vue 3 + Vite, served by nginx |
| Backend | Node.js / Express |
| Database | MongoDB 7 |
| AI | Local LLM via LM Studio (OpenAI-compatible API) |
| Orchestration | Docker Compose |

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [LM Studio](https://lmstudio.ai) with a loaded model and the local server running

### Recommended model

**`lmstudio-community/Qwen3.5-9B-GGUF/Qwen3.5-9B-Q4_K_M.gguf`**

Fits comfortably in 16 GB of unified memory (≈5.5 GB), with strong instruction-following and reliable JSON output. Adjust `LM_MODEL` in `docker-compose.yml` if you want to use a different model.

## Setup

### 1. Start LM Studio's local server

1. Open LM Studio → **Local Server** tab
2. Load your model (e.g. Qwen3.5-9B-Q4_K_M)
3. Click **Start Server** (default port: `1234`)

### 2. Clone and start the app

```bash
git clone git@github.com:gardner589/job_assistant_JS.git
cd job_assistant_JS
docker compose up --build -d
```

Open [http://localhost:3000](http://localhost:3000).

## Configuration

Environment variables are set in `docker-compose.yml`:

| Variable | Default | Description |
|---|---|---|
| `LM_STUDIO_URL` | `http://host.docker.internal:1234` | LM Studio server URL (reachable from inside Docker) |
| `LM_MODEL` | `lmstudio-community/Qwen3.5-9B-GGUF/Qwen3.5-9B-Q4_K_M.gguf` | Model identifier as shown in LM Studio |
| `MONGO_URI` | `mongodb://mongodb:27017/job-assistant` | MongoDB connection string |

## Project structure

```
.
├── backend/
│   ├── models/          # Mongoose schemas (Resume, JobPosting, Application)
│   ├── routes/          # Express routes (analyze, jobs, resumes, applications)
│   ├── services/
│   │   ├── claude.js    # LM Studio API client
│   │   └── scraper.js   # Job URL scraper
│   └── server.js
├── frontend/
│   └── src/
│       ├── views/       # Dashboard, AnalyzeView, ResumesView, ApplicationsView
│       └── components/
├── uploads/             # Uploaded resume PDFs (mounted volume)
└── docker-compose.yml
```

## Stopping the app

```bash
docker compose down
```
