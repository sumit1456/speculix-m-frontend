import { useRef } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { routes } from './routes'
import { Icon } from './Icon'

export function Navbar(){
  const guide=useRef<HTMLDialogElement>(null)
  return <>
    <header><div className="wrap topbar">
      <Link to={routes.dashboard} className="brand"><img src="/speculix.svg" alt="Speculix"/></Link>
      <span>Report Studio</span>
      <nav aria-label="Main navigation">
        {Object.entries(routes).map(([name, path]) =>
          <NavLink key={path} to={path}>{name[0].toUpperCase()+name.slice(1)}</NavLink>
        )}
      </nav>
      <button className="help" onClick={()=>guide.current?.showModal()}><Icon name="guide"/>Quick guide</button>
    </div></header>
    <dialog ref={guide} aria-label="Quick guide">
      <div className="toolbar"><h2>Quick guide</h2><button className="ml-auto" aria-label="Close" onClick={()=>guide.current?.close()}><Icon name="close"/></button></div>
      <ol className="list-decimal pl-5 space-y-3">
        <li>Choose a template and event name. Use Manual entry or replace the sample row in the CSV template. Keep all headers, including Next step.</li>
        <li>Enter up to 500 students. Use whole scores from 0 to 100. Overall proficiency is the rounded average of all seven scores.</li>
        <li>Check the preview, then choose Generate &amp; save. This saves a batch to history before printing.</li>
        <li>Download a PDF for the selected student or a ZIP for the batch. Return to History to check progress or retry failed reports.</li>
      </ol>
    </dialog>
  </>
}
