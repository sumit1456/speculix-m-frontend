import { Navbar } from './Navbar'
import { Dashboard } from './Dashboard'
import { routes, batchPath, legacyPath } from './routes'
import { useEffect,useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter,Link,Navigate,Route,Routes,useLocation } from 'react-router-dom'
import { blank } from './data'
import { type Design } from './Report'
import { Editor,type Draft } from './Editor'
import { History } from './History'
import { Templates,Preview,SavedReport } from './Pages'
import { Icon } from './Icon'
import './style.css'
import './dashboard.css'
import './report.css'

const defaults:Design={event:'Digital Sports Day 2026',style:'classic'}
function getDesign():Design{
  try{
    const settings=JSON.parse(localStorage.getItem('speculix-template')||'null')
    if(typeof settings?.event==='string' && ['minimal','classic'].includes(settings.style))return settings
  }catch{/* Storage may be unavailable in private browsing. */}
  return defaults
}

function App(){
  const [design,setDesign]=useState(getDesign)
  const [draft,setDraft]=useState<Draft>({manual:false,entries:[blank()],csv:[],index:0,file:''})
  const update=(patch:Partial<Draft>)=>setDraft(previous=>({...previous,...patch}))
  const location=useLocation()
  useEffect(()=>{window.scrollTo(0,0)},[location.pathname])
  const rows=draft.manual?draft.entries:draft.csv
  return <>
    <Navbar/>
    <main className="wrap">
      <Routes>
        <Route path="/" element={<Navigate replace to={routes.dashboard}/>}/>
        <Route path={routes.dashboard} element={<Dashboard design={design} draft={draft} update={update}/>}/>
        <Route path={routes.generate} element={<Editor draft={draft} update={update} design={design}/>}/>
        <Route path={routes.templates} element={<Templates design={design} defaults={defaults} apply={setDesign}/>}/>
        <Route path={routes.preview} element={<Preview design={design} rows={rows} index={draft.index} select={index=>update({index})}/>}/>
        <Route path={routes.history} element={<History/>}/>
        <Route path={batchPath(':id')} element={<SavedReport key={location.pathname}/>}/>
        <Route path="*" element={<Link to={routes.dashboard}>Return to dashboard</Link>}/>
      </Routes>
      <footer><Icon name="lock"/>Drafts clear on refresh. Saved reports remain in History.</footer>
    </main>
  </>
}
const legacy = legacyPath(window.location.hash)
if (legacy) window.history.replaceState(null, '', legacy)
createRoot(document.getElementById('root')!).render(<BrowserRouter><App/></BrowserRouter>)
