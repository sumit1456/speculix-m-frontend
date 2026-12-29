import test from 'node:test'
import assert from 'node:assert/strict'
import { band, parseCSV, sample, template, valid } from '../src/data.ts'

test('the downloadable CSV works without an API', () => {
  const csv = decodeURIComponent(template.slice(template.indexOf(',') + 1))
  assert.deepEqual(parseCSV(csv), [sample])
  const [row] = parseCSV(csv.replace('Sample Student', '"Student, Sample"').replace('DSD-002', '002'))
  assert.equal(row[0], 'Student, Sample')
  assert.equal(row[2], '002')
})

test('scores and bands use the report limits', () => {
  assert.deepEqual([0,39,40,59,60,79,80,100].map(band), [0,0,1,1,2,2,3,3])
  for (const value of ['', '-1', '101', '1.5']) assert.equal(valid(value, 3), false)
  assert.ok(sample.every(valid))
})

import {REPORTS_URL,saveReports,toRows} from '../src/api.ts'

test('generation submits ordered numeric scores and reopens the same student', async t=>{
  let payload
  t.mock.method(globalThis,'fetch',async(path,options)=>{
    assert.equal(path,REPORTS_URL)
    assert.equal(options.method,'POST')
    payload=JSON.parse(options.body)
    return Response.json({id:5},{status:201})
  })
  const design={event:'Digital Sports Day',style:'classic'}
  assert.equal(await saveReports([sample],false,design),5)
  assert.deepEqual(payload.students[0].scores,[86,72,58,81,68,49,34])
  assert.equal(payload.source,'CSV')
  assert.deepEqual(toRows(payload),[sample])
})

import {request} from '../src/api.ts'
test('an HTML fallback shows a storage message instead of a parser error', async t=>{
  t.mock.method(globalThis,'fetch',async()=>new Response('<!doctype html>',{headers:{'Content-Type':'text/html'}}))
  await assert.rejects(request('?limit=3'),/storage is unavailable/)
})

import {legacyPath,batchPath,routes} from '../src/routes.ts'
test('hash bookmarks resolve to the corresponding clean URL',()=>{
  assert.equal(legacyPath('#/'),routes.dashboard)
  for(const key of ['generate','preview','templates','history']){
    assert.equal(legacyPath('#/'+key),routes[key])
  }
  assert.equal(legacyPath('#/history/17?new=1'),batchPath(17)+'?new=1')
  assert.equal(legacyPath('#//example.org'),null)
  assert.equal(legacyPath(''),null)
})
