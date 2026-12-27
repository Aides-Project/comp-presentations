import test from 'node:test'
import assert from 'node:assert/strict'
import page from '../component/views/keynote.json' with {type:'json'}
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connectors/applekeynote.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}

const flatten = nodes => nodes.flatMap(node => [node,...flatten(node.children || [])])
const nodes = flatten(page.layout)
const actions = Object.fromEntries(page.actions.map(a => [a.id,a]))
const fields = name => nodes.filter(n => n.type === 'result' && n.action === name).flatMap(n => n.fields)

test('Open the Keynote surface without launching Keynote or reading files', () => {
  assert.deepEqual(page.dataSources,[])
  assert.deepEqual(manifest.views.find(v => v.id === 'keynote').requires,['connector:applekeynote'])
  assert.deepEqual(manifest.views.find(v => v.id === 'editor').requires,['connector:presentations'])
  assert.equal(page.presentationVersion,4)
  assert.deepEqual(new Set(page.actions.map(a => a.operation)),new Set(connector.operations.map(op => op.id)))
  for (const action of page.actions) {
    assert.ok(nodes.some(n => n.type === 'button' && n.action === action.id))
    assert.ok(fields(action.id).length)
    assert.equal(nodes.filter(n => n.action === action.id && !['button','result'].includes(n.type)).length,0)
  }
})

test('Every sheet carries its own binding, inputs and review controls', () => {
  for (const section of nodes.filter(n => n.type === 'sheet')) {
    const controls = flatten(section.children)
    assert.ok(controls.some(n => n.type === 'binding'))
    for (const {action:id} of controls.filter(n => n.type === 'button')) {
      const {input} = actions[id]
      if (input.version) {
        assert.equal(input.version,'$result.version')
        assert.ok(controls.some(n => n.type === 'button' && n.action === 'inspect'))
      }
      for (const ref of Object.values(input)) {
        if (!String(ref).startsWith('$state.')) continue
        const key = ref.slice(7)
        assert.ok(Object.hasOwn(page.state,key))
        assert.ok(controls.some(n => n.id === key), key)
      }
    }
  }
  assert.equal(page.state.theme,'')
  assert.equal(actions.create.input.theme,'$state.theme')
  assert.equal(actions.templates.input.offset,'$state.offset')
  assert.deepEqual(fields('templates'),['name','id'])
})

test('Speaker notes are opt-in and separate from text, image and visible-slide exports', () => {
  assert.equal(actions.inspect.input.includeNotes,false)
  assert.ok(!fields('inspect').includes('notes'))
  assert.ok(fields('inspectnotes').includes('notes'))
  assert.deepEqual(page.actions.filter(a => a.input.includeNotes).map(a => a.id),['inspectnotes'])
  assert.deepEqual(actions.export.input,{version:'$result.version',format:'$state.format',name:'$state.exportName'})
  assert.deepEqual(nodes.find(n => n.id === 'format').options,['pdf','pptx','images'])
  assert.equal(page.state.newNotes,'')
  assert.equal(page.state.addNotes,'')
  assert.equal(actions.clearnotes.input.text,'')
  assert.equal(actions.cleartext.input.text,'')
  assert.notEqual(actions.notes.input.text,actions.text.input.text)
  assert.ok(nodes.filter(n => ['text','notes'].includes(n.id)).every(n => n.required))
  assert.deepEqual(Object.keys(actions.image.input),['version','name','slide','x','y','width','height'])
  assert.deepEqual(actions.present.input,{version:'$result.version',slide:'$state.slide'})
  for (const id of ['next','previous','stop']) assert.deepEqual(actions[id].input,{})
})

test('Keynote actions, advice, template choices and every result label have English and Chinese text', () => {
  for (const [,key] of JSON.stringify(page).matchAll(/@l10n:([^"]+)/g)) {
    assert.ok(en[key]?.trim() && zh[key]?.trim(),key)
  }
  for (const key of ['ui.template_default','ui.template_clear','ui.template_next','ui.no_results']) {
    assert.ok(en[key]?.trim() && zh[key]?.trim(),key)
  }
  for (const n of nodes.filter(n => n.type === 'result')) {
    assert.ok(n.fields.every(k => n.columns[k].label.startsWith('@l10n:')))
    assert.ok(!n.fields.includes('version'))
  }
})

test('The native status, visibility and file state labels cover all returned choices', () => {
  const keys = new Set(['ui.bool.true','ui.bool.false'])
  for (const op of connector.operations) {
    for (const key of ['status','state']) {
      for (const value of op.output.properties[key]?.enum ?? []) keys.add('ui.' + key + '.' + value)
    }
  }
  for (const key of keys) assert.ok(en[key]?.trim() && zh[key]?.trim(),key)
})
