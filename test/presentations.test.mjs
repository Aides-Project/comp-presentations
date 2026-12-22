import {test} from 'node:test'
import assert from 'node:assert/strict'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/presentations.json' with {type:'json'}

const byID = Object.fromEntries(connector.operations.map(op => [op.id, op]))

test('Operations stay within the local binding and interactive callers', () => {
  assert.equal(manifest.minAidesVersion, '0.9.0')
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
