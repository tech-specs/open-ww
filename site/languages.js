// Study tables are editorial. Reference entries are independent, attributed datasets.
'use strict';
globalThis.Languages = (() => {
  const packs = {
    grc: {
      name:'Attic Greek', source:'LSJ', direction:'ltr',
      alphabet:'αβγδεζηθικλμνξοπρστυφχψω',
      names:'Alpha Beta Gamma Delta Epsilon Zeta Eta Theta Iota Kappa Lambda Mu Nu Xi Omicron Pi Rho Sigma Tau Upsilon Phi Chi Psi Omega',
      variants:{σ:'ς'},
      examples:['λόγου','λόγος','παῖδες','γράφει'], meanings:['word','child','write'],
      mode:'Ignore Greek marks', scope:'LSJ includes other Greek dialects and periods. Check each citation before assuming Attic usage.',
      help:'Try λόγου. The ending -ου can signal a relationship such as possession. Compare λόγοι for more than one. Standard search ignores accents, breathings and iota subscripts, and treats σ and ς alike.',
      letters:'24 letters · Lowercase sigma usually appears as ς at the end of a word.',
      lesson:['γίγνονται παῖδες δύο','Two children are born. The plural verb agrees with παῖδες.','Xenophon, Anabasis 1.1.1','https://beta.perseus.tufts.edu/urn%3Acts%3AgreekLit%3Atlg0032.tlg006.perseus-grc2%3A1.1/'],
      grammar:['Ancient Greek for Everyone','https://pressbooks.pub/ancientgreek/'],
      tables:[]
    },
    hbo: {
      name:'Biblical Hebrew', source:'Strong’s', direction:'rtl',
      alphabet:'אבגדהוזחטיכלמנסעפצקרשת',
      names:'Aleph Bet Gimel Dalet He Waw Zayin Het Tet Yod Kaf Lamed Mem Nun Samekh Ayin Pe Tsadi Qof Resh Shin/Sin Tav',
      variants:{כ:'ך',מ:'ם',נ:'ן',פ:'ף',צ:'ץ'},
      examples:['מלך','דָּבָר','שָׁלוֹם','אוֹר'], meanings:['king','word','light'],
      mode:'Ignore Hebrew marks', scope:'Strong’s Hebrew entries and names. Historical English glosses can differ from present usage.',
      help:'Try מלך. Without vowels you may see both a king and a verb meaning to reign. A construct noun links to what follows, as in “king of …”. Standard search ignores vowel points, consonant dots and cantillation.',
      letters:'22 letters · Read right to left. Five letters have special final shapes. A dot distinguishes shin from sin.',
      lesson:['וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר','And God said, “Let there be light.” The short form יְהִי expresses a wish or command.','Genesis 1:3 · WLC, accents omitted','https://biblehub.com/text/genesis/1-3.htm'],
      grammar:['unfoldingWord Hebrew Grammar','https://uhg.readthedocs.io/en/latest/'],
      tables:[]
    }
  };
  function table(lang,type,gloss,forms,labels) {
    const words=forms.split(' ');
    if(words.length!==labels.length) throw Error('Incomplete teaching table');
    packs[lang].tables.push({lang,type,gloss,lemma:words[0],forms:words.map((word,i)=>({word,label:labels[i]}))});
  }
  const cases=['Nominative','Genitive','Dative','Accusative','Vocative'];
  for (const [gloss,gender,forms] of [
    ['word, account, speech','masculine','λόγος λόγου λόγῳ λόγον λόγε λόγοι λόγων λόγοις λόγους λόγοι'],
    ['friend','masculine','φίλος φίλου φίλῳ φίλον φίλε φίλοι φίλων φίλοις φίλους φίλοι'],
    ['life','masculine','βίος βίου βίῳ βίον βίε βίοι βίων βίοις βίους βίοι'],
    ['person, human being','masculine','ἄνθρωπος ἀνθρώπου ἀνθρώπῳ ἄνθρωπον ἄνθρωπε ἄνθρωποι ἀνθρώπων ἀνθρώποις ἀνθρώπους ἄνθρωποι'],
    ['gift','neuter','δῶρον δώρου δώρῳ δῶρον δῶρον δῶρα δώρων δώροις δῶρα δῶρα'],
    ['child, son, daughter','masculine or feminine','παῖς παιδός παιδί παῖδα παῖ παῖδες παίδων παισί παῖδας παῖδες']
  ]) table('grc','Noun',gloss,forms,['singular','plural'].flatMap(n=>cases.map(c=>c+' '+n+' · '+gender)));
  for(const [stem,gloss] of [['γράφ','write'],['λέγ','say, speak'],['λύ','loosen, release'],['πέμπ','send'],['φέρ','carry, bring']]) {
    table('grc','Verb',gloss,['ω','εις','ει','ομεν','ετε','ουσι','ουσιν','ειν'].map(e=>stem+e).join(' '),
      [...['1st singular','2nd singular','3rd singular','1st plural','2nd plural','3rd plural','3rd plural'].map(p=>'Present active indicative · '+p),'Present active infinitive']);
  }
  table('grc','Verb','become, come into being, be born','γίγνομαι γίγνονται',['Present middle indicative · 1st singular','Present middle indicative · 3rd plural']);
  table('grc','Numeral','two','δύο',['Numeral · two']);
  for(const [gloss,gender,forms] of [
    ['word, matter','masculine','דָּבָר דְּבַר דְּבָרִים דִּבְרֵי'],
    ['king','masculine','מֶלֶךְ מֶלֶךְ מְלָכִים מַלְכֵי'],
    ['house','masculine','בַּיִת בֵּית בָּתִּים בָּתֵּי'],
    ['horse','masculine','סוּס סוּס סוּסִים סוּסֵי'],
    ['son','masculine','בֵּן בֶּן בָּנִים בְּנֵי'],
    ['year','feminine','שָׁנָה שְׁנַת שָׁנִים שְׁנֵי']
  ]) table('hbo','Noun',gloss,forms,['singular','plural'].flatMap(n=>['absolute','construct'].map(s=>gender+' '+n+' · '+s)));
  table('hbo','Noun','peace, well-being','שָׁלוֹם',['Masculine singular']);
  table('hbo','Noun','light','אוֹר',['Masculine singular']);
  table('hbo','Noun','God, gods','אֱלֹהִים',['Plural in form · singular agreement in Genesis 1:3']);
  const perfect='Qal perfect · 3rd masculine singular';
  table('hbo','Verb','say','אָמַר וַיֹּאמֶר',[perfect,'Qal wayyiqtol · 3rd masculine singular']);
  table('hbo','Verb','be, become','הָיָה יְהִי',[perfect,'Qal jussive · 3rd masculine singular']);
  table('hbo','Verb','reign','מָלַךְ מָלְכָה מָלְכוּ',[perfect,'Qal perfect · 3rd feminine singular','Qal perfect · 3rd plural']);
  table('hbo','Verb','write','כָּתַב כָּתְבָה כָּתַבְתִּי כָּתְבוּ',[perfect,'Qal perfect · 3rd feminine singular','Qal perfect · 1st singular','Qal perfect · 3rd plural']);
  const exact=s=>s.trim().normalize('NFC').toLowerCase();
  const fold=s=>exact(s).normalize('NFD').replace(/\p{M}/gu,'').replace(/ς/g,'σ').trim();
  function range(rows,key) {
    function bound(high) {
      let left=0,right=rows.length;
      while(left<right) {
        const mid=(left+right)>>>1;
        const value=rows[mid][0];
        if(value<key || (high && value.startsWith(key))) left=mid+1;
        else right=mid;
      }
      return left;
    }
    return [bound(false),bound(true)];
  }
  function suggest(lang,raw) {
    const key=fold(raw);
    if(!key) return [];
    const rows=wwRefs[lang], [first,end]=range(rows,key);
    const choices=new Set();
    for(let i=first;i<end && choices.size<10;i++) choices.add(rows[i][1]);
    return [...choices];
  }
  function reference(lang,row) {
    const [,lemma,id,file,excerpt,body]=row;
    return {lang,lemma,id,file,excerpt,gloss:body,type:'Reference',forms:[],note:packs[lang].source+(lang==='hbo'&&excerpt?' · proper name':' · headword')};
  }
  function lookup(lang,raw,mode='standard',limit=21) {
    if(lang==='la') return Words.lookup(raw,mode,limit);
    if(!Object.hasOwn(packs,lang)) return [];
    const query=exact(raw), key=fold(raw), strict=mode==='exact', english=mode==='english';
    if(!key || raw.length>256) return [];
    const hits=[];
    for(const table of packs[lang].tables) {
      const matches=table.forms.filter(f=>strict?exact(f.word)===query:fold(f.word)===key);
      if(english?table.gloss.includes(query):matches.length)
        hits.push({...table,note:'Teaching example · selected forms', matches:english?null:matches});
    }
    const rows=wwRefs[lang];
    if(english) {
      // Search literal text only. Do not turn student input into a regular expression.
      const needle=query.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      const pattern=new RegExp(needle,'i');
      // A short meaning such as "king" must outrank "making" or "kingdom".
      const firstSense=new RegExp('^(?:(?:a|an|the|to) )?'+needle+'(?=$|[,.;:·]| [·(])','i');
      const whole=new RegExp('(?:^|[^a-z])'+needle+'(?=$|[^a-z])','i');
      const ranks=[[],[],[],[]];
      for(const row of rows) {
        const lead=lang==='grc'?row[4]:row[5];
        if(firstSense.test(lead)) ranks[0].push(row);
        else if(ranks[1].length<limit && whole.test(lead)) ranks[1].push(row);
        else if(ranks[2].length<limit && whole.test(row[5])) ranks[2].push(row);
        else if(ranks[3].length<limit && pattern.test(row[5])) ranks[3].push(row);
        if(ranks[0].length>=limit) break;
      }
      for(const row of ranks.flat().slice(0,limit)) hits.push(reference(lang,row));
    } else {
      const refs=[];
      const keys=new Set([key,...hits.map(h=>fold(h.lemma))]);
      for(const stem of keys) {
        const [first,end]=range(rows,stem);
        for(let i=first;i<end && rows[i][0]===stem;i++) {
          const row=rows[i];
          const same=exact(row[1])===query;
          if(strict && !same && !hits.some(h=>exact(h.lemma)===exact(row[1]))) continue;
          refs.push({row,same});
        }
      }
      refs.sort((a,b)=>Number(b.same)-Number(a.same));
      for(const {row} of refs.slice(0,limit)) hits.push(reference(lang,row));
    }
    return hits.slice(0,limit);
  }
  return {packs,fold,lookup,range,suggest,reference};
})();
