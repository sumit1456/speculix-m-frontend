import { routes, batchPath } from './routes'
import {useRef,useState} from 'react'
import {useNavigate} from 'react-router-dom'
import { blank, columns, isScore, parseCSV, sample, template, valid } from './data'
import { Report, type Design } from './Report'
import { Icon } from './Icon'
import { saveReports } from './api'

function Sheet(){
  return <svg width="112" height="88" viewBox="0 0 112 88" aria-hidden="true">
    <circle cx="56" cy="44" r="40" fill="#def5fb"/>
    <g stroke="#59bbd6" strokeWidth="1.8" strokeLinecap="round"><path d="M8 31h8m-4-4v8M95 12h5m-2.5-2.5v5M95 66h8m-4-4v8"/><circle cx="22" cy="68" r="2" fill="none"/></g>
    <g transform="rotate(-9 55 45)" stroke="#177899" strokeWidth="1.8" strokeLinejoin="round">
      <path fill="white" d="M34 12H64L78 26V71Q78 75 74 75H34Q30 75 30 71V16Q30 12 34 12Z"/>
      <path fill="#a5eaf4" d="M64 12V26H78"/><path fill="#cef5fa" d="M39 36H68V62H39Z"/>
      <path d="M39 44H68M39 53H68M49 36V62M59 36V62M39 26H54"/>
    </g>
    <circle cx="74" cy="62" r="17" fill="#007f9f" stroke="white" strokeWidth="2"/>
    <path d="M74 70V54M67 61L74 54L81 61" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
}


export type Draft = {manual:boolean, entries:string[][], csv:string[][], file:string, index:number}
export function Editor({draft,update,design}:{draft:Draft,update:(patch:Partial<Draft>)=>void,design:Design}){
  const {manual,entries,csv,file,index}=draft
  const rows=manual?entries:csv
  const setRows=(rows:string[][])=>update(manual?{entries:rows}:{csv:rows})
  const setIndex=(index:number)=>update({index})
  const [drag,setDrag]=useState(false)
  const [error,setError]=useState('')
  const [saving,setSaving]=useState(false)
  const navigate=useNavigate()
  const input=useRef<HTMLInputElement>(null)
  const row=rows[index]
  const invalid=rows.findIndex(r=>!r.every(valid))
  const ready=rows.length>0 && invalid===-1 && !!design.event.trim()
  async function generate(){
    setSaving(true)
    setError('')
    try {
      const id=await saveReports(rows,manual,design)
      navigate(batchPath(id)+'?new=1')
    }catch(e){setError((e as Error).message)}
    finally{setSaving(false)}
  }
  async function upload(f?:File){
    if(!f)return
    try{
      if(!/\.csv$/i.test(f.name)||f.size>5*1024*1024)throw Error('Choose a .csv file up to 5 MB.')
      const data=parseCSV(await f.text())
      update({csv:data,index:0,file:f.name});setError('')
    }catch(e){setError((e as Error).message)}
  }
  function remove(){
    setRows(rows.filter((_,i)=>i!==index))
    setIndex(Math.max(0,index-1))
  }

  const preview=<Report row={row??sample} {...design} sample={!rows.length}/>
  const pager=<div className="pager">
    <button aria-label="Previous student" disabled={!index} onClick={()=>setIndex(index-1)}><Icon name="left"/></button>
    {index+1} of {rows.length||1}
    <button aria-label="Next student" disabled={index+1>=rows.length} onClick={()=>setIndex(index+1)}><Icon name="right"/></button>
  </div>
  return <>
      <div className="heading flex items-center justify-between gap-4 flex-wrap">
        <div><h1>Generate reports</h1><p>Create digital skills report cards from a CSV file or enter scores manually.</p></div>
        <a download="speculix-template.csv" href={template}><Icon name="download"/>Download CSV template</a>
      </div>
      <div className="workspace">
        <section className="input">
          <h2><Icon name="file"/>Student data</h2>
          <div className="tabs">{['CSV upload','Manual entry'].map((label,i)=>
            <button key={label} aria-pressed={manual===!!i} onClick={()=>{update({manual:!!i,index:0});setError('')}}><Icon name={i?'edit':'upload'}/>{label}</button>)}</div>
          {!rows.length ? <>
            <input type="file" hidden ref={input} accept=".csv" onChange={e=>{upload(e.target.files?.[0]);e.target.value=''}}/>
            <button className={'drop '+(drag?'drag':'')} onClick={()=>input.current?.click()}
              onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)}
              onDrop={e=>{e.preventDefault();setDrag(false);upload(e.dataTransfer.files[0])}}>
              <Sheet/><strong>Drop your CSV file here</strong><span>or <b>browse files</b> to upload</span><small>CSV only · Max 5 MB</small>
            </button>
            {error && <p role="alert">{error}</p>}
            <div className="hint"><Icon name="guide"/><div><b>CSV format</b><p>Use one row per student. Include their name, grade, roll number and seven skill scores from 0 to 100.</p></div></div>
          </> : <>
            <div className="rowhead"><b>{manual?'Student '+(index+1):file}</b>
              <button onClick={()=>{setIndex(0);setRows(manual?[blank()]:[])}}>{manual?'Reset':'Change file'}</button></div>
            {rows.length>1 && pager}
            <div className="fields">{columns.map((label,i)=>
              <label key={label}>{label}{i===10?' (optional)':''}
                <input value={row[i]} inputMode={isScore(i)?'numeric':'text'} placeholder={isScore(i)?'0–100':''}
                  aria-invalid={!!row[i]&&!valid(row[i],i)}
                  onChange={e=>setRows(rows.map((r,j)=>j===index?r.map((v,k)=>k===i?e.target.value:v):r))}/>
              </label>)}</div>
            {invalid>=0 && <button className="issue" onClick={()=>setIndex(invalid)}>Check {columns[rows[invalid].findIndex((v,i)=>!valid(v,i))]} for student {invalid+1}</button>}
            <div className="rowhead">{manual && <button disabled={entries.length>=500} onClick={()=>{update({entries:[...entries,blank()],index:entries.length})}}><Icon name="plus"/>Add student</button>}
              {rows.length>1 && <button onClick={remove}>Remove student</button>}</div>
          </>}
        </section>
        <section className="preview">
          <div className="toolbar"><h2><Icon name="eye"/>Report preview</h2>
            <span>{rows.length?'Live':'Sample'}</span>
            <button className="ml-auto" aria-label="Expand preview" onClick={()=>navigate(routes.preview)}><Icon name="expand"/></button>
          </div>
          <div className="canvas">{preview}</div>
          {error && rows.length>0 && <p role="alert" className="px-6">{error}</p>}
          <div className="actions">{pager}
            <button className="primary" disabled={!ready||saving} onClick={generate}>{saving?'Saving…':'Generate & save'}<Icon name="right"/></button>
          </div>
          <p className="save-note">PDFs are generated in the background. Reopen this batch from History at any time.</p>
        </section>
      </div>

  </>
}
