# BriefReady

**Clarify before you build.** BriefReady is an AI-assisted project brief
generator that turns informal, vague or incomplete client requests into
structured, editable briefs. It separates confirmed requirements from
unclear items and missing decisions, and helps users prepare
clarification questions before development begins.

## Live links

-   **Live application:** https://brief-ready-phi-tawny.vercel.app
-   **GitHub repository:** https://github.com/murali-baswa/BriefReady
-   **Backend service:** https://briefready-backend-7sj0.onrender.com

## Features

-   Submit a client's original project request for AI-assisted analysis.
-   Generate a structured brief containing:
    -   Project overview
    -   Confirmed requirements
    -   Unclear requirements
    -   Missing decisions
    -   Deliverables checklist
    -   Client questions / next steps
-   Edit the generated brief and track checklist completion.
-   Copy the brief.
-   Save and load a draft using browser Local Storage.
-   View Requirement Traceability mappings that connect confirmed
    requirements to phrases in the original request.
-   Export briefs as PDF and DOCX.
-   View Project History, reopen saved generated projects and delete
    individual history entries.
-   Validate request input and handle invalid requests / generation
    failures.

## Technology stack

  Layer                 Technology
  --------------------- ------------------------------------
  Frontend              React 19, Vite, custom CSS
  Backend               Python, Flask, Flask-CORS
  AI                    Google Gemini API (`google-genai`)
  PDF export            jsPDF
  DOCX export           `docx`
  Browser persistence   Local Storage
  Frontend hosting      Vercel
  Backend hosting       Render
  Version control       Git and GitHub

## Architecture

``` text
User
  |
  v
React + Vite frontend
  |
  | POST /api/generate
  v
Flask backend
  |
  v
Gemini API
  |
  v
Structured JSON brief
  |
  v
Frontend review / traceability / checklist
  |             |              |
  v             v              v
Local Storage  PDF export     DOCX export
(draft/history)
```

## Project structure

``` text
BriefReady/
├── backend/
│   ├── app.py
│   ├── ai_service.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```

The local Python virtual environment (`backend/venv/`) and secret
environment file (`backend/.env`) are not committed to Git.

## Run locally

### Prerequisites

-   Node.js and npm
-   Python 3.10 or later
-   A Gemini API key

### 1. Clone the repository

``` bash
git clone https://github.com/murali-baswa/BriefReady.git
cd BriefReady
```

### 2. Configure the backend

Open a terminal:

``` bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows CMD**

``` cmd
venv\Scripts\activate
```

**macOS / Linux**

``` bash
source venv/bin/activate
```

Install dependencies:

``` bash
pip install -r requirements.txt
```

Create a `.env` file inside `backend/` based on `.env.example` and add
your own key:

``` env
GEMINI_API_KEY=your_gemini_api_key
```

Never commit `.env` or expose the API key in frontend code.

Start the backend:

``` bash
python app.py
```

The Flask API runs locally at `http://127.0.0.1:5000`.

### 3. Configure the frontend

Open a second terminal:

``` bash
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally
`http://localhost:5173`).

**Local API configuration:** When running locally, the frontend API
request should point to `http://127.0.0.1:5000/api/generate`. For
production, it must point to the deployed Render endpoint:
`https://briefready-backend-7sj0.onrender.com/api/generate`.

Do not deploy a frontend build that points to `127.0.0.1`; that address
refers to each visitor's own computer.

## Production build

From the `frontend/` directory:

``` bash
npm run build
```

Vite writes the production build to `frontend/dist/`.

## Round 3 improvements

### 1. Improve Accuracy

-   Refined instructions to avoid inventing requirements.
-   Tested normal, vague, incomplete and conflicting sample requests.
-   Added backend checks for required response fields and data types.
-   Added input validation for malformed JSON, missing request values,
    non-text input and requests longer than 10,000 characters.

### 2. Trace Requirements

-   Added `requirement_traceability` to the generated brief.
-   Each mapping connects a confirmed requirement to source wording from
    the original client request.
-   Backend validation checks that the source phrase is present in the
    original request and that the mapped requirement is in the confirmed
    list.

**Limitation:** Phrase-presence validation does not prove semantic
correctness. Users must review the interpretation and confirm it with
the client.

### 3. Export & History

-   Added PDF export using jsPDF.
-   Added DOCX export using the `docx` package.
-   Added local Project History with reopen and delete actions.
-   Drafts and history are stored in browser Local Storage.

## Testing performed

Manual checks reported for the Round 3 build:

-   Normal clothing e-commerce request generated a structured brief.
-   Vague request ("I need a website for my business") surfaced items
    requiring clarification.
-   Conflicting request involving online purchases and missing
    payment/checkout details was checked.
-   Empty input displayed a validation message.
-   Invalid backend payloads were checked: malformed JSON, missing
    request field, non-text request and request over 10,000 characters.
-   Requirement traceability displayed source phrases and backend
    substring validation was exercised.
-   PDF and DOCX exports downloaded and opened.
-   Project History displayed generated entries; reopening, deleting an
    entry and adding another generated project were checked.
-   Refresh and saved-draft restoration were checked.
-   Vite production build completed successfully.
-   Live Vercel frontend was tested against the Render backend.

These are manual checks, not a claim of comprehensive automated test
coverage or formal accuracy benchmarking.

## Privacy and limitations

-   The Gemini API key belongs in the backend environment and must not
    be committed.
-   Drafts and Project History are stored locally in the browser, on the
    same browser profile and website origin. They do not synchronize
    across devices and can be lost when browser storage is cleared.
-   Local history is not a server-side account or cloud database. Avoid
    entering sensitive client information unnecessarily, especially on
    shared devices.
-   AI output is a draft for human review, not a substitute for client
    confirmation.
-   Gemini service availability, quota and response time may affect
    generation.
-   The current frontend production build may show a Vite large-chunk
    warning; the build itself completes successfully.

## Roadmap

1.  Add automated backend regression tests for normal, vague,
    conflicting, incomplete and boundary-length requests.
2.  Improve semantic evidence checks and flag weak or overly short
    source phrases.
3.  Consider opt-in encrypted cloud storage, authentication, retention
    controls and cross-device history after a privacy review.
4.  Improve bundle splitting, accessibility and responsive testing.
5.  Explore reusable templates, team collaboration and
    project-management integrations based on user feedback.

## Team

**Team TECHONE**\
CodeUnited India 2026 --- Round 3

**Core principle:** Never present an assumption as a confirmed
requirement.
