import test from 'node:test';
import assert from 'node:assert/strict';
for (const name of ['words','engine','references','languages','english-data','support']) await import('../site/'+name+'.js');
const sense=(q,id)=>Support.meanings(q).find(s=>s.id===id);
test('English index has pinned size and valid sense references',()=>{
  assert.equal(wwEnglish.words.length,147306);
  assert.equal(wwEnglish.senses.length,117659);
  for(const [term,ids] of wwEnglish.words) {
    assert.ok(term.length);
    for(const i of ids) assert.ok(Number.isInteger(i)&&i>=0&&i<wwEnglish.senses.length);
  }
  assert.match(wwEnglish.notice,/Princeton University/);
});
test('selected sense cannot leak through to an unrelated literal match',()=>{
  assert.deepEqual(Support.candidates('grc','bank',sense('bank','n09213565')).map(x=>x.entry.lemma),['ὄχθη']);
  assert.deepEqual(Support.candidates('la','bank',sense('bank','n08420278')),[]);
  assert.deepEqual(Support.candidates('grc','bank',sense('bank','n00169305')),[]);
  assert.deepEqual(Support.candidates('grc','king',sense('bank','n09213565')),[]);
});
test('sovereign sense identifies precise records and excludes proper names',()=>{
  const s=sense('king','n10231515');
  assert.equal(Support.candidates('hbo','king',s)[0].entry.id,'H4428');
  assert.equal(Support.candidates('grc','king',s)[0].entry.id,'n19546');
  assert.equal(Support.candidates('la','king',s)[0].entry.lemma,'rex');
});
test('be and light senses distinguish forms without claiming contextual translation',()=>{
  assert.equal(Support.candidates('la','be',sense('be','v02604760'))[0].entry.lemma,'sum');
  assert.equal(Support.candidates('la','be',null)[0].entry.lemma,'sum');
  assert.equal(Support.candidates('la','light',sense('light','a01186408'))[0].entry.id,25589);
  assert.equal(Support.candidates('grc','light',sense('light','n13983304'))[0].entry.lemma,'φῶς');
  assert.deepEqual(Support.candidates('la','automobile',null),[]);
});
test('practice identity retains marks and language, but permits canonical equivalence',()=>{
  const same=(lang,a,b)=>Support.samePractice({lang,form:a},{lang,form:b});
  assert.equal(same('grc','βίος','βιός'),false);
  assert.equal(same('hbo','מֶלֶךְ','מָלַךְ'),false);
  assert.equal(same('grc','βίος','βιος'),false);
  assert.equal(same('grc','βίος','βίος'.normalize('NFD')),true);
  assert.equal(Support.samePractice({lang:'grc',form:'λόγος'},{lang:'grc-x-koine',form:'λόγος'}),false);
});
test('reading guide preserves sin versus shin and Greek iota subscript',()=>{
  assert.equal(Support.reading('hbo','שָׂדֶה'),'śdh');
  assert.equal(Support.reading('hbo','שָׁלוֹם'),'šlwm');
  assert.equal(Support.reading('hbo','שלום'),'š/ślwm');
  assert.equal(Support.reading('grc','λόγῳ'),'logōi');
  assert.equal(Support.reading('grc','ὁ'),'ho');
});
test('capability contract does not claim support for writing-only languages',()=>{
  for(const l of Object.keys(Words.profiles)) {
    assert.equal(Support.capability(l).writing,true);
    assert.equal(Support.capability(l).syntax,'unavailable');
  }
  assert.equal(Support.capability('grc-x-koine').dictionary,false);
  assert.equal(Support.capability('hbo').dictionary,true);
  assert.equal(Support.capability('not-a-language').writing,false);
});
test('bounded randomized normalization keeps original spelling in saved drafts',()=>{
 let n=42; const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n;};
 const rows=['λόγος','βίος','βιός','שָׁלוֹם','מֶלֶךְ','מָלַךְ','puellā','𒀀','<script>'];
 for(let i=0;i<500;i++){
  const form=rows[random()%rows.length].normalize(random()%2?'NFC':'NFD');
  const clean=Words.validate({schema:1,title:'Fuzz',sentences:[{note:'',words:[{form,lang:'la',note:''}]}]});
  assert.equal(clean.sentences[0].words[0].form,form);
  assert.equal(Words.normalize(form),Words.normalize(form.normalize('NFD')));
 }
});

test('every editorial concept resolves its cited record and exact form',()=>{
  for(const [id,entries] of Object.entries(Support.concepts)){
    const raw=wwEnglish.senses.find(s=>s[0]===id)?.[1][0];
    assert.ok(raw,id);
    const selected=sense(raw,id);
    assert.ok(selected,id);
    for(const [lang,links] of Object.entries(entries)) {
      const hits=Support.candidates(lang,raw,selected);
      assert.equal(hits.length,links.length,id+' '+lang);
      assert.deepEqual(hits.map(h=>h.entry.id),links.map(x=>x[0]));
    }
  }
});
