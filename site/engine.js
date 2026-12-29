'use strict';
globalThis.Words = (() => {
  const {rows, rules} = globalThis.wwData;
  const normalize = s => s.normalize('NFC').trim().toLowerCase();
  const fold = s => normalize(s).normalize('NFD').replace(/\u0304/g,'').normalize('NFC');
  const names = {N:'Noun', ADJ:'Adjective', V:'Verb', ADV:'Adverb', PREP:'Preposition',
    INTERJ:'Interjection', CONJ:'Conjunction', PRON:'Pronoun', NUM:'Numeral', PACK:'Pronominal compound'};
  const cases = {NOM:'Nominative', GEN:'Genitive', DAT:'Dative', ACC:'Accusative', ABL:'Ablative', VOC:'Vocative'};
  const tenses = {PRES:'Present', IMPF:'Imperfect', FUT:'Future', PERF:'Perfect', PLUP:'Pluperfect', FUTP:'Future perfect'};
  const genders = {M:'masculine',F:'feminine',N:'neuter',C:'masculine or feminine'};
  const persons = ['1st','2nd','3rd'];
  const stems = new Map(), glosses = [], byPart = new Map();
  const compare = (a,b) => a===b ? 0 : a<b ? -1 : 1;
  const add = (map,key,value) => {
    if (!map.has(key)) map.set(key,[]);
    map.get(key).push(value);
  };
  rules.forEach(rule => add(byPart,rule[0],rule));
  rows.forEach(([bases,info,sense],i) => {
    glosses.push(normalize(sense));
    for (const base of new Set(bases.map(fold))) {
      if (base && base !== 'zzz') add(stems,base,i);
    }
  });
  // Quantity is editorial and limited to these teaching paradigms.
  // Preserve unmarked upstream candidates as unresolved when searching with macrons.
  const profiles = {
    la:'Latin', grc:'Attic Greek', hbo:'Biblical Hebrew', arc:'Aramaic', akk:'Old Babylonian Akkadian',
    'grc-x-koine':'Koine Greek', 'la-x-medieval':'Medieval Latin', ang:'Old English', non:'Old Norse',
    got:'Gothic', syc:'Classical Syriac', sux:'Sumerian', sa:'Classical Sanskrit'
  };
  const charts = new Map();
  function chart(id, lemma, type, gloss, forms, labels, section) {
    charts.set(id,{id,lemma,type,gloss,section,forms:forms.split(' ').map((word,i)=>({
      word, label:labels[i%labels.length]+' '+(i<labels.length?'singular':'plural')
    }))});
  }
  for (const [id,base,sense] of [[32256,'puell','girl'],[33804,'ros','rose']]) {
    chart(id,base+'a','Noun',sense,'a ae ae am ā a ae ārum īs ās īs ae'.split(' ').map(x=>base+x).join(' '),Object.values(cases),41);
  }
  const present = persons.map(x=>'Present active indicative · '+x+' person');
  chart(2871,'amō','Verb','love','amō amās amat amāmus amātis amant',present,184);
  chart(0,'sum','Verb','be','sum es est sumus estis sunt',present,170);
  // Extend the irregular teaching table using the stems in A&G section 170.
  for(const [tense,stem,endings] of [
    ['Imperfect','er','am ās at āmus ātis ant'],
    ['Future','er','ō is it imus itis unt'],
    ['Perfect','fu','ī istī it imus istis ērunt'],
    ['Pluperfect','fuer','am ās at āmus ātis ant'],
    ['Future perfect','fuer','ō is it imus itis int']
  ]){
    endings.split(' ').forEach((end,i)=>charts.get(0).forms.push({
      word:stem+end, label:tense+' active indicative · '+persons[i%3]+' person '+(i<3?'singular':'plural')
    }));
  }
  charts.get(0).forms.push(
    {word:'fuēre',label:'Perfect active indicative · 3rd person plural'},
    {word:'esse',label:'Present active infinitive'},
    {word:'fuisse',label:'Perfect active infinitive'}
  );
  function paradigm(id) {
    if (charts.has(id) && id!==2871) return charts.get(id);
    const [bases,info,gloss] = rows[id-1];
    const [pos,group,variant,kind] = info;
    const forms = [];
    if (['ADV','PREP','INTERJ','CONJ'].includes(pos) && bases[0] && bases[0]!=='zzz') {
      forms.push({word:bases[0],label:names[pos]});
    }
    for (const [,g,v,f,slot,end,line] of byPart.get(pos)||[]) {
      if ((g!=='0' && group!==g) || (v!=='0' && variant!==v)) continue;
      if (!bases[slot] || bases[slot]==='zzz') continue;
      let label;
      if (pos==='V') {
        if (!['1','2','3'].includes(group) || ['DEP','IMPERS','PERFDEF','SEMIDEP'].includes(kind)) continue;
        if (f[2]==='INF') {
          forms.push({word:bases[slot]+end,label:'Present active infinitive',line});
          continue;
        }
        if (!tenses[f[0]] || !persons[f[3]-1]) continue;
        label=tenses[f[0]]+' active indicative · '+persons[f[3]-1]+' person '+(f[4]==='S'?'singular':'plural');
      } else {
        if (!cases[f[0]] || !['P','S'].includes(f[1])) continue;
        if (pos==='N' && (f[2]==='C' ? kind==='N' : !['X',kind].includes(f[2]) && !['X','C'].includes(kind))) continue;
        if (pos==='ADJ' && !['POS','X'].includes(kind)) continue;
        const gender=genders[pos==='N'?kind:f[2]];
        label=cases[f[0]]+' '+(f[1]==='S'?'singular':'plural')+(gender?' · '+gender:'');
      }
      forms.push({word:bases[slot]+end,label,line});
    }
    if (id===2871) {
      const present=charts.get(id);
      return {...present,forms:[...present.forms,...forms.filter(f=>!f.label.startsWith('Present active indicative'))]};
    }
    // Some adjective tables list feminine before masculine.
    const preferred=pos==='ADJ' && forms.find(f=>f.label.startsWith('Nominative singular · masculine'));
    const citation = preferred || forms.find(f=>pos==='V'?f.label.startsWith('Present active indicative · 1st person singular'):f.label.startsWith('Nominative singular'));
    return {id,lemma:citation?.word||(!['V','ADJ','N'].includes(pos) && forms[0]?.word)||('Stem · '+(bases.find(x=>x&&x!=='zzz')||'unavailable')),
      type:names[pos],gloss:gloss.replace(/^\|+/,''),forms,info};
  }
  function lookup(raw,mode='standard',limit=30) {
    const q=normalize(raw), key=fold(q);
    if (!key || q.length>100) return [];
    if (mode==='english') {
      const hits=['be','exist'].includes(q)?[0]:[];
      const other=[];
      const examples={girl:32256,rose:33804,love:2871,book:25631};
      if(Object.hasOwn(examples,q)) hits.push(examples[q]);
      for (let i=0;i<glosses.length;i++) {
        if (glosses[i].startsWith(q) && !hits.includes(i+1)) hits.push(i+1);
        else if (other.length<limit && glosses[i].includes(q) && !hits.includes(i+1)) other.push(i+1);
        if (hits.length>=limit) break;
      }
      return [...hits,...other].slice(0,limit).map(paradigm);
    }
    const ids=new Set(charts.keys());
    for(let n=1;n<=Math.min(19,key.length);n++)
      for(const i of stems.get(key.slice(0,n))||[]) ids.add(i+1);
    const hits=[];
    for (const id of ids) {
      const entry=paradigm(id);
      const matches=entry.forms.filter(({word,line})=>{
        if (mode==='exact') return normalize(word)===q;
        if (entry.section && !line && key!==q) return normalize(word)===q;
        return key===fold(word);
      });
      if (!matches.length) continue;
      const note=entry.section && matches.every(m=>!m.line)?'Teaching paradigm':key!==q?'Vowel length unavailable · possible match':
        'Dictionary candidate';
      hits.push({...entry,matches,note});
    }
    return hits.sort((a,b)=>Number(!!b.section)-Number(!!a.section)||compare(rows[a.id-1]?.[3],rows[b.id-1]?.[3])||a.id-b.id).slice(0,limit);
  }
  const sorted=[...stems.keys()].sort(compare);
  function suggest(raw) {
    const key=fold(raw);
    if(key.length<2) return [];
    let lo=0,hi=sorted.length;
    while(lo<hi) {
      const mid=(lo+hi)>>>1;
      if(sorted[mid]<key) lo=mid+1;
      else hi=mid;
    }
    // A lemma can extend its indexed stem. Prefer a complete headword,
    // including irregulars and canonical macrons, before longer candidates.
    const found=new Set(lookup(raw,'standard',30).map(e=>e.lemma)
      .filter(lemma=>fold(lemma)===key).slice(0,10));
    if(found.size===10) return [...found];
    for(let i=lo;i<Math.min(sorted.length,lo+50)&&sorted[i].startsWith(key);i++) {
      for(const id of stems.get(sorted[i])) {
        const {lemma}=paradigm(id+1);
        if (fold(lemma).startsWith(key)) found.add(lemma);
        if(found.size===10) return [...found];
      }
    }
    return [...found];
  }
  function validate(doc) {
    if (doc?.schema!==1 || !Array.isArray(doc.sentences) || !doc.sentences.length || doc.sentences.length>100 ||
      typeof doc.title!=='string' || doc.title.length>100) throw Error('Choose an Open WW version 1 document with 1–100 sentences.');
    const check = (s,n) => {
      if (typeof s!=='string'||s.length>n||/[\u0000-\u001f]/.test(s)) throw Error('A field contains invalid text or exceeds its limit.');
      return s;
    };
    let total=0;
    const clean={schema:1,title:check(doc.title,100),sentences:doc.sentences.map(s=>{
      if (!Array.isArray(s?.words)||s.words.length>100) throw Error('Each sentence supports up to 100 words.');
      total+=s.words.length;
      if(total>500) throw Error('The draft limit is 500 words. Save a copy and start a new draft.');
      return {note:check(s.note,500),words:s.words.map(w=>{
        if (!w || typeof w.lang!=='string' || !Object.hasOwn(profiles,w.lang) || !check(w.form,['grc','hbo'].includes(w.lang)?256:100).trim()) throw Error('Invalid language or empty word.');
        return {form:w.form,lang:w.lang,note:check(w.note,300)};
      })};
    })};
    if (new TextEncoder().encode(JSON.stringify(clean)).length>500000) throw Error('The document limit is 500 KB. Export this draft and start a new one.');
    return clean;
  }
  return {lookup,paradigm,validate,fold,normalize,suggest,profiles};
})();
