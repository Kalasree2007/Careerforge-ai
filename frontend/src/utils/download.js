/**
 * Download utilities for CareerForge AI
 * Uses browser print-to-PDF for resume, and blob download for reports
 */

/**
 * Print/Download a styled HTML element as PDF via browser print dialog.
 * @param {string} htmlContent  - Full HTML string to print
 * @param {string} title        - Document title shown in print dialog
 */
export function printAsPDF(htmlContent, title = 'CareerForge Report') {
  const win = window.open('', '_blank', 'width=900,height=700')
  if (!win) { alert('Please allow popups to download PDF.'); return }

  win.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8"/>
      <title>${title}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: 'Segoe UI', Arial, sans-serif;
          font-size: 13px;
          line-height: 1.6;
          color: #1a1a2e;
          background: white;
          padding: 40px;
        }
        h1 { font-size: 22px; font-weight: 800; margin-bottom: 4px; }
        h2 { font-size: 14px; font-weight: 700; text-transform: uppercase;
             letter-spacing: 0.06em; border-bottom: 1.5px solid #1d4ed8;
             padding-bottom: 4px; margin: 18px 0 10px; color: #1d4ed8; }
        h3 { font-size: 13px; font-weight: 700; margin-bottom: 2px; }
        p, li { font-size: 12.5px; margin-bottom: 4px; }
        ul { padding-left: 18px; }
        .header { text-align: center; border-bottom: 2px solid #1d4ed8; padding-bottom: 16px; margin-bottom: 20px; }
        .header .sub { font-size: 12px; color: #555; margin-top: 4px; }
        .tag { display: inline-block; background: #eff6ff; color: #1d4ed8;
               border: 1px solid #bfdbfe; border-radius: 4px;
               padding: 1px 8px; font-size: 11px; margin: 2px; }
        .score-row { display: flex; gap: 20px; margin: 12px 0; }
        .score-box { flex: 1; text-align: center; border: 1px solid #e5e7eb;
                     border-radius: 8px; padding: 12px; }
        .score-num { font-size: 28px; font-weight: 900; color: #1d4ed8; }
        .score-lbl { font-size: 11px; color: #666; margin-top: 2px; }
        .section { margin-bottom: 16px; }
        .entry { margin-bottom: 10px; }
        .entry-header { display: flex; justify-content: space-between; }
        .date { color: #666; font-size: 11.5px; }
        @media print {
          body { padding: 20px; }
          @page { margin: 15mm; size: A4; }
        }
      </style>
    </head>
    <body>${htmlContent}</body>
    </html>
  `)
  win.document.close()
  win.focus()
  setTimeout(() => { win.print(); }, 400)
}

/**
 * Build resume HTML from resume data object
 */
export function buildResumeHTML(data) {
  const p = data?.personal || {}
  const skillList = (data?.skills || '').split(',').map(s => s.trim()).filter(Boolean)

  const section = (title, content) =>
    content ? `<div class="section"><h2>${title}</h2>${content}</div>` : ''

  const edu = (data?.education || []).filter(e => e.degree).map(e => `
    <div class="entry">
      <div class="entry-header">
        <h3>${e.degree}</h3><span class="date">${e.year || ''}</span>
      </div>
      <p>${e.institution || ''}${e.cgpa ? ' · CGPA: ' + e.cgpa : ''}</p>
    </div>`).join('')

  const proj = (data?.projects || []).filter(pr => pr.title).map(pr => `
    <div class="entry">
      <div class="entry-header">
        <h3>${pr.title}</h3>
        ${pr.tech ? `<span class="date">${pr.tech}</span>` : ''}
      </div>
      <p>${pr.description || ''}</p>
      ${pr.link ? `<p><a href="${pr.link}">${pr.link}</a></p>` : ''}
    </div>`).join('')

  const exp = (data?.experience || []).filter(e => e.role).map(e => `
    <div class="entry">
      <div class="entry-header">
        <h3>${e.role}</h3><span class="date">${e.duration || ''}</span>
      </div>
      <p>${e.company || ''}</p>
      <p>${e.description || ''}</p>
    </div>`).join('')

  const ach = (data?.achievements || []).filter(a => a.text)
    .map(a => `<li>${a.text}</li>`).join('')

  const cert = (data?.certifications || []).filter(c => c.name).map(c => `
    <p>${c.name}${c.issuer ? ' — ' + c.issuer : ''}${c.year ? ' (' + c.year + ')' : ''}</p>`).join('')

  return `
    <div class="header">
      <h1>${p.name || 'Your Name'}</h1>
      <div class="sub">
        ${[p.email, p.phone, p.location].filter(Boolean).join(' · ')}
      </div>
      ${p.linkedin || p.github ? `<div class="sub">${[p.linkedin, p.github].filter(Boolean).join(' · ')}</div>` : ''}
      ${p.college ? `<div class="sub">${p.college}${p.year ? ' · ' + p.year : ''}</div>` : ''}
    </div>
    ${section('Education', edu)}
    ${skillList.length ? `<div class="section"><h2>Skills</h2><div>${skillList.map(s => `<span class="tag">${s}</span>`).join('')}</div></div>` : ''}
    ${section('Projects', proj)}
    ${section('Experience', exp)}
    ${ach ? section('Achievements', `<ul>${ach}</ul>`) : ''}
    ${section('Certifications', cert)}
  `
}

/**
 * Build interview report HTML from result object
 */
export function buildInterviewReportHTML(result, type, company) {
  const scoreBox = (num, label) => `
    <div class="score-box">
      <div class="score-num">${num}${typeof num === 'number' && num <= 10 ? '/10' : '%'}</div>
      <div class="score-lbl">${label}</div>
    </div>`

  const qaItems = (result.history || []).map((h, i) => `
    <div class="entry" style="border-left:3px solid #bfdbfe; padding-left:12px; margin-bottom:14px;">
      <p style="font-weight:700; color:#1d4ed8;">Q${i+1}: ${h.question}</p>
      <p style="margin-top:4px;"><strong>Your answer:</strong> ${h.answer}</p>
      ${h.evaluation?.grammar_comments ? `<p style="color:#555;margin-top:4px;">${h.evaluation.grammar_comments}</p>` : ''}
    </div>`).join('')

  return `
    <div class="header">
      <h1>Mock Interview Report</h1>
      <div class="sub">CareerForge AI · ${type} Interview${company && company !== 'All' ? ' · ' + company : ''}</div>
      <div class="sub">${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}</div>
    </div>
    <div class="section">
      <h2>Overall Scores</h2>
      <div class="score-row">
        ${scoreBox(result.confidence, 'Confidence')}
        ${scoreBox(result.communication, 'Communication')}
        ${scoreBox(result.technical, 'Technical')}
        ${scoreBox(result.overall, 'Overall')}
      </div>
    </div>
    ${qaItems ? `<div class="section"><h2>Question & Answer Summary</h2>${qaItems}</div>` : ''}
    <div class="section">
      <p style="font-size:11px;color:#999;margin-top:24px;">
        Generated by CareerForge AI · ${new Date().toLocaleString()}
      </p>
    </div>
  `
}

/**
 * Download plain text as a .txt file
 */
export function downloadText(text, filename = 'roadmap.txt') {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
