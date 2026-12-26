import {test} from 'node:test'
import assert from 'node:assert/strict'
import manifest from '../component/component.json' with {type:'json'}
import manual from '../component/connector/googleslides.json' with {type:'json'}
import chat from '../component/connector/googleslidesagent.json' with {type:'json'}
import cases from './fixtures/contracts-slides.json' with {type:'json'}

test('Upgrade keeps legacy entries and adds two independent Google grants',()=>{
  assert.equal(manifest.id,'presentations')
  assert.equal(manifest.version,'1.3.0')
  assert.deepEqual(manifest.connectors.map(x=>x.id),['presentations','applekeynote','googleslides','googleslidesagent'])
  assert.deepEqual(manifest.skills.find(x=>x.id==='googleslides').requires,['connector:googleslidesagent'])
  assert.deepEqual(chat.operations.map(x=>x.id),['outline','page','thumbnail','preview','commit'])
  assert.deepEqual(Object.keys(chat.operations.find(x=>x.id==='thumbnail').output.properties),['slide','width','height'])
})
test('Only explicit scoped operations and approved file export',()=>{
  for (const [definition,caller,profile,origin] of [[manual,'view','googleslides','https://slides.googleapis.com'],
    [chat,'agent','googleslidesagent','https://slidesmcp.googleapis.com']]) {
    assert.deepEqual(definition.connections,[{id:profile,origin}])
    for (const op of definition.operations) {
      assert.ok(cases.some(c=>c.connector===profile&&c.operation===op.id&&c.expect==='accept'&&c.output))
      assert.deepEqual(op.availability,[caller])
      assert.deepEqual(op.resources,op.id==='create'?undefined:['service'])
      assert.equal(op.execution.version,1)
      if(op.id==='list'){assert.equal(op.execution.capability,'file');continue}
      assert.equal(op.execution.profile.id,profile)
      assert.equal(op.connection,profile)
      assert.equal(op.execution.capability,'service')
      assert.deepEqual(op.effects,[op.execution.action,'outbound'])
      assert.equal(op.input.additionalProperties,false)
      assert.ok(!Object.keys(op.input.properties).some(k=>/notes|resource|url|file|body/i.test(k)))
      if(op.id==='commit')assert.ok(op.input.required.includes('review'))
    }
  }
})
