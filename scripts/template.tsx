import {renderToStaticMarkup} from 'react-dom/server'
import {Report} from '../src/Report'
import {sample} from '../src/data'
import {reportDocument} from '../src/document'

export function renderSample(name=sample[0]){
  return reportDocument(renderToStaticMarkup(
    <Report row={[name,...sample.slice(1)]} event="Digital Sports Day 2026" sample/>
  ))
}
