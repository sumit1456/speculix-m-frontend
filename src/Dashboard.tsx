import { Link } from 'react-router-dom'
import { sample, template } from './data'
import type { Draft } from './Editor'
import { History } from './History'
import { Icon } from './Icon'
import { Report, type Design } from './Report'
import { routes } from './routes'

type Props = {
  design: Design
  draft: Draft
  update: (patch: Partial<Draft>) => void
}

export function Dashboard({design, draft, update}: Props) {
  const manualStarted = draft.entries.some(row => row.some(Boolean))
  const current = (draft.manual ? draft.entries : draft.csv)[draft.index]
  const hasPreview = current?.some(Boolean)
  const open = (manual: boolean) => {
    if (draft.manual !== manual) update({manual, index: 0})
  }

  return <>
    <div className="heading dashboard-heading">
      <div>
        <div className="event-name">{design.event}</div>
        <h1>Digital skills reports</h1>
      </div>
      <a download="speculix-template.csv" href={template}><Icon name="download"/>Download CSV template</a>
    </div>
    <div className="dashboard">
      <div className="start">
        <h2>Create reports</h2>
        <Link className="method bulk" to={routes.generate} onClick={()=>open(false)}>
          <span className="method-icon"><Icon name="upload"/></span>
          <div>
            <strong>{draft.csv.length ? 'Resume CSV import' : 'Upload CSV'}</strong>
            <p>{draft.csv.length ? draft.file+' · '+draft.csv.length+' students' : 'Create a batch of up to 500 student reports.'}</p>
          </div>
          <Icon name="right"/>
        </Link>
        <Link className="method" to={routes.generate} onClick={()=>open(true)}>
          <span className="method-icon"><Icon name="edit"/></span>
          <div>
            <strong>{manualStarted ? 'Resume manual entry' : 'Manual entry'}</strong>
            <p>{manualStarted ? 'Continue editing your student scores.' : 'Enter student details and scores one at a time.'}</p>
          </div>
          <Icon name="right"/>
        </Link>
      </div>
      <History compact/>
      <section className="dashboard-sample">
        <div className="toolbar">
          <h2><Icon name="eye"/>{hasPreview ? 'Draft preview' : 'Sample report'}</h2>
          <Link className="plain" to={routes.preview}><Icon name="expand"/>Full preview</Link>
        </div>
        <div className="canvas">
          <Report row={hasPreview ? current : sample} sample={!hasPreview} {...design}/>
        </div>
        <div className="actions">
          <div><b>{design.style==='classic'?'Classic frame':'Minimal'}</b> · A4 landscape</div>
          <Link className="plain" to={routes.templates}><Icon name="settings"/>Edit template</Link>
        </div>
      </section>
    </div>
  </>
}
