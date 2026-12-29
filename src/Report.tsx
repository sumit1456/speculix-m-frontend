import { skills, bands, band, valid } from './data'

function Frame(){
  return <svg className="frame" viewBox="0 0 900 636" aria-hidden="true">
    <path stroke="#14283d" strokeWidth="1.6" d="M48 25H852L875 48V588L852 611H48L25 588V48Z"/>
    <path d="M50 31H850L869 50V586L850 605H50L31 586V50Z"/>
    {['','translate(900 0) scale(-1 1)','translate(0 636) scale(1 -1)','translate(900 636) scale(-1 -1)'].map(t=>
      <g key={t} transform={t}>
        <path d="M31 96L41 86V55L55 41H93M76 31L83 37H139"/>
        <circle cx="93" cy="41" r="2" fill="currentColor"/><circle cx="139" cy="37" r="2.4"/>
      </g>)}
  </svg>
}

export type Design = { event: string, style: 'classic' | 'minimal' }
export function Report({row,event,style='classic',sample=false}:{row:string[],event:string,style?:Design['style'],sample?:boolean}){
  const scores = skills.map((_,i)=>valid(row[i+3],i+3) ? Number(row[i+3]) : null)
  const total = scores.includes(null) ? null : Math.round(scores.reduce<number>((s,n)=>s+(n??0),0)/7)
  return <div className={'paper '+style}><article>
    {style==='classic' && <Frame/>}
    <div className="letterhead">
      <strong>DIGITAL <i/><br/>SPORTS DAY</strong>
      <div><h2>DIGITAL SKILLS REPORT</h2>{event}</div>
      {sample && <b>SAMPLE REPORT</b>}
    </div>
    <div className="student">
      <div><small>Student</small><h3 className={row[0].length>22?'long':''}>{row[0] || 'Student name'}</h3>Grade {row[1] || '—'} · {row[2] || '—'}</div>
      <div><small>Overall proficiency</small><strong>{total ?? '—'}</strong> /100
        <b>{total === null ? 'Incomplete' : bands[band(total)]}</b></div>
    </div>
    <div className="profile"><small>Skill profile</small>Scores out of 100</div>
    <div className="skills">
      {scores.map((n,i)=><div key={i} className={'band'+band(n??0)}>
        <strong>{skills[i]}<span>{n??'—'}</span></strong>
        <div className="meter"><div style={{width:(n??0)+'%'}}/></div>
        <b>{n === null ? '—' : bands[band(n)]}</b>
      </div>)}
      <div className="next"><strong>Next step</strong>{row[10] || '—'}</div>
    </div>
    <div className="scale"><small>Proficiency scale</small>
      <div>{bands.map((name,i)=><span key={name} className={'band'+i}><strong>{['0–39','40–59','60–79','80–100'][i]}</strong>{name}</span>)}</div>
      Scores reflect assessed task performance, not fixed aptitude.
    </div>
  </article></div>
}
