import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connectors/applekeynote.json' with {type:'json'}
import cases from './fixtures/contracts-keynote.json' with {type:'json'}

const cli = process.env.AIDES_COMPONENT_CLI
const byID = Object.fromEntries(connector.operations.map(op => [op.id,op]))

test('Keynote has a separate Mac binding and no automatic caller', () => {
  assert.equal(manifest.id, 'presentations')
  assert.deepEqual(manifest.skills.find(s => s.id === 'keynote').requires, ['connector:applekeynote'])
  assert.deepEqual(connector.resources, [{id:'apple',type:'resource'}])
  assert.equal(connector.operations.length, 19)
  for (const op of connector.operations) {
    assert.deepEqual(op.resources, ['apple'])
    assert.equal(op.execution.profile.id, 'apple.keynote')
    assert.equal(op.execution.adapter, 'host')
    assert.equal(op.execution.version, 1)
    assert.ok(op.effects.includes('execute'))
    assert.equal(op.input.additionalProperties, false)
    assert.equal(op.output.additionalProperties, false)
    const foreground = ['open','present','next','previous','stop'].includes(op.id)
    assert.deepEqual(op.availability, foreground ? ['view'] : ['view','agent'])
    for (const expect of ['accept','deny']) assert.ok(cases.some(c => c.operation === op.id && c.expect === expect))
  }
})

test('The package matches every Keynote route in the host matrix', {skip:!cli}, () => {
  const routes = JSON.parse(readFileSync(resolve(dirname(cli),'../specifications/v1/apple-routes.json')))
    .filter(r => r.profile === 'apple.keynote')
  assert.deepEqual(routes.map(r => r.operation).sort(), Object.keys(byID).sort())
  for (const route of routes) {
    const op = byID[route.operation]
    assert.equal(op.execution.action,route.action)
    assert.deepEqual(op.effects,route.effects)
    assert.deepEqual(op.availability,route.callers)
  }
})

test('Editing always targets a new named copy with the reviewed version', () => {
  for (const op of connector.operations) {
    const write = ['create','update'].includes(op.execution.action)
    assert.equal(op.input.required.includes('name'), write)
    assert.equal(op.input.required.includes('version'), (write && op.id !== 'create') || ['open','present'].includes(op.id))
    if (write) {
      assert.deepEqual(op.output.properties.status.enum, ['verified'])
      assert.deepEqual(op.output.required, ['status','name','state','slides'])
    }
  }
  assert.deepEqual(byID.image.input.required, ['version','name','slide','x','y','width','height'])
  assert.deepEqual(byID.export.input.properties.format.enum, ['pdf','pptx','images'])
  assert.ok(!('includeNotes' in byID.export.input.properties))
  assert.ok(!byID.inspect.output.required.includes('notes'))
  assert.deepEqual(byID.text.input.properties.part.enum, ['title','body'])
  for (const op of ['next','previous','stop']) assert.deepEqual(byID[op].input.properties,{})
})
