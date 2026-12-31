import test from 'node:test'
import assert from 'node:assert/strict'
import { askGroq, isKeyReady } from '../src/groq.js'
const key = 'gsk_test_key_not_real'
const input = { apiKey:key, prompt:'Help the user', messages:[{role:'user',content:'Hello'}] }
test('missing credentials never trigger a network request', async () => {
  assert.equal(isKeyReady(''),false)
  await assert.rejects(askGroq({...input,apiKey:'',fetcher:()=>assert.fail('network called')}),/API key/)
})
test('uses only the Groq endpoint and bounds request history', async () => {
  const history = Array.from({length:30},(_,i)=>({role:i%2===0?'assistant':'user',content:'Turn '+i}))
  const reply=await askGroq({...input,messages:history,fetcher:async (url,opts)=>{
    assert.equal(url,'https://api.groq.com/openai/v1/chat/completions')
    assert.equal(opts.headers.Authorization,'Bearer '+key)
    const body=JSON.parse(opts.body)
    assert.equal(body.messages[0].role,'system')
    assert.equal(body.messages.length,22)
    return new Response(JSON.stringify({choices:[{message:{content:'Hi'}}]}))
  }})
  assert.equal(reply,'Hi')
})
test('API error responses are sanitized', async () => {
  await assert.rejects(askGroq({...input,fetcher:async()=>new Response(JSON.stringify({error:{message:'secret '+key}}),{status:401})}),e=>e.message.includes('rejected')&&!e.message.includes(key))
  await assert.rejects(askGroq({...input,fetcher:async()=>new Response('',{status:429})}),/rate limit/)
})
test('invalid response is handled and abort is preserved', async () => {
  await assert.rejects(askGroq({...input,fetcher:async()=>new Response('not JSON')}),/No usable/)
  const controller=new AbortController(); controller.abort()
  await assert.rejects(askGroq({...input,signal:controller.signal,fetcher:async(_url,opts)=>{assert.equal(opts.signal.aborted,true);throw new DOMException('Aborted','AbortError')}}),{name:'AbortError'})
})

test('retries supported model on unavailable model response', async () => {
  const models=[]
  const reply=await askGroq({...input,fetcher:async (_url,opts)=>{
    models.push(JSON.parse(opts.body).model)
    if(models.length===1)return new Response('',{status:404})
    return new Response(JSON.stringify({choices:[{message:{content:'Recovered'}}]}))
  }})
  assert.deepEqual(models,['openai/gpt-oss-20b','openai/gpt-oss-120b'])
  assert.equal(reply,'Recovered')
})
