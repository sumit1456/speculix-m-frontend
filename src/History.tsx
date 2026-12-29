import { routes, batchPath } from './routes'
import {useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {request,type HistoryData} from './api'
import {Icon} from './Icon'

export function useApi<T>(path:string, needsRefresh?:(value:T)=>boolean){
  const [data,setData]=useState<T>()
  const [error,setError]=useState('')
  const [version,retry]=useState(0)
  useEffect(()=>{
    let active=true
    setError('')
    setData(undefined)
    function load(){
      request<T>(path).then(result=>{
        if(!active)return
        setData(result)
        if(needsRefresh?.(result))timer=window.setTimeout(load,2000)
      }).catch(e=>{if(active)setError(e.message)})
    }
    let timer=window.setTimeout(load,path.includes('q=')?200:0)
    return ()=>{active=false;clearTimeout(timer)}
  },[path,version,needsRefresh])
  return {data,status:error?<div className="empty offline" role="alert"><Icon name="guide"/><p>{error}</p><button onClick={()=>retry(version+1)}>Retry</button></div>:!data?<p className="empty">Loading reports…</p>:null}
}

const hasActiveJobs = (data:HistoryData) => data.items.some(item=>item.active>0)

export function History({compact=false}:{compact?:boolean}){
  const [query,setQuery]=useState('')
  const [offset,setOffset]=useState(0)
  const [error,setError]=useState('')
  const [revision,setRevision]=useState(0)
  const {data,status}=useApi<HistoryData>(compact?'?limit=3':'?q='+encodeURIComponent(query)+'&offset='+offset+'&v='+revision,hasActiveJobs)
  async function remove(id:number,size:number){
    if(!window.confirm('Permanently delete batch #'+id+' and its '+size+' report(s)?'))return
    try{
      await request('/'+id,{method:'DELETE'})
      setOffset(0)
      setRevision(revision+1)
      setError('')
    }catch(e){setError((e as Error).message)}
  }
  return <>
    {!compact && <div className="heading"><h1>Report history</h1><p>Find a saved batch to review or print it again.</p></div>}
    <section className="history">
      <div className="toolbar">
        <h2><Icon name="history"/>{compact?'Recent reports':'Saved batches'}</h2>
        {data && <span>{data.reports} reports overall</span>}
        {compact?<Link to={routes.history} className="plain">View all <Icon name="right"/></Link>:
          <input type="search" placeholder="Student, roll number or event" aria-label="Search reports" maxLength={100} value={query} onChange={e=>{setQuery(e.target.value);setOffset(0)}}/>}
      </div>
      {error && <p role="alert">{error}</p>}
      {status}
      {data && !data.items.length && <div className="empty"><Icon name="file"/>{query?'No matching reports.':'Your first saved report will appear here.'}</div>}
      {data && data.items.map(item=><div className="record" key={item.id}>
        <Icon name="file"/>
        <div><b>{item.first_name}{item.size>1?' + '+(item.size-1)+' others':''}</b>
          <p>#{item.id} · {item.event} · {item.ready}/{item.size} PDFs ready{item.active?' · Processing':''}</p></div>
        <span>{item.source}</span>
        <time>{new Date(item.created).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})}</time>
        <Link className="plain" to={batchPath(item.id)}>Open <Icon name="right"/></Link>
        {!compact && <button className="danger" onClick={()=>remove(item.id,item.size)}>Delete</button>}
      </div>)}
      {!compact && data && data.total>15 && <div className="pager">
        <button disabled={!offset} onClick={()=>setOffset(offset-15)}><Icon name="left"/></button>
        {offset+1}–{offset+data.items.length} of {data.total}
        <button disabled={offset+15>=data.total} onClick={()=>setOffset(offset+15)}><Icon name="right"/></button>
      </div>}
    </section>
  </>
}
