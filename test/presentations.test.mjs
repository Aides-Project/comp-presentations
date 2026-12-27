import {test} from 'node:test'
import assert from 'node:assert/strict'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connectors/presentations.json' with {type:'json'}

const byID = Object.fromEntries(connector.operations.map(op => [op.id, op]))

test('Operations stay within the local binding and interactive callers', () => {
  assert.equal(manifest.minAidesVersion, '0.8.6')
  assert.deepEqual(manifest.skills[0].requires, ['connector:presentations'])
  assert.deepEqual(connector.resources, [{id:'source',type:'directory'}])
  for (const op of connector.operations) {
    assert.equal(op.execution.adapter, 'host')
    assert.equal(op.execution.version, 1)
    assert.deepEqual(op.resources, ['source'])
    assert.ok(op.availability.every(k => ['agent','view'].includes(k)))
    assert.ok(['file','format'].includes(op.execution.capability))
  }
})

test('Outline includes both IDs, editability, dimensions and layout checks', () => {
  const deck = byID.outline.output.properties.result.properties
  const slide = deck.slides.items
  assert.deepEqual(slide.required, ['id','layout','title','hasNotes','notes','shapes'])
  assert.deepEqual(slide.properties.shapes.items.required, ['id','kind','name','text','editable','x','y','w','h'])
  assert.equal(deck.warnings.items.type, 'string')
})

test('Speaker access requires a separate explicit operation', () => {
  assert.deepEqual(byID.outline.input.properties.params.properties, {})
  assert.equal(byID.outline.output.properties.result.properties.slides.items.properties.notes.maxLength, 0)
  assert.deepEqual(byID.speaker.input.properties.params.required, ['includeNotes'])
  assert.deepEqual(byID.speaker.input.properties.params.properties.includeNotes.enum, [true])
})

test('Only annotate stages notes and requires opt-in', () => {
  for (const name of ['stage','annotate']) {
    const operation = byID[name]
    const params = operation.input.properties.params
    const edit = params.properties.edits.items.properties
    assert.equal(operation.execution.profile.id, 'pptx')
    assert.equal(params.required.includes('includeNotes'), name === 'annotate')
    assert.equal(edit.op.enum.includes('notes'), name === 'annotate')
    assert.equal('notes' in edit, name === 'annotate')
    assert.equal(edit.table.maxItems, 24)
    assert.equal(edit.chart.properties.labels.maxItems, 64)
    assert.deepEqual(operation.effects, ['read'])
  }
})

test('Save and replacement are distinct host writes with a full staged object', () => {
  assert.deepEqual(connector.operations.filter(op => !op.effects.includes('read')).map(op => op.id), ['save','overwrite'])
  assert.deepEqual(byID.save.effects, ['create'])
  assert.deepEqual(byID.overwrite.effects, ['update'])
  const staged = byID.stage.output.properties.file
  assert.deepEqual(byID.save.input.properties.handle, staged)
  assert.deepEqual(byID.overwrite.input.properties.staged, staged)
  assert.deepEqual(staged.properties.kind.enum, ['staged'])
  assert.equal(byID.receipt.execution.profile.id, 'receipt')
})
