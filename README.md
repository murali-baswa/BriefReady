# BriefReady – AI Project Assistant

**Turn unclear client requests into clear, structured project briefs.**

BriefReady is an AI-powered project planning assistant that transforms vague client requests into organized project briefs. It helps developers understand what the client has confirmed, what needs clarification, and which important decisions are still missing before development begins.

## Problem Statement

Clients often provide project requirements using unclear or incomplete descriptions. Developers may misunderstand expectations, make incorrect assumptions, or miss important requirements.

BriefReady addresses this problem by analyzing the original client request and organizing the information into a structured project brief.

## Key Features

- **AI-Powered Analysis:** Uses Google Gemini AI to analyze client requests.
- **Original Request Preservation:** Retains the exact wording provided by the client.
- **Confirmed Requirements:** Identifies requirements explicitly mentioned by the client.
- **Unclear Requirements:** Highlights vague words and statements that need clarification.
- **Missing Decisions:** Identifies important information that the client has not provided.
- **Project Overview:** Generates a meaningful summary of the project.
- **Deliverables Checklist:** Provides suggested project outputs that can be reviewed and checked off.
- **Client Questions:** Generates useful questions to clarify project scope.
- **Editable Brief:** Allows users to review and edit generated content.
- **Copy Brief:** Copies the generated project brief.
- **Save and Load Draft:** Saves drafts in browser local storage and allows users to load them later.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Frontend Development | Vite |
| Styling | CSS |
| Backend | Python Flask |
| AI Integration | Google Gemini API |
| API Communication | REST API |
| Cross-Origin Support | Flask-CORS |
| Environment Configuration | Python dotenv |
| Local Draft Storage | Browser Local Storage |
| Version Control | Git and GitHub |

## System Architecture

1. User enters the original client request in the React frontend.
2. The frontend sends the request to the Flask backend.
3. The backend sends the request to Google Gemini AI.
4. Gemini analyzes the request and returns structured JSON.
5. The backend validates and returns the generated brief.
6. The frontend displays the results for editing and review.
7. Users can copy or save their project briefs.

## Project Structure

```text
BriefReady/
│
├── backend/
│   ├── app.py
│   ├── ai_service.py
│   ├── requirements.txt
│   ├── .env.example
│   └── venv/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── ...
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3
- Node.js and npm
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/murali-baswa/BriefReady.git
cd BriefReady
```

### 2. Set up the backend

```bash
cd backend
py -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure the Gemini API key

Create a `.env` file inside the backend folder:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
```

Never upload your actual API key to GitHub.

### 4. Start the backend

```bash
python app.py
```

Backend address:

`http://127.0.0.1:5000`

### 5. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend address:

`http://localhost:5173`

## Example Input

"Build a modern e-commerce website for my clothing business and complete it ASAP. I need customers to browse products and purchase clothes online."

## Expected Output

BriefReady organizes the request into:

- Original Client Request
- Project Overview
- Confirmed Requirements
- Unclear Requirements
- Missing Decisions
- Deliverables Checklist
- Questions for the Client

## Security and Privacy

- Gemini API credentials are stored in backend environment variables.
- API keys must never be committed to the public repository.
- Generated drafts are stored in the user's browser local storage.
- AI-generated suggestions should be reviewed by a human before being treated as confirmed requirements.

## Future Enhancements

- PDF and DOCX export.
- User authentication and project history.
- Team collaboration.
- Integration with project management platforms such as Trello and Jira.
- Multilingual project brief generation.
- Support for additional AI providers.

## Project Information

**Project Name:** BriefReady – AI Project Assistant

**Purpose:** Convert unclear client requests into clear and structured project briefs.

**Repository:** https://github.com/murali-baswa/BriefReady

---

*BriefReady – Clarify before you build.*