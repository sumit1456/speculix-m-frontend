import {useGeneration} from './Generation'
import { routes } from './routes'
import {useRef,useState} from 'react'
import {createPortal,flushSync} from 'react-dom'
import {Link,useParams,useSearchParams} from 'react-router-dom'
import {Report,type Design} from './Report'
import {sample} from './data'
import {REPORTS_URL,type Saved,toRows} from './api'
import {useApi} from './History'
import {Icon} from './Icon'
import {reportDocument} from './document'

function downloadHTML(element:HTMLElement){
  const html=reportDocument(element.outerHTML)
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([html],{type:'text/html'}))
  link.download='digital-skills-report.html'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

export function Templates({design,defaults,apply}:{design:Design,defaults:Design,apply:(d:Design)=>void}){
  const [draft,setDraft]=useState(design)
  const [notice,setNotice]=useState('')
  const paper=useRef<HTMLDivElement>(null)
  function change(next:Design){setDraft(next);setNotice('')}
  function save(){
    const value={...draft,event:draft.event.trim()}
    apply(value)
    setDraft(value)
    try{
      localStorage.setItem('speculix-template',JSON.stringify(value))
      setNotice('Template saved for new reports.')
    }catch{setNotice('Applied for this tab only. Browser storage is unavailable.')}
  }
  return <>
    <div className="heading"><h1>Report templates</h1><p>Choose a layout and customise the event for new reports.</p></div>
    <div className="workspace">
      <section className="input settings">
        <h2><Icon name="settings"/>Report settings</h2>
        <label>Event name<input value={draft.event} maxLength={40} onChange={e=>change({...draft,event:e.target.value})}/></label>
        <b>Layout</b>
        {(['classic','minimal'] as const).map(style=>
          <button key={style} className="design" aria-pressed={draft.style===style} onClick={()=>change({...draft,style})}>
            <div><Report row={sample} event={draft.event} style={style}/></div>
            {style==='classic'?'Classic frame':'Minimal'}
          </button>)}
        <button className="primary" disabled={!draft.event.trim()} onClick={save}>Apply template</button>
        <button onClick={()=>change(defaults)}>Restore defaults</button>
        {notice && <p role="status">{notice}</p>}
      </section>
      <section><div className="toolbar"><h2>Sample report</h2><span>A4 landscape</span></div>
        <div className="canvas" ref={paper}><Report row={sample} {...draft} sample/></div>
        <div className="actions">
          <button onClick={()=>downloadHTML(paper.current!.firstElementChild as HTMLElement)}><Icon name="download"/>HTML template</button>
          <Link className="plain" to={routes.generate}>Generate reports <Icon name="right"/></Link>
        </div>
      </section>
    </div>
  </>
}

export function SavedReport(){
  const {id}=useParams()
  const [params]=useSearchParams()
  const [index,select]=useState(0)
  const {data,status}=useApi<Saved>('/'+encodeURIComponent(id!))
  if(!data)return <>{status}<Link to={routes.history}>Return to history</Link></>
  return <>
    {params.has('new') && <p className="success" role="status">Batch #{data.id} saved to history.</p>}
    <Preview design={{event:data.event,style:data.style}} rows={toRows(data)} index={index} select={select} saved={data.id}/>
  </>
}

type PreviewProps={design:Design,rows:string[][],index:number,select:(index:number)=>void,saved?:number}
export function Preview({design,rows,index,select,saved}:PreviewProps){
  const [all,setAll]=useState(false)
  const [query,setQuery]=useState('')
  const row=rows[index]??sample
  const {jobs,panel}=useGeneration(saved)
  const selected=jobs?.[index]
  const paper=useRef<HTMLDivElement>(null)
  function print(batch:boolean){
    flushSync(()=>setAll(batch))
    window.addEventListener('afterprint',()=>setAll(false),{once:true})
    window.print()
  }
  const filtered=rows.map((r,i)=>({r,i})).filter(({r})=>
    (r[0]+' '+r[2]).toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <div className="heading flex items-center justify-between gap-4 flex-wrap">
      <div><h1>{saved?'Report batch #'+saved:'Report preview'}</h1>
        <p>{design.event} · {rows.length?rows.length+' student'+(rows.length===1?'':'s'):'Sample report'}</p>
      </div>
      <Link to={saved?routes.history:routes.generate}><Icon name="left"/>{saved?'All batches':'Report editor'}</Link>
    </div>
    {panel}
    <div className="workspace review">
      <section className="roster">
        <h2>Students</h2>
        {rows.length>1 && <input type="search" aria-label="Find student" placeholder="Find name or roll number" value={query} onChange={e=>setQuery(e.target.value)}/>}
        <div>
          {filtered.map(({r,i})=><button key={i} aria-pressed={index===i} onClick={()=>select(i)}>
            <b>{r[0]||'Student '+(i+1)}</b><span>Grade {r[1]||'—'} · {r[2]||'—'}</span>
            {jobs?.[i] && <span className={'job-state '+jobs[i].status}>
              {jobs[i].status}{jobs[i].attempts>1?' · attempt '+jobs[i].attempts:''}
            </span>}
          </button>)}
          {!filtered.length && <p>{rows.length?'No matching students.':'Add students in the report editor to see their results here.'}</p>}
        </div>
      </section>
      <section>
        <div className="toolbar"><h2>{saved?'Saved report':rows.length?'Draft':'Sample report'}</h2>
          {rows.length>1 && <div className="pager ml-auto">
            <button aria-label="Previous student" disabled={!index} onClick={()=>select(index-1)}><Icon name="left"/></button>
            {index+1} of {rows.length}
            <button aria-label="Next student" disabled={index===rows.length-1} onClick={()=>select(index+1)}><Icon name="right"/></button>
          </div>}
        </div>
        <div ref={paper} className="canvas"><Report row={row} {...design} sample={!rows.length}/></div>
        <div className="actions">
          {saved?<><button onClick={()=>downloadHTML(paper.current!.firstElementChild as HTMLElement)}>Download HTML</button>
            {rows.length>1 && <button onClick={()=>print(false)}>Print selected</button>}
            <button onClick={()=>print(true)}>{rows.length>1?'Print all':'Print'}</button>
            {selected?.status==='completed' && <a className="primary" download href={REPORTS_URL+'/'+saved+'/jobs/'+selected.report_id+'/pdf'}>
              <Icon name="download"/>Download PDF
            </a>}</>:
            <Link className="primary" to={routes.generate}>Continue in editor <Icon name="right"/></Link>}
        </div>
      </section>
    </div>
    {createPortal(<div className="print">{(all?rows:[row]).map((r,i)=><Report key={i} row={r} {...design} sample={!rows.length}/>)}</div>,document.body)}
  </>
}
