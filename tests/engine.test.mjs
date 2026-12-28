import test from 'node:test';
import assert from 'node:assert/strict';
import '../site/words.js';
import '../site/engine.js';
const {lookup,validate,profiles,suggest}=globalThis.Words;

test('import count, data notice and software license',()=>{
  assert.equal(wwData.rows.length,39335);
  assert.equal(wwData.rules.length,400);
  assert.match(wwData.notice,/William A. Whitaker/);
  assert.match(wwData.license,/GNU GENERAL PUBLIC LICENSE/);
});
test('macrons narrow only marked paradigms in normal mode',()=>{
  assert.equal(lookup('PUELLA')[0].matches.length,3);
  assert.equal(lookup('puellae')[0].matches.length,4);
  assert.equal(lookup('puella\u0304')[0].matches[0].label,'Ablative singular');
  assert.equal(lookup('puella','exact')[0].matches.length,2);
  assert.equal(lookup('amāvit','exact').length,0);
  assert.match(lookup('amāvit')[0].note,/unavailable/);
});
test('rules, lexical anchors and competing readings survive lookup',()=>{
  assert.equal(lookup('librum')[0].id,25631);
  assert.equal(lookup('librum')[0].lemma,'liber');
  assert.equal(lookup('amavit')[0].matches[0].line,964);
  assert.equal(lookup('amare')[0].matches[0].label,'Present active infinitive');
  assert.equal(lookup('esse')[0].lemma,'sum');
  assert.equal(lookup('amat')[0].lemma,'amō');
  assert.equal(lookup('legit')[0].matches.length,2);
  assert.equal(lookup('sunt')[0].lemma,'sum');
  assert.deepEqual(lookup('bellum').map(x=>x.type),['Noun','Adjective']);
  assert.equal(lookup('videt')[0].matches[0].label,'Present active indicative · 3rd person singular');
  assert.equal(lookup('girl','english')[0].lemma,'puella');
  assert.equal(lookup('love','english')[0].lemma,'amō');
  assert.ok(suggest('pue').includes('puella'));
  assert.deepEqual(lookup('🦉'),[]);
});
test('each teaching form round-trips and lookup preserves its alternatives',()=>{
  for(const id of [32256,33804,0,2871]){
    for(const f of Words.paradigm(id).forms){
      assert.ok(lookup(f.word,'exact').some(e=>e.id===id && e.matches.some(m=>m.label===f.label)), f.word);
    }
  }
});
const draft={schema:1,title:'α',sentences:[{note:'שָׁלוֹם',words:Object.keys(profiles).map(lang=>({lang,form:'a\u0304',note:'<strong>'}))}]};
test('written text retains combining marks and script across 13 profiles',()=>{
  assert.equal(draft.sentences[0].words.length,13);
  assert.deepEqual(validate({...draft,ignored:true}),draft);
});
test('unrecognized, excessive and invalid fields are rejected',()=>{
  for(const value of [null,{...draft,schema:2},{...draft,title:'x'.repeat(101)},{...draft,sentences:[]},
    {...draft,sentences:Array(101).fill(draft.sentences[0])}]){
    assert.throws(()=>validate(value));
  }
  for(const bad of [{lang:'__proto__'},{lang:['la']},{form:' '},{note:'\u0000'}]){
    const copy=structuredClone(draft);
    Object.assign(copy.sentences[0].words[0],bad);
    assert.throws(()=>validate(copy));
  }
  const huge={...draft,sentences:Array(100).fill({note:'',words:Array(100).fill({lang:'la',form:'puella',note:'a'.repeat(100)})})};
  assert.throws(()=>validate(huge),/500 words/);
  const full={...draft,sentences:Array(5).fill({note:'',words:Array(100).fill({lang:'la',form:'字'.repeat(100),note:'字'.repeat(300)})})};
  assert.throws(()=>validate(full),/500 KB/);
});
