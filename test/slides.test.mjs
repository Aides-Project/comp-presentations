import {test} from 'node:test'
import assert from 'node:assert/strict'
import manifest from '../component/component.json' with {type:'json'}
import manual from '../component/connectors/googleslides.json' with {type:'json'}
import chat from '../component/connectors/googleslidesagent.json' with {type:'json'}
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
      assert.ok(cases.some(c=>c.connector===profile&&c.operation===op.id&&c.expect==='deny'),profile+'.'+op.id)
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

import page from '../component/views/slides.json' with {type:'json'}
import save from '../component/views/slidesexport.json' with {type:'json'}
import editor from '../component/views/editor.json' with {type:'json'}
import keynote from '../component/views/keynote.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}

test('Manual navigation and output selection do not trigger a remote read',()=>{
  for(const old of [editor,keynote])assert.ok(old.layout.some(x=>x.type==='navigation'&&x.target==='slides'))
  assert.deepEqual(page.dataSources,[])
  assert.deepEqual(save.dataSources.map(x=>x.operation),['list'])
  assert.deepEqual(save.actions.map(x=>x.operation),['export'])
  assert.equal(save.actions[0].input.directory,'$data.list.directory')
  for(const view of [page,save]) {
    for(const [,key] of JSON.stringify(view).matchAll(/@l10n:([^"]+)/g))assert.ok(en[key]&&zh[key],key)
    assert.ok(view.layout.some(x=>x.type==='binding'))
    assert.equal(view.chat,undefined)
  }
})
test('Each editing sheet commits the exact preview and shows a verified receipt',()=>{
  for(const kind of ['add','move','text','fill']){
    const preview=page.actions.find(x=>x.id==='review'+kind)
    const commit=page.actions.find(x=>x.id==='apply'+kind)
    assert.equal(preview.operation,'preview')
    assert.equal(commit.operation,'commit')
    assert.deepEqual(commit.input,{...preview.input,review:'$result.review'})
    const inside=page.layout.find(x=>x.children?.some(y=>y.action===preview.id)).children
    assert.ok(inside.some(x=>x.type==='binding'))
    assert.ok(inside.some(x=>x.type==='result'&&x.action===preview.id&&['id','slide','before','after'].every(k=>x.fields.includes(k))))
    assert.ok(inside.some(x=>x.type==='result'&&x.action===commit.id&&x.fields.includes('status')))
    assert.ok(!inside.some(x=>x.fields?.includes('review')))
  }
})
