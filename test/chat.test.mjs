import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {cpSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import manifest from '../component/component.json' with {type:'json'}
import editor from '../component/views/editor.json' with {type:'json'}
import keynote from '../component/views/keynote.json' with {type:'json'}
import powerpoint from '../component/connectors/presentations.json' with {type:'json'}
import apple from '../component/connectors/applekeynote.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import cases from './fixtures/contracts-chat.json' with {type:'json'}

test('PowerPoint keeps deck order and stable IDs without shapes, handles or speaker notes',()=>{
  assert.deepEqual(editor.chat,[{
    mode:'summary',connector:'presentations',operation:'outline',layout:'list',
    fields:['result.slides.id','result.slides.title']
  }])
  const outline=powerpoint.operations.find(o=>o.id==='outline')
  assert.deepEqual(outline.effects,['read'])
  assert.ok(outline.availability.includes('agent'))
  const [deck,empty]=cases
  const rows=deck.output.result.slides.map(slide=>editor.chat[0].fields.map(path=>slide[path.split('.').at(-1)]))
  assert.deepEqual(rows,[[258,'Plan'],[256,'预算'],[257,'Plan']])
  assert.deepEqual(empty.output.result.slides,[])
})

test('Keynote shows the requested slide, including skipped slides, even with separate notes approval',()=>{
  assert.deepEqual(keynote.chat,[{
    mode:'summary',connector:'applekeynote',operation:'inspect',layout:'table',
    fields:['slide','title','skipped']
  }])
  assert.deepEqual(keynote.dataSources,[])
  assert.equal(keynote.refresh,undefined)
  assert.deepEqual(apple.operations.find(o=>o.id==='inspect').effects,['read','execute'])
  const [, ,authorized,blank]=cases
  assert.ok(authorized.input.includeNotes && authorized.output.notes)
  assert.equal(authorized.input.slide,authorized.output.slide)
  assert.deepEqual(keynote.chat[0].fields.map(k=>authorized.output[k]),[2,'预算',true])
  assert.deepEqual(keynote.chat[0].fields.map(k=>blank.output[k]),[3,'',false])
})

test('Source and empty labels follow the correct binding in both languages',()=>{
  for(const [id,page] of [['editor',editor],['keynote',keynote]]) {
    const {connector,operation}=page.chat[0]
    assert.deepEqual(manifest.views.find(v=>v.id===id).requires,['connector:'+connector])
    for(const locale of [en,zh]){
      assert.ok(locale['connector.'+connector+'.name']?.trim())
      assert.ok(locale['op.'+operation]?.trim())
      assert.ok(locale[page.emptyState.slice('@l10n:'.length)]?.trim())
      for(const key of ['field.id','field.title','keynote.column.slide','keynote.column.title','keynote.column.skipped'])
        assert.ok(locale[key]?.trim(),key)
    }
  }
})

const cli=process.env.AIDES_COMPONENT_CLI
test('The CLI blocks a borrowed binding, automatic inputs, invalid fields and View-only playback', {skip:!cli},t=>{
  const root=mkdtempSync(join(tmpdir(),'presentations-chat-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const dir=join(root,'component')
  cpSync(new URL('../component/',import.meta.url),dir,{recursive:true})
  function inspect(ok){
    const result=spawnSync(process.execPath,[cli,'inspect',dir,'--json'],{encoding:'utf8'})
    assert.equal(result.status,ok?0:1,result.stderr)
    return JSON.parse(ok?result.stdout:result.stderr)
  }
  const accepted=inspect(true)
  assert.equal(accepted.hostRequirements.chatSummary,1)
  assert.deepEqual(accepted.chatPages,['views/editor.json','views/keynote.json'])
  for(const change of [
    {connector:'presentations',operation:'outline',fields:['result.slides.title']},
    {input:{includeNotes:true}}, {fields:['path']}, {operation:'present'}, {operation:'open'}
  ]){
    const chat=[{...keynote.chat[0],...change}]
    writeFileSync(join(dir,'views','keynote.json'),JSON.stringify({...keynote,chat}))
    assert.match(inspect(false).field,/views\/keynote\.json.*chat/)
  }
})
