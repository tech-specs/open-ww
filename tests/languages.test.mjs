import test from 'node:test';
import assert from 'node:assert/strict';
import '../site/words.js';
import '../site/engine.js';
import '../site/references.js';
import '../site/languages.js';

const {packs,lookup,fold,range,suggest}=Languages;
for(const [lang,count,letters] of [['grc',117214,24],['hbo',8021,22]]) {
  const rows=wwRefs[lang],pack=packs[lang];
  test(lang+' reference index retains every record and browsable headword',()=>{
    assert.equal(rows.length,count);
    assert.equal(pack.alphabet.length,letters);
    assert.equal(pack.names.split(' ').length,letters);
    for(const ch of pack.alphabet) {
      const [first,end]=range(rows,ch);
      assert.ok(first<end);
      assert.ok(rows[first][0].startsWith(ch) && rows[end-1][0].startsWith(ch));
    }
    assert.deepEqual(range(rows,''),[0,count]);
    let previous='';
    for(const [key,lemma,id,file,,text] of rows) {
      assert.ok(key>=previous && key===fold(lemma) && id && text && lemma.length<=256);
      previous=key;
      assert.match(file,/^(greatscott\d\d|StrongHebrewG)\.xml#L[0-9]+$/);
      const [first]=range(rows,key);
      assert.equal(rows[first][0],key);
    }
    const word=rows.reduce((a,r)=>r[1].length>a.length?r[1]:a,'');
    assert.ok(lookup(lang,word,'exact').some(e=>e.lemma===word));
    Words.validate({schema:1,title:'',sentences:[{note:'',words:[{lang,form:word,note:''}]}]});
  });
  test(lang+' teaching and reading forms map to their tables and reference entries',()=>{
    for(const table of pack.tables) {
      assert.ok(lookup(lang,table.lemma).some(h=>h.file),table.lemma);
      for(const form of table.forms) {
        assert.ok(lookup(lang,form.word.normalize('NFD'),'exact').some(h=>
          h.lemma===table.lemma && h.matches?.some(m=>m.label===form.label)),form.word);
      }
    }
    for(const word of pack.lesson[0].split(' ')) assert.ok(lookup(lang,word).some(h=>h.matches),word);
    for(const term of ['','\u0300','<script>','.*^[$]']) assert.deepEqual(lookup(lang,term),[]);
    assert.deepEqual(lookup(lang,'.*^[$]','english'),[]);
  });
}
test('Greek accents, sigma and dialect ambiguity',()=>{
  for(const form of ['λόγος','ΛΟΓΟΣ','λογοσ','λόγος']) assert.ok(lookup('grc',form).some(h=>h.id==='n63772'));
  assert.equal(lookup('grc','λογος','exact').length,0);
  assert.ok(lookup('grc','βιος').some(h=>h.lemma==='βιός'));
  assert.ok(!lookup('grc','βίος','exact').some(h=>h.lemma==='βιός'));
  assert.ok(lookup('grc','democracy','english').some(h=>h.lemma==='δημοκρατία'));
  assert.ok(suggest('grc','λογο').every(x=>fold(x).startsWith('λογο')));
});
test('Hebrew marks preserve alternatives and literal spelling',()=>{
  for(const form of ['מלך','מֶ֫לֶךְ']) {
    const hits=lookup('hbo',form);
    assert.ok(hits.some(h=>h.id==='H4428') && hits.some(h=>h.id==='H4427'));
  }
  assert.ok(!lookup('hbo','מֶלֶךְ','exact').some(h=>h.id==='H4427'));
  assert.ok(lookup('hbo','king','english').some(h=>h.id==='H4428'));
  assert.ok(suggest('hbo','מלך').includes('מֶלֶךְ'));
  assert.ok(!wwRefs.hbo.some(r=>r[2]==='H2'));
  assert.ok(!lookup('grc','מלך').length && !lookup('hbo','λόγος').length);
});

test('English glosses precede incidental substrings and citations',()=>{
  for(const [term,lemma] of [['king','βασιλεύς'],['house','οἶκος'],['rose','ῥόδον'],['earth','γῆ']]) {
    assert.ok(lookup('grc',term,'english',5).some(h=>h.lemma===lemma),term);
  }
  assert.equal(lookup('hbo','king','english').find(h=>h.file).id,'H4428');
});
