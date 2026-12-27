import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cpSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import page from '../component/views/editor.json' with {type:'json'}
import connector from '../component/connectors/presentations.json' with {type:'json'}

const actions = Object.fromEntries(page.actions.map(a => [a.id,a]))
const flatten = nodes => nodes.flatMap(n => [n,...flatten(n.children || [])])
const nodes = flatten(page.layout)
const byID = Object.fromEntries(connector.operations.map(op => [op.id,op]))

test('Default reads never request speaker notes', () => {
  assert.deepEqual(page.dataSources.map(a => a.operation), ['files','slides'])
  assert.deepEqual(byID.slides.availability, ['view'])
  assert.deepEqual(page.dataSources[1].input, {handle:'$state.handle',params:{itemsKey:'slides'}})
  for (const a of page.actions) {
    assert.equal(a.input.params?.includeNotes === true, ['speaker','annotate'].includes(a.operation))
    assert.ok(nodes.some(n => n.type === 'button' && n.action === a.id))
    if (['stage','annotate'].includes(a.operation)) {
      const fields = nodes.filter(n => n.type === 'result' && n.action === a.id).flatMap(n => n.fields)
      assert.ok(fields.includes('warnings') && fields.includes('shapes'))
    }
  }
  assert.equal(page.state.speaker, false)
  assert.equal(page.state.annotated, false)
})

test('Reorder and replace use the original slide and shape identities', () => {
  const input = actions.both.input
  assert.deepEqual(input.attachments, ['$state.png'])
  assert.deepEqual(input.params.edits, [
    {op:'order', slides:['$state.first','$state.second','$state.third']},
    {op:'image', slide:'$row.id', shape:'$state.shape', attachment:0}
  ])
  assert.equal(actions.text.input.params.edits[0].slide, '$row.id')
  assert.equal(actions.chart.input.params.edits[0].layout, '$state.layout')
  assert.equal(actions.table.input.params.edits[0].layout, '$state.layout')
})

test('Only reviewed text goes to TXT and all saves require a staged result', () => {
  assert.deepEqual(actions.export.input, {name:'$state.name',params:{text:'$state.copy'}})
  assert.equal(actions.export.operation, 'transcript')
  assert.equal(byID.transcript.execution.profile.id, 'text')
  assert.equal(actions.save.input.handle, '$result.file')
  assert.equal(actions.overwrite.input.staged, '$result.file')
  assert.equal(page.state.replace, false)
  assert.ok(nodes.filter(n => n.action === 'overwrite' && n.type === 'button').every(n => n.visibleWhen === 'replace'))
})

test('Both dictionaries cover all page text', () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort())
  for (const [,key] of JSON.stringify(page).matchAll(/@l10n:([^"]+)/g)) {
    assert.ok(en[key] && zh[key], key)
  }
})

const cli = process.env.AIDES_COMPONENT_CLI
test('A partial third locale is discovered and missing keys reported', {skip:!cli}, t => {
  const dir = mkdtempSync(join(tmpdir(),'presentations-locales-'))
  t.after(() => rmSync(dir,{recursive:true,force:true}))
  cpSync(new URL('../component/',import.meta.url),dir,{recursive:true})
  writeFileSync(join(dir,'locales/fr.json'), JSON.stringify({'view.editor.name':'Présentations'}))
  const report = JSON.parse(execFileSync(process.execPath,[cli,'locales',dir,'--json']))
  assert.equal(report.locales.coverage.fr.translated, 1)
  assert.ok(report.locales.coverage.fr.missing.includes('action.save'))
})
