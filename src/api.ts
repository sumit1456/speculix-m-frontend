import type {Design} from './Report'

export type Summary = Design & {
  id:number, created:string, source:string, size:number, ready:number, active:number, first_name:string
}
type Student = {name:string,grade:string,roll:string,scores:number[],next_step:string}
export type Saved = Design & {id:number,created:string,source:string,students:Student[]}
export type HistoryData = {reports:number,total:number,items:Summary[]}

export const REPORTS_URL =
  (import.meta.env?.VITE_API_URL ?? 'https://speculix-m-backend.onrender.com').replace(/\/+$/, '') + '/api/reports'

export async function request<T>(path:string, options?:RequestInit):Promise<T>{
  const response=await fetch(REPORTS_URL+path,{...options, headers:{Accept:'application/json', ...options?.headers}}).catch(()=>null)
  if(response?.status===404 && path.startsWith('/')) throw Error('This batch no longer exists.')
  if(response?.status===422) throw Error('Check the event name and student details before saving.')
  if(response?.status===204) return undefined as T
  const offline='Report storage is unavailable. Start the backend and retry.'
  if(!response?.ok || !response.headers.get('content-type')?.includes('application/json')) throw Error(offline)
  try { return await response.json() }
  catch { throw Error('Could not read the server response. Please retry.') }
}

export async function saveReports(rows:string[][], manual:boolean, design:Design){
  const students=rows.map(([name,grade,roll,...rest])=>({
    name,grade,roll,scores:rest.slice(0,7).map(Number),next_step:rest[7]
  }))
  const result=await request<{id:number}>('',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...design,source:manual?'Manual':'CSV',students})
  })
  return result.id
}

export function toRows(batch:Saved){
  return batch.students.map(s=>[s.name,s.grade,s.roll,...s.scores.map(String),s.next_step])
}
