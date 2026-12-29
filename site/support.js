'use strict';
globalThis.Support=(()=>{
  const {words,senses,exceptions}=wwEnglish;
  const pos={n:'noun',v:'verb',a:'adjective',s:'adjective',r:'adverb'};
  const normalize=raw=>raw.trim().toLowerCase().replace(/[_\s]+/g,' ');
  function position(term) {
    let lo=0,hi=words.length;
    while(lo<hi) {
      const mid=(lo+hi)>>>1;
      if(words[mid][0]<term) lo=mid+1;
      else hi=mid;
    }
    return lo;
  }
  function suggest(raw) {
    const term=normalize(raw);
    if(term.length<2) return [];
    const start=position(term);
    return words.slice(start,start+10).filter(([w])=>w.startsWith(term)).map(([w])=>w);
  }
  function meanings(raw) {
    const term=normalize(raw);
    if(!term) return [];
    const forms=new Set([term]);
    if(Object.hasOwn(exceptions,term)) for(const base of exceptions[term]) forms.add(base);
    if(words[position(term)]?.[0]!==term && forms.size===1) {
      for(const [ending,replacement] of [['ies','y'],['es',''],['s',''],['ing',''],['ing','e'],['ed',''],['ed','e']]) {
        if(term.length>ending.length+1 && term.endsWith(ending)) forms.add(term.slice(0,-ending.length)+replacement);
      }
    }
    const results=new Map();
    for(const base of forms) {
      const row=words[position(base)];
      if(row?.[0]!==base) continue;
      for(const i of row[1]) {
        const [id,terms,gloss]=senses[i];
        if(!results.has(id)) results.set(id,{id,terms,gloss,base,part:pos[id[0]]});
      }
    }
    return [...results.values()];
  }
  // Editorial concept links, not a trained translation model. Each link
  // identifies an exact source record and a WordNet 3.0 synset. Unlinked
  // senses deliberately abstain rather than leak through literal matching.
  const concepts=Object.freeze({
    n09213565:{la:[[33736,'ripa','river bank']],grc:[['n76219','ὄχθη','greatscott55.xml#L716','river bank']]},
    v02603699:{la:[[0,'sum','exist']]},
    v02604760:{la:[[0,'sum','copula']]},
    n10231515:{la:[[33680,'rex','sovereign']],grc:[['n19546','βασιλεύς','greatscott12.xml#L1956','sovereign']],hbo:[['H4428','מֶלֶךְ','StrongHebrewG.xml#L58130','sovereign']]},
    n13983304:{la:[[26090,'lux','illumination']],grc:[['n112863','φῶς','greatscott81.xml#L2654','illumination']],hbo:[['H216','אוֹר','StrongHebrewG.xml#L2778','illumination']]},
    a01186408:{la:[[25589,'levis','light in weight']],grc:[['n33486','ἐλαφρός','greatscott22.xml#L4633','light in weight']]},
    n06286395:{la:[[38646,'verbum','word']],hbo:[['H1697','דָּבָר','StrongHebrewG.xml#L21754','word']]},
    n10084295:{la:[[32256,'puella','girl']]},
    n10112591:{la:[[3014,'amicus','friend']],grc:[['n111463','φίλος','greatscott80.xml#L4451','friend; also adjectival']]},
    n03544360:{la:[[18417,'domus','dwelling']],grc:[['n72357','οἶκος','greatscott53.xml#L1128','dwelling']],hbo:[['H1004','בַּיִת','StrongHebrewG.xml#L12834','house']]},
    v00993014:{la:[[34443,'scribo','write']],grc:[['n22825','γράφω','greatscott15.xml#L2644','write']],hbo:[['H3789','כָּתַב','StrongHebrewG.xml#L49918','write']]},
    n07935504:{la:[[4332,'aqua','water']],grc:[['n106502','ὕδωρ','greatscott77.xml#L1317','water']],hbo:[['H4325','מַיִם','StrongHebrewG.xml#L56826','water']]},
    n09450163:{la:[[35351,'sol','sun']],grc:[['n46892','ἥλιος','greatscott32.xml#L1163','sun']],hbo:[['H8121','שֶׁמֶשׁ','StrongHebrewG.xml#L108774','sun']]},
    n09334396:{la:[[37101,'terra','land']],grc:[['n22100','γῆ','greatscott15.xml#L438','land']],hbo:[['H776','אֶרֶץ','StrongHebrewG.xml#L9797','land']]},
    n13970236:{la:[[29590,'pax','absence of war']],grc:[['n31192','εἰρήνη','greatscott21.xml#L3784','peace']],hbo:[['H7965','שָׁלוֹם','StrongHebrewG.xml#L106520','peace; also well-being']]},
    n09917593:{grc:[['n76703','παῖς','greatscott56.xml#L1081','child']],hbo:[['H3206','יֶלֶד','StrongHebrewG.xml#L41954','child, lad']]},
    n13961399:{la:[[39057,'vita','life']],grc:[['n19972','βίος','greatscott12.xml#L3301','course of life']]}
  });
  const capability=(lang)=>Object.freeze({
    writing:Object.hasOwn(Words.profiles,lang),
    dictionary:['la','grc','hbo'].includes(lang),
    morphology:['la','grc','hbo'].includes(lang)?'partial':'unavailable',
    syntax:'unavailable',
    semantics:['la','grc','hbo'].includes(lang)?'experimental':'unavailable',
    reading:['grc','grc-x-koine','hbo'].includes(lang)?'letter-guide':'unavailable',
    review:'experimental'
  });
  const identity=(lang,form)=>lang+':'+Words.normalize(form);
  const samePractice=(a,b)=>identity(a.lang,a.form)===identity(b.lang,b.form);
  function candidates(lang,raw,sense,limit=8) {
    const query=normalize(raw);
    if(!query || !capability(lang).dictionary || !Number.isInteger(limit) || limit<1) return [];
    if(sense) {
      // Only accept a sense actually owned by this query, not arbitrary input.
      if(!meanings(raw).some(item=>item.id===sense.id)) return [];
      const links=Object.hasOwn(concepts,sense.id)?concepts[sense.id][lang]||[]:[];
      return links.slice(0,limit).flatMap(([id,lemma,fileOrLabel,label])=>{
        const entry=lang==='la'?Words.paradigm(id):
          wwRefs[lang].filter(row=>row[2]===id && row[3]===fileOrLabel).map(row=>Languages.reference(lang,row))[0];
        if(!entry || Words.normalize(entry.lemma)!==Words.normalize(lemma)) return [];
        return [{entry,via:lang==='la'?fileOrLabel:label,level:'editorial concept link',direct:false,senseId:sense.id}];
      });
    }
    // Unselected meaning: retrieve literal gloss fragments only. No citations,
    // substring mentions or inferred cross-language equivalence.
    const rows=lang==='la'?wwData.rows:wwRefs[lang];
    const found=[];
    for(let i=0;i<rows.length;i++) {
      const row=rows[i];
      if(lang==='hbo'&&row[4]) continue; // Proper names are not default gloss candidates.
      const text=lang==='la'?row[2]:lang==='grc'?row[4]:row[5].split(' · ',2).join(', ');
      const units=text.toLowerCase().split(/[,;·]/).map(x=>x.trim().replace(/^(?:an? |the |to )/,'').replace(/[.:]$/,''));
      const exact=units.indexOf(query);
      if(exact>=0) found.push({i,score:exact===0?2:1});
    }
    found.sort((a,b)=>b.score-a.score||a.i-b.i);
    const result=[], seen=new Set();
    if(lang==='la'&&['be','exist'].includes(query)) {
      result.push({entry:Words.paradigm(0),via:query,level:'literal teaching gloss',direct:true});
      seen.add('sum');
    }
    for(const {i} of found) {
      if(result.length>=limit) break;
      const entry=lang==='la'?Words.paradigm(i+1):Languages.reference(lang,rows[i]);
      if(entry.lemma.startsWith('Stem ·') || seen.has(entry.lemma)) continue;
      seen.add(entry.lemma);
      result.push({entry,via:query,level:'literal gloss match',direct:true});
    }
    return result;
  }
  const koine='grc-x-koine';
  const greek='αβγδεζηθικλμνξοπρστυφχψω';
  const roman='a b g d e z ē th i k l m n x o p r s t y ph ch ps ō'.split(' ');
  const hebrew='אבגדהוזחטיכךלמםנןסעפףצץקרשת';
  const consonants='ʾ b g d h w z ḥ ṭ y k k l m m n n s ʿ p p ṣ ṣ q r š t'.split(' ');
  function reading(lang,form) {
    const norm=Languages.fold(form);
    if(lang==='grc'||lang===koine) {
      const rough=/^[αεηιουωρ][\u0300-\u036f]*\u0314|^[αεηουω][ιυ][\u0300-\u036f]*\u0314/.test(form.toLowerCase().normalize('NFD'));
      const letters=[...form.toLowerCase().normalize('NFD').replace(/\u0345/g,'ι').replace(/\p{M}/gu,'').replace(/ς/g,'σ')].map(c=>roman[greek.indexOf(c)]??c).join('');
      return (rough && !norm.startsWith('ρ')?'h':'')+letters.replace(/^r/,rough?'rh':'r');
    }
    if(lang==='hbo') {
      return form.normalize('NFD').replace(/ש(\p{M}*)/gu,(_,marks)=>marks.includes('\u05c2')?'ś':marks.includes('\u05c1')?'š':'š/ś').replace(/\p{M}/gu,'').split('').map(c=>consonants[hebrew.indexOf(c)]??c).join('');
    }
    return '';
  }
  // Each line pairs an example with an English gloss. Nothing here is
  // generated by substituting tokens into a sentence template.
  const examples={
    la:[
      ['puella rosam amat','The girl loves a rose.','puella|girl;rosam|a rose;amat|loves','The ending -am marks the object here. Compare rosa, the dictionary form.'],
      ['puella librum videt','The girl sees a book.','puella|girl;librum|a book;videt|sees','Librum is the object of videt. Look up liber to compare forms.'],
      ['amicus bonus est','The friend is good.','amicus|friend;bonus|good;est|is','Bonus agrees with amicus in gender, number and case.']
    ],
    grc:[
      ['ὁ φίλος γράφει','The friend writes.','ὁ|the;φίλος|friend;γράφει|writes','The article ὁ and the noun φίλος are nominative singular here.'],
      ['ὁ ἄνθρωπος λόγον λέγει','The person delivers a speech.','ὁ|the;ἄνθρωπος|person;λόγον|a speech;λέγει|speaks','Compare λόγος and λόγον. The latter is the object of λέγει here.'],
      ['γίγνονται παῖδες δύο','Two children are born.','γίγνονται|are born;παῖδες|children;δύο|two','The verb and παῖδες are plural.','Xenophon, Anabasis 1.1.1',Languages.packs.grc.lesson[3]]
    ],
    hbo:[
      ['דְּבַר הַמֶּלֶךְ','The word of the king.','דְּבַר|word of;הַמֶּלֶךְ|the king','Compare דָּבָר with דְּבַר. The shorter form links the noun to its possessor.'],
      ['מֶלֶךְ כָּתַב','A king wrote.','מֶלֶךְ|a king;כָּתַב|wrote','The verb is third person masculine singular. Read the first word on the right.'],
      ['וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר','And God said, “Let there be light.”','וַיֹּאמֶר|and said;אֱלֹהִים|God;יְהִי|let there be;אוֹר|light','The short form יְהִי expresses a wish or command.','Genesis 1:3 · WLC',Languages.packs.hbo.lesson[3]]
    ],
    [koine]:[
      ['Ἐν ἀρχῇ ἦν ὁ λόγος','In the beginning was the Word.','Ἐν|in;ἀρχῇ|beginning;ἦν|was;ὁ|the;λόγος|Word','The preposition ἐν takes the dative here. Notice the iota subscript in ἀρχῇ.','John 1:1','https://biblehub.com/interlinear/john/1-1.htm'],
      ['ἐν αὐτῷ ζωὴ ἦν','In him was life.','ἐν|in;αὐτῷ|him;ζωὴ|life;ἦν|was','The dative αὐτῷ follows ἐν. Compare ζωή in isolation with ζωὴ before another word.','John 1:4','https://biblehub.com/lexicon/john/1-4.htm']
    ]
  };
  function example(lang,form) {
    const lines=examples[lang]||[];
    const key=Words.normalize(form);
    for(const [text,translation,pairs,help,credit,url] of lines) {
      const match=pairs.split(';').map(p=>p.split('|')).find(([w])=>Words.normalize(w)===key);
      if(match) return {text,translation,meaning:match[1],help,credit,url};
    }
    return null;
  }
  return {meanings,candidates,suggest,reading,example,examples,koine,capability,identity,samePractice,concepts};
})();
