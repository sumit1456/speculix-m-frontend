import {useEffect,useState} from 'react'
import {REPORTS_URL,request} from './api'
import {Icon} from './Icon'
import './generation.css'

type Status = 'pending'|'processing'|'completed'|'failed'|'cancelled'
type Job = {report_id:number,status:Status,attempts:number,error:string|null}
type Progress = {counts:Record<Status,number>,total:number,jobs:Job[],status:Status}

export function useGeneration(batch?:number){
  const [progress,setProgress]=useState<Progress>()
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [revision,refresh]=useState(0)
  useEffect(()=>{
    if(!batch)return
    let active=true
    let timer:number|undefined
    async function poll(){
      try{
        const result=await request<Progress>('/'+batch+'/jobs')
        if(!active)return
        setProgress(result)
        setError('')
        if(result.counts.processing+result.counts.pending) timer=window.setTimeout(poll,2000)
      }catch(e){
        if(!active)return
        setError((e as Error).message)
        timer=window.setTimeout(poll,5000)
      }
    }
    poll()
    return ()=>{active=false;clearTimeout(timer)}
  },[batch,revision])

  async function change(action:'retry'|'cancel'){
    setBusy(true)
    try{
      await request('/'+batch+'/'+action,{method:'POST'})
      refresh(n=>n+1)
    }catch(e){setError((e as Error).message)}
    finally{setBusy(false)}
  }

  const panel=()=>{
    if(!batch)return null
    if(!progress)return <p role="status">{error||'Checking PDF generation…'}</p>
    const {counts,total}=progress
    const remaining=counts.pending+counts.processing
    const done=total-remaining
    const percent=Math.floor(done*100/total)
    return <section className="generation">
      <div className="job-summary">
        <h2>PDF generation</h2>
        <span role="status">{counts.completed} of {total} ready</span>
        <div className="job-actions">
          {remaining>0 && <button disabled={busy} onClick={()=>change('cancel')}>Cancel unfinished</button>}
          {(counts.failed+counts.cancelled)>0 && <button disabled={busy} onClick={()=>change('retry')}>Retry unfinished</button>}
          {counts.completed>0 && <a className="primary" download href={REPORTS_URL+'/'+batch+'/download'}>
            <Icon name="download"/>{counts.completed===total?'Download ZIP':'Download ready PDFs'}
          </a>}
        </div>
      </div>
      <progress aria-label="Jobs finished" max={total} value={done}/>
      <div className="job-summary">
        <b>{percent}% processed</b>
        <span>{counts.pending} pending</span><span>{counts.processing} in progress</span>
        <span>{counts.failed} failed</span><span>{counts.cancelled} cancelled</span>
      </div>
      {error && <p role="alert">{error}</p>}
    </section>
  }
  return {jobs:progress?.jobs,panel:panel()}
}
