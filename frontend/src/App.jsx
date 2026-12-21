
import { useState } from 'react'
import './App.css'

function App() {
  const [request, setRequest] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [completed, setCompleted] = useState([])

  const sampleRequest =
    'Build a modern e-commerce website for my clothing business and complete it ASAP. I need customers to browse products and purchase clothes online.'

  async function generateBrief() {
    if (!request.trim()) {
      setError('Please enter a project request before continuing.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)
    setCompleted([])

    try {
      const response = await fetch(
        'https://briefready-backend-7sj0.onrender.com/api/generate',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ request })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to generate brief.')
      }

      setResult(data)

    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  function updateField(field, value) {
    setResult(prev => ({
      ...prev,
      [field]: value
    }))
  }

  function copyBrief() {
    if (!result) return

    const text = `
BRIEFREADY - PROJECT BRIEF

ORIGINAL REQUEST
${result.original_request || ''}

PROJECT OVERVIEW
${result.project_overview || ''}

CONFIRMED REQUIREMENTS
${(result.confirmed_requirements || []).join('\n')}

UNCLEAR REQUIREMENTS
${(result.unclear_requirements || []).join('\n')}

MISSING DECISIONS
${(result.missing_decisions || []).join('\n')}

DELIVERABLES
${(result.deliverables || []).join('\n')}

CLIENT QUESTIONS
${(result.client_questions || []).join('\n')}
`

    navigator.clipboard.writeText(text)
      .then(() => alert('Project brief copied successfully!'))
      .catch(() => setError('Unable to copy. Please try again.'))
  }

  function saveBrief() {
    if (!result) return

    try {
      localStorage.setItem(
        'briefready_draft',
        JSON.stringify({
          ...result,
          checklistCompleted: completed
        })
      )

      alert('Draft saved successfully!')

    } catch (err) {
      setError('Unable to save the draft.')
    }
  }

  function loadBrief() {
    try {
      const saved = localStorage.getItem('briefready_draft')

      if (!saved) {
        alert('No saved draft found. Please generate and save a brief first.')
        return
      }

      const data = JSON.parse(saved)

      setResult(data)
      setCompleted(data.checklistCompleted || [])
      setError('')

      alert('Draft loaded successfully!')

      setTimeout(() => {
        document.getElementById('results-section')
          ?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          })
      }, 300)

    } catch (err) {
      console.error('Load error:', err)
      alert('Unable to load the saved draft.')
    }
  }

  const sections = [
    {
      key: 'confirmed_requirements',
      title: 'Confirmed Requirements',
      tag: 'CONFIRMED',
      color: 'green',
      description: 'Details explicitly mentioned by the client.'
    },
    {
      key: 'unclear_requirements',
      title: 'Unclear Requirements',
      tag: 'NEEDS CLARIFICATION',
      color: 'amber',
      description: 'Details that require further explanation.'
    },
    {
      key: 'missing_decisions',
      title: 'Missing Decisions',
      tag: 'NOT SPECIFIED',
      color: 'red',
      description: 'Important information not provided.'
    },
    {
      key: 'deliverables',
      title: 'Deliverables Checklist',
      tag: 'PROJECT OUTPUT',
      color: 'blue',
      description: 'Items to be reviewed and completed.'
    },
    {
      key: 'client_questions',
      title: 'Questions for the Client',
      tag: 'NEXT STEPS',
      color: 'purple',
      description: 'Questions to clarify the project scope.'
    }
  ]

  return (
    <div className="app-shell">

      <header className="topbar">
        <div className="nav-content">

          <a className="brand" href="#">
            <span>
              BriefReady<span className="brand-dot">.</span>
            </span>
          </a>

          <div className="nav-right">
            <span className="nav-caption">AI PROJECT ASSISTANT</span>

            <button className="load-button" onClick={loadBrief}>
              Load saved draft
            </button>
          </div>

        </div>
      </header>

      <main className="main-container">

        <section className="hero">

          <div className="eyebrow">
            <span className="eyebrow-dot"></span>
            SMARTER PROJECT PLANNING
          </div>

          <h1>
            Turn unclear requests into
            <span> clear project briefs.</span>
          </h1>

          <p className="hero-description">
            Stop guessing what your client wants. Use AI to identify
            confirmed requirements, unclear details and missing decisions
            before your project begins.
          </p>

        </section>

        <section className="workspace">

          <div className="workspace-heading">
            <div>
              <div className="step-label">STEP 01</div>
              <h2>Start with a client request</h2>
              <p>Paste the original message you received from your client.</p>
            </div>

            <div className="input-icon">✎</div>
          </div>

          <div className="input-area">

            <div className="input-top">
              <label htmlFor="request">PROJECT REQUEST</label>
              <span>{request.length} characters</span>
            </div>

            <textarea
              id="request"
              value={request}
              onChange={e => setRequest(e.target.value)}
              placeholder={`Describe the client's request here...

For example: Build a modern e-commerce website for my clothing business. I want customers to browse products and purchase clothes online. Complete it ASAP.`}
              rows={7}
            />

            <div className="input-footer">
              <span>↳ Original client wording will be preserved.</span>

              <button
                className="sample-button"
                onClick={() => {
                  setRequest(sampleRequest)
                  setError('')
                }}
              >
                Try sample request
              </button>
            </div>

          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="generate-row">

            <div className="privacy-note">
              <span>🔒</span>
              Your request is analyzed to create a draft.
            </div>

            <button
              className="generate-button"
              onClick={generateBrief}
              disabled={loading}
            >
              {loading ? 'Analyzing request...' : 'Generate project brief'}
              {!loading && <span>→</span>}
            </button>

          </div>

        </section>

        <section className="workflow">

          <div className="workflow-heading">
            <h3>From request to clarity</h3>
            <p>A simple process to get your project started right.</p>
          </div>

          <div className="workflow-grid">

            <div className="workflow-card">
              <span className="workflow-number">01</span>
              <h4>Paste your request</h4>
              <p>Enter the original message from your client.</p>
            </div>

            <div className="workflow-card">
              <span className="workflow-number">02</span>
              <h4>Analyze with AI</h4>
              <p>Identify requirements, unclear wording and missing details.</p>
            </div>

            <div className="workflow-card">
              <span className="workflow-number">03</span>
              <h4>Review your brief</h4>
              <p>Edit, organize and copy your project brief.</p>
            </div>

          </div>

        </section>

        {loading && (
          <div className="loading-card">
            <div className="spinner"></div>
            <h3>Analyzing your request</h3>
            <p>Identifying requirements and project decisions...</p>
          </div>
        )}

        {result && (
          <section className="results-section" id="results-section">

            <div className="results-heading">

              <div>
                <div className="step-label">STEP 02</div>
                <h2>Your generated project brief</h2>
                <p>Review and edit the AI-generated content before sharing.</p>
              </div>

              <div className="result-actions">

                <button
                  className="secondary-button"
                  onClick={copyBrief}
                >
                  Copy brief
                </button>

                <button
                  className="generate-button"
                  onClick={saveBrief}
                >
                  Save draft
                </button>

              </div>

            </div>

            <div className="result-card">
              <h3>Original client request</h3>
              <blockquote>
                {result.original_request}
              </blockquote>
            </div>

            <div className="result-card">
              <h3>Project overview</h3>

              <textarea
                value={result.project_overview || ''}
                onChange={e =>
                  updateField('project_overview', e.target.value)
                }
                rows={3}
              />
            </div>

            {sections.map(section => (
              <div className="result-card" key={section.key}>

                <div className="result-card-heading">

                  <div>
                    <h3>{section.title}</h3>
                    <p>{section.description}</p>
                  </div>

                  <span className={`status-tag ${section.color}`}>
                    {section.tag}
                  </span>

                </div>

                {section.key === 'deliverables' ? (

                  <div className="checklist">

                    {(result.deliverables || []).map((item, index) => (
                      <label key={index} className="check-item">

                        <input
                          type="checkbox"
                          checked={completed.includes(index)}
                          onChange={e =>
                            setCompleted(prev =>
                              e.target.checked
                                ? [...prev, index]
                                : prev.filter(i => i !== index)
                            )
                          }
                        />

                        <span>{item}</span>

                      </label>
                    ))}

                  </div>

                ) : (

                  <textarea
                    value={(result[section.key] || []).join('\n')}
                    onChange={e =>
                      updateField(
                        section.key,
                        e.target.value
                          .split('\n')
                          .filter(item => item.trim())
                      )
                    }
                    rows={Math.max(
                      3,
                      (result[section.key] || []).length + 1
                    )}
                  />

                )}

              </div>
            ))}

            <div className="review-note">
              <strong>Human review is important.</strong>
              <p>
                AI-generated suggestions are drafts. Confirm unresolved
                details with your client before starting the project.
              </p>
            </div>

          </section>
        )}

        <footer className="footer">

          <div className="brand footer-brand">
            <span>
              BriefReady<span className="brand-dot">.</span>
            </span>
          </div>

          <p>Built for clearer communication and better projects.</p>

          <span>© 2026 Team TECHONE</span>

        </footer>

      </main>

    </div>
  )
}

export default App
