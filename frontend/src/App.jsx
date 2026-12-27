
import { useState } from 'react'
import { jsPDF } from 'jspdf'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel
} from 'docx'
import './App.css'

const HISTORY_KEY = 'briefready_project_history'
const DRAFT_KEY = 'briefready_draft'

function App() {
  const [request, setRequest] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [completed, setCompleted] = useState([])
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY)
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })
  const [showHistory, setShowHistory] = useState(false)

  const sampleRequest =
    'Build a modern e-commerce website for my clothing business and complete it ASAP. I need customers to browse products and purchase clothes online.'

  function getHistory() {
    try {
      const saved = localStorage.getItem(HISTORY_KEY)
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }

  function saveToHistory(brief) {
    try {
      const existing = getHistory()

      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: (brief.project_overview || 'Untitled project').slice(0, 90),
        savedAt: new Date().toISOString(),
        ...brief
      }

      const updated = [entry, ...existing].slice(0, 50)

      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
      setHistory(updated)
    } catch (err) {
      console.error('History save error:', err)
      setError(
        'Brief generated, but browser storage could not save project history. Export your brief to keep a copy.'
      )
    }
  }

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
      saveToHistory(data)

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

  function getBriefText(brief) {
    const traceability = (
      brief.requirement_traceability || []
    ).map(item =>
      `${item.requirement}\nSource: ${item.source_text || 'Source wording could not be verified.'}`
    ).join('\n\n')

    return `
BRIEFREADY - PROJECT BRIEF

ORIGINAL CLIENT REQUEST
${brief.original_request || ''}

PROJECT OVERVIEW
${brief.project_overview || ''}

CONFIRMED REQUIREMENTS
${(brief.confirmed_requirements || []).join('\n')}

REQUIREMENT TRACEABILITY
${traceability}

UNCLEAR REQUIREMENTS
${(brief.unclear_requirements || []).join('\n')}

MISSING DECISIONS
${(brief.missing_decisions || []).join('\n')}

DELIVERABLES
${(brief.deliverables || []).join('\n')}

CLIENT QUESTIONS
${(brief.client_questions || []).join('\n')}
`
  }

  function copyBrief() {
    if (!result) return

    navigator.clipboard.writeText(getBriefText(result))
      .then(() => alert('Project brief copied successfully!'))
      .catch(() => setError('Unable to copy. Please try again.'))
  }

  function saveBrief() {
    if (!result) return

    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          ...result,
          checklistCompleted: completed
        })
      )

      alert('Draft saved successfully!')
    } catch {
      setError('Unable to save the draft. Browser storage may be full.')
    }
  }

  function loadBrief() {
    try {
      const saved = localStorage.getItem(DRAFT_KEY)

      if (!saved) {
        alert('No saved draft found. Please generate and save a brief first.')
        return
      }

      const data = JSON.parse(saved)

      if (!data || typeof data !== 'object' || !data.project_overview) {
        throw new Error('Invalid saved draft.')
      }

      setResult(data)
      setRequest(data.original_request || '')
      setCompleted(data.checklistCompleted || [])
      setError('')

      alert('Draft loaded successfully!')

      setTimeout(() => {
        document.getElementById('results-section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 300)

    } catch (err) {
      console.error('Load error:', err)
      alert('Unable to load the saved draft. It may be damaged.')
    }
  }

  function loadHistoryItem(item) {
    setResult(item)
    setRequest(item.original_request || '')
    setCompleted([])
    setError('')
    setShowHistory(false)

    setTimeout(() => {
      document.getElementById('results-section')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  function deleteHistoryItem(id) {
    if (!window.confirm('Delete this project from history?')) return

    try {
      const updated = history.filter(item => item.id !== id)
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
      setHistory(updated)
    } catch {
      setError('Unable to delete the history item.')
    }
  }

  function clearHistory() {
    if (!window.confirm('Delete all saved project history?')) return

    try {
      localStorage.removeItem(HISTORY_KEY)
      setHistory([])
      alert('Project history cleared.')
    } catch {
      setError('Unable to clear project history.')
    }
  }

  function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function exportPDF() {
    if (!result) return

    try {
      const pdf = new jsPDF()
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const margin = 18
      const maxWidth = pageWidth - margin * 2
      let y = 20

      function addPageIfNeeded(height) {
        if (y + height > pageHeight - 18) {
          pdf.addPage()
          y = 20
        }
      }

      function addHeading(text) {
        addPageIfNeeded(16)
        y += 4
        pdf.setFont('helvetica', 'bold')
        pdf.setFontSize(13)
        pdf.text(text, margin, y)
        y += 8
      }

      function addText(text) {
        const lines = pdf.splitTextToSize(
          String(text || ''),
          maxWidth
        )

        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(10)

        for (const line of lines) {
          addPageIfNeeded(6)
          pdf.text(line, margin, y)
          y += 5
        }

        y += 3
      }

      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(21)
      pdf.text('BriefReady', margin, y)
      y += 9

      pdf.setFontSize(10)
      pdf.setFont('helvetica', 'normal')
      pdf.text('PROJECT BRIEF | TEAM TECHONE', margin, y)
      y += 12

      addHeading('Original Client Request')
      addText(result.original_request)

      addHeading('Project Overview')
      addText(result.project_overview)

      addHeading('Confirmed Requirements')
      ;(result.confirmed_requirements || []).forEach((item, index) => {
        addText(`${index + 1}. ${item}`)
      })

      addHeading('Requirement Traceability')
      ;(result.requirement_traceability || []).forEach((item, index) => {
        addText(`${index + 1}. ${item.requirement}`)
        addText(`Source wording: ${item.source_text || 'Not verified'}`)
      })

      addHeading('Unclear Requirements')
      ;(result.unclear_requirements || []).forEach(item => addText(`• ${item}`))

      addHeading('Missing Decisions')
      ;(result.missing_decisions || []).forEach(item => addText(`• ${item}`))

      addHeading('Deliverables')
      ;(result.deliverables || []).forEach((item, index) => {
        const checked = completed.includes(index) ? '[Completed]' : '[ ]'
        addText(`${checked} ${item}`)
      })

      addHeading('Questions for the Client')
      ;(result.client_questions || []).forEach(item => addText(`• ${item}`))

      const pageCount = pdf.internal.getNumberOfPages()

      for (let page = 1; page <= pageCount; page++) {
        pdf.setPage(page)
        pdf.setFontSize(8)
        pdf.text(
          `BriefReady | Team TECHONE | Page ${page} of ${pageCount}`,
          margin,
          pageHeight - 8
        )
      }

      pdf.save('BriefReady-Project-Brief.pdf')
    } catch (err) {
      console.error('PDF export error:', err)
      setError('Unable to create PDF. Please try again.')
    }
  }

  async function exportDOCX() {
    if (!result) return

    try {
      const children = []

      function heading(text) {
        children.push(
          new Paragraph({
            text,
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 120 }
          })
        )
      }

      function paragraph(text) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: String(text || ''),
                size: 22
              })
            ],
            spacing: { after: 100 }
          })
        )
      }

      function bullet(text) {
        children.push(
          new Paragraph({
            text: String(text),
            bullet: { level: 0 },
            spacing: { after: 80 }
          })
        )
      }

      children.push(
        new Paragraph({
          text: 'BriefReady',
          heading: HeadingLevel.TITLE
        })
      )

      children.push(
        new Paragraph({
          text: 'PROJECT BRIEF | TEAM TECHONE',
          spacing: { after: 250 }
        })
      )

      heading('Original Client Request')
      paragraph(result.original_request)

      heading('Project Overview')
      paragraph(result.project_overview)

      heading('Confirmed Requirements')
      ;(result.confirmed_requirements || []).forEach(bullet)

      heading('Requirement Traceability')
      ;(result.requirement_traceability || []).forEach(item => {
        paragraph(item.requirement)
        paragraph(
          `Original source wording: ${item.source_text || 'Not verified'}`
        )
      })

      heading('Unclear Requirements')
      ;(result.unclear_requirements || []).forEach(bullet)

      heading('Missing Decisions')
      ;(result.missing_decisions || []).forEach(bullet)

      heading('Deliverables Checklist')
      ;(result.deliverables || []).forEach((item, index) => {
        paragraph(
          `${completed.includes(index) ? '[Completed]' : '[ ]'} ${item}`
        )
      })

      heading('Questions for the Client')
      ;(result.client_questions || []).forEach(bullet)

      const document = new Document({
        sections: [
          {
            properties: {},
            children
          }
        ]
      })

      const blob = await Packer.toBlob(document)
      downloadFile(blob, 'BriefReady-Project-Brief.docx')

    } catch (err) {
      console.error('DOCX export error:', err)
      setError('Unable to create Word document. Please try again.')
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

  const traceability = result?.requirement_traceability || []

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

            <button
              className="load-button"
              onClick={() => setShowHistory(prev => !prev)}
            >
              {showHistory ? 'Close history' : `Project History (${history.length})`}
            </button>
          </div>

        </div>
      </header>

      <main className="main-container">

        {showHistory && (
          <section className="result-card history-panel">
            <div className="result-card-heading">
              <div>
                <h3>Project History</h3>
                <p>Your recently generated briefs on this browser.</p>
              </div>

              {history.length > 0 && (
                <button className="secondary-button" onClick={clearHistory}>
                  Clear history
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p>No project history yet. Generate a brief to get started.</p>
            ) : (
              <div className="history-list">
                {history.map(item => (
                  <div className="history-item" key={item.id}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>
                        {new Date(item.savedAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="result-actions">
                      <button
                        className="secondary-button"
                        onClick={() => loadHistoryItem(item)}
                      >
                        Open
                      </button>

                      <button
                        className="secondary-button"
                        onClick={() => deleteHistoryItem(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p className="privacy-note">
              History is stored locally in this browser. It is not shared
              across devices or browsers.
            </p>
          </section>
        )}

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
                <button className="secondary-button" onClick={copyBrief}>
                  Copy brief
                </button>

                <button className="secondary-button" onClick={exportPDF}>
                  Export PDF
                </button>

                <button className="secondary-button" onClick={exportDOCX}>
                  Export DOCX
                </button>

                <button className="generate-button" onClick={saveBrief}>
                  Save draft
                </button>
              </div>

            </div>

            <div className="result-card">
              <h3>Original client request</h3>
              <blockquote>{result.original_request}</blockquote>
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
                        e.target.value.split('\n').filter(item => item.trim())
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

            <div className="result-card traceability-card">
              <div className="result-card-heading">
                <div>
                  <h3>Requirement Traceability</h3>
                  <p>
                    Every confirmed requirement is linked to its original
                    wording in the client's request.
                  </p>
                </div>

                <span className="status-tag blue">SOURCE MAPPING</span>
              </div>

              {traceability.length > 0 ? (
                <div className="traceability-list">
                  {traceability.map((item, index) => (
                    <div className="traceability-item" key={index}>
                      <div className="traceability-number">
                        {String(index + 1).padStart(2, '0')}
                      </div>

                      <div className="traceability-content">
                        <h4>{item.requirement}</h4>
                        <p className="source-label">
                          ORIGINAL SOURCE WORDING
                        </p>

                        {item.source_text ? (
                          <blockquote className="source-quote">
                            "{item.source_text}"
                          </blockquote>
                        ) : (
                          <p className="source-warning">
                            Source wording could not be verified.
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>
                  No requirement source mappings were returned.
                  Generate a new brief using the updated backend.
                </p>
              )}
            </div>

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
