export const skills = ['AI fluency','Cyber safety','Evidence verification','Logical reasoning','UX & design','Data literacy','Financial literacy']
export const columns = ['Student name','Grade','Roll number', ...skills,'Next step']
export const sample = ['Sample Student','8','DSD-002','86','72','58','81','68','49','34','Practise budgeting and comparing costs.']
export const blank = () => columns.map(() => '')
export const bands = ['Emerging','Developing','Proficient','Advanced']
export const band = (score:number) => score >= 80 ? 3 : score >= 60 ? 2 : score >= 40 ? 1 : 0
export const isScore = (i:number) => i >= 3 && i < 10
export function valid(value:string, i:number) {
  if (i === 10) return value.length <= 100
  if (isScore(i)) return /^\d{1,3}$/.test(value) && Number(value) <= 100
  return value.trim().length > 0 && value.length <= [48,12,20][i]
}
export const template = 'data:text/csv;charset=utf-8,' + encodeURIComponent(columns.join(',')+'\r\n'+sample.join(',')+'\r\n')

export function parseCSV(input:string) {
  const rows:string[][] = []
  let row:string[] = [], field = '', quoted = false
  const text = input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n') + '\n'
  for(let i=0;i<text.length;i++){
    const c = text[i]
    if(c === '"'){
      if(quoted && text[i+1] === '"'){field += '"'; i++}
      else quoted = !quoted
    } else if(!quoted && (c === ',' || c === '\n')){
      row.push(field.trim())
      field = ''
      if(c === '\n'){
        if(row.some(Boolean)) rows.push(row)
        row = []
      }
    } else field += c
  }
  if(quoted) throw Error('Unclosed quotation mark in CSV.')
  const header = rows.shift()?.map(h => h.toLowerCase()) ?? []
  const order = columns.map(c => header.indexOf(c.toLowerCase()))
  const missing = order.findIndex(i => i === -1)
  if(missing !== -1) throw Error('Missing column “'+columns[missing]+'”. Use the CSV template.')
  if(!rows.length || rows.length > 500) throw Error('Include between 1 and 500 students.')
  return rows.map((r,i)=>{
    if(r.length !== header.length) throw Error('Check the column count in data row '+(i+1)+'.')
    return order.map(j => r[j])
  })
}
