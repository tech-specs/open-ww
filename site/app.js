'use strict';
if (globalThis.Words && globalThis.Languages && globalThis.wwRefs && globalThis.Support && globalThis.wwEnglish) {
  const $ = id => document.getElementById(id);
  const {validate,normalize} = Words;
  const {packs,lookup,fold} = Languages;
  const targetKey='open-ww.target.v1';
  let target='la';
  const sessions=new Map();
  const make = (tag,text,cls) => {
    const n=document.createElement(tag);
    if(text!==undefined) n.textContent=text;
    if(cls) n.className=cls;
    return n;
  };
  const button = (text,fn,cls) => {
    const b=make('button',text,cls);
    b.type='button';
    b.onclick=fn;
    return b;
  };
  const say = text => { $('message').textContent=text; };
  const link = (label,url) => {
    const a=make('a',label);
    a.href=url;
    a.target='_blank';
    a.rel='noreferrer';
    return a;
  };
  const script = (text,lang) => {
    const b=make('bdi',text);
    b.lang=lang;
    return b;
  };
  const root='https://github.com/mk270/whitakers-words/blob/'+wwData.rev+'/';
  const source = entry => {
    if(entry.lang) {
      const pack=packs[entry.lang];
      if(!entry.file) return link(...pack.grammar);
      const url=(entry.lang==='grc'?wwRefs.greekUrl:wwRefs.hebrewUrl)+entry.file;
      return link(pack.source+' · '+entry.id,url);
    }
    return entry.id ? link('WORDS · line '+entry.id,root+'DICTLINE.GEN#L'+entry.id) : make('span','Editorial example');
  };
  const grammar = section => link('Allen & Greenough §'+section,'https://dcc.dickinson.edu/grammar/latin/category-search?field_gl_section_number_value='+section);
  const sets={
    la:['Latin', [['puella','girl, maiden'],['rosam','rose'],['amat','loves, likes'],['librum','book'],['videt','sees'],['bellum','war, battle'],['bonus','good'],['amicus','friend']]],
    grc:['Attic Greek',[...packs.grc.tables.map(t=>[t.lemma,t.gloss]),['γράφει','writes']]],
    hbo:['Biblical Hebrew',packs.hbo.tables.map(t=>[t.lemma,t.gloss])],
    [Support.koine]:['Koine Greek · reading help',[['λόγος','word'],['ἀρχῇ','beginning'],['ἦν','was'],['ζωὴ','life'],['Ἐν','in'],['αὐτῷ','him']]],
    arc:['Aramaic · sample',[['מַלְכָּא','king'],['שְׁמָא','name']]],
    akk:['Old Babylonian Akkadian · sample',[['šarrum','king'],['awīlum','person, man']]]
  };
  for (const [id,[label]] of Object.entries(sets)) {
    for (const select of [$('language'),$('deck')]) select.add(new Option(label,id));
  }
  for(const [lang,name] of Object.entries(Words.profiles)) {
    if(Object.hasOwn(sets,lang)) continue;
    const label=name+' · writing only';
    sets[lang]=[label,[]];
    $('language').add(new Option(label,lang));
  }
  $('deck').add(new Option('My draft · recognized examples','draft'));
  for(const [name,ids] of [
    ['Dictionary, writing and practice',['la','grc','hbo']],
    ['Reading help, writing and practice',[Support.koine]],
    ['Writing and sample practice',['arc','akk']],
    ['Writing and export only',Object.keys(sets).filter(id=>sets[id][1].length===0)]
  ]) {
    $('coverage-list').append(make('dt',name),make('dd',ids.map(id=>Words.profiles[id]).join(', ')));
  }
  const storageKey='open-ww.document.v1';
  const blank=()=>({schema:1,title:'Untitled',sentences:[{words:[],note:''}]});
  let doc=blank(), active=0, selected=0, historyBack=[], historyAhead=[], blocked=false;
  doc.title='First Latin sentence';
  doc.sentences[0].words=['puella','rosam','amat'].map(form=>({form,note:'',lang:'la'}));
  let last=null;
  try {
    last=localStorage.getItem(storageKey);
    if (last!==null) doc=validate(JSON.parse(last));
    $('saveState').textContent=last?'Restored from this profile':'Example · edits save locally';
  } catch {
    blocked=true;
    $('saveState').textContent='Could not load local work. Save a copy before closing.';
  }
  function save() {
    try {
      if (blocked || localStorage.getItem(storageKey)!==last) throw Error();
      const data=JSON.stringify(doc);
      localStorage.setItem(storageKey,data);
      last=data;
      $('saveState').textContent='Saved locally';
    } catch {
      blocked=true;
      $('saveState').textContent='Local save paused. Save a copy before closing. Another tab or a storage limit may be involved.';
      say($('saveState').textContent);
    }
  }
  function snapshot(){return {doc,active,selected};}
  function commit(change,focusId,editing=false,group=false) {
    const next=structuredClone(doc);
    const before=snapshot();
    try {
      change(next);
      doc=validate(next);
    } catch (e) {
      active=before.active;
      selected=before.selected;
      say(e.message);
      draw();
      return false;
    }
    if(!group) historyBack.push(before);
    if (historyBack.length>25) historyBack.shift();
    historyAhead=[];
    say('');
    save();
    if(editing) {
      $('undo').disabled=false;
      $('redo').disabled=true;
    } else draw(focusId);
    return true;
  }
  function restore(from,to){
    if (!from.length) return;
    to.push(snapshot());
    ({doc,active,selected}=from.pop());
    save();
    draw('sentence-'+active);
  }
  $('undo').onclick=()=>restore(historyBack,historyAhead);
  $('redo').onclick=()=>restore(historyAhead,historyBack);
  function bindField(field,apply){
    let group=false;
    field.onblur=()=>{group=false;};
    field.oninput=()=>{group=commit(d=>apply(d,field.value),null,true,group);};
  }
  bindField($('title'),(d,value)=>{d.title=value;});
  function replace(next) {
    if (!confirm('Replace the current draft? You can undo this immediately.')) return;
    commit(d=>{Object.assign(d,next);active=selected=0;},'title');
  }
  $('new').onclick=()=>replace(blank());
  $('open').onclick=()=>$('file').click();
  $('file').onchange=async()=>{
    const file=$('file').files[0];
    $('file').value='';
    if(!file) return;
    try {
      if(file.size>500000) throw Error('This file exceeds 500 KB.');
      const data=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
      replace(validate(JSON.parse(data)));
    } catch { say('Unable to open this file. Choose an Open WW JSON copy under 500 KB. Your current draft is unchanged.'); }
  };
  function plain(s){return s.words.map(w=>w.form).join(' ');}
  function download(text,ext){
    const url=URL.createObjectURL(new Blob([text],{type:ext==='json'?'application/json':'text/plain;charset=utf-8'}));
    const a=make('a');
    a.href=url;
    a.download='Open-WW-'+Date.now()+'.'+ext;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    say('Download requested. Check your Downloads folder. '+(ext==='txt'?'Plain text contains only words and sentence breaks.':'Keep the JSON file to reopen this document.'));
  }
  $('backup').onclick=()=>download(JSON.stringify(doc),'json');
  $('txt').onclick=()=>download(doc.sentences.map(plain).join('\n'),'txt');
  const currentSet=()=>sets[$('language').value];
  function insert(form,lang='la',note='') {
    return commit(d=>{
      const list=d.sentences[active].words;
      list.push({form,lang,note});
      selected=list.length-1;
    });
  }
  function addWord(word,lang) {
    if(insert(word,lang)) {
      location.hash='compose';
      say(blocked?$('saveState').textContent:'Added to sentence '+(active+1)+'.');
    }
  }
  function wordButton(form,lang,fn) {
    const b=button(form,fn);
    b.lang=lang;
    b.dir='auto';
    return b;
  }
  function showWord(word,lang=target) {
    if(target!==lang) setTarget(lang);
    $('browse').open=$('reading').open=false;
    $('mode').value='standard';
    $('query').value=word;
    samples();
    search();
    location.hash='lookup';
    $('query').focus();
  }
  function samples() {
    const pack=packs[target], english=$('mode').value==='english';
    const lang=english?'en':target;
    $('keys').hidden=english||!pack;
    $('query').lang=lang;
    $('query').maxLength=pack?256:100;
    $('query').dir=lang==='hbo'?'rtl':'ltr';
    $('query-label').textContent=english?'Enter an English meaning':pack?'Enter a '+(target==='grc'?'Greek':'Hebrew')+' headword or teaching form':'Enter a Latin word or inflected form';
    const words=english?(pack?.meanings||['girl','book','love']):(pack?.examples||['puellae','puellā','amat','sum']);
    $('samples').replaceChildren('Try ',...words.map(word=>wordButton(word,lang,()=>{
      $('query').value=word;
      search();
    })));
  }
  function preview(entry) {
    if(!entry.file) return entry.gloss;
    const text=entry.lang==='grc' && entry.excerpt?entry.excerpt:entry.gloss;
    return text.length>155?text.slice(0,155)+'…':text;
  }
  function article(entry) {
    const body=make('p',entry.gloss,'article-text');
    body.tabIndex=0;
    const group=make('div');
    group.append(body,source(entry));
    return group;
  }
  function entryCard(entry) {
    const lang=entry.lang||'la';
    const card=make('article',undefined,'paper entry');
    const left=make('div'), right=make('div'), h=make('h2');
    h.append(script(entry.lemma,lang));
    left.append(h,make('span',entry.type,'tag '+entry.type),make('p',entry.note||'English match','muted'),source(entry));
    if(entry.section) left.append(make('br'),grammar(entry.section));
    right.append(make('p',preview(entry)));
    if(entry.file) {
      const detail=make('details');
      detail.append(make('summary','Read full entry'),article(entry));
      right.append(detail,button('Add headword to draft',()=>addWord(entry.lemma,lang)));
    }
    if(entry.matches) {
      const list=make('ul');
      for(const m of entry.matches) {
        const li=make('li');
        li.append(script(m.word,lang),' · '+m.label);
        if(m.line) li.append(' ',link('Rule '+m.line,root+'INFLECTS.LAT#L'+m.line));
        list.append(li);
      }
      const spelling=$('query').value.trim();
      const add=button('',()=>addWord(spelling,lang),'primary');
      add.append('Add “',script(spelling,lang),'” to draft');
      right.append(list,add);
    }
    if(!entry.matches && entry.forms.length) {
      right.append(button('Look up '+entry.lemma,()=>showWord(entry.lemma,lang)));
    }
    if(entry.forms.length) {
      const detail=make('details'), grid=make('div',undefined,'forms');
      detail.append(make('summary',entry.type==='Verb'?'Explore conjugation':entry.type==='Noun'?'Explore declension':'Explore forms'),
        make('p','Select a form to add it to your draft.','muted'));
      for(const f of entry.forms) {
        const b=button('',()=>addWord(f.word,lang));
        b.append(script(f.word,lang),make('small',f.label));
        grid.append(b);
      }
      detail.append(grid);
      right.append(detail);
    }
    card.append(left,right);
    return card;
  }
  function englishOptions(list,value) {
    list.replaceChildren(...Support.suggest(value).map(word=>new Option(word,word)));
  }
  function candidatesFor(lang,value,sense,root,compose) {
    root.replaceChildren();
    const results=Support.candidates(lang,value,sense,compose?6:8);
    if(!results.length) {
      root.append(make('p',sense?'No editorial concept link in this edition. This does not mean the language lacked the concept. Try literal dictionary search.':'No literal gloss match. Try another word or choose an English sense.'));
      return;
    }
    const grid=make('div',undefined,'ranked');
    for(const {entry,via,level,direct} of results) {
      const b=button('',()=>{
        if(compose) {
          $('word').value=entry.lemma;
          if(!$('note').value.trim()) $('note').value=short('Candidate · '+via+' · '+(entry.file?entry.id+' '+entry.file:entry.id?'WORDS line '+entry.id:'editorial grammar example')+(sense?' · WordNet '+sense.id:''),300);
          $('word').focus();
          $('word').oninput();
        } else showWord(entry.lemma,lang);
      });
      const title=make('strong');
      title.append(script(entry.lemma,lang));
      b.append(title,make('small',level+' · '+via),make('span',short(preview(entry),86)));
      const group=make('div',undefined,'ranked-item');
      group.append(b,source(entry));
      if(entry.section) group.append(make('br'),grammar(entry.section));
      grid.append(group);
    }
    root.append(make('p',compose?'Choose a form, then review it before adding.':'Select a headword to check its source and other meanings.','muted'),grid);
  }
  function explainEnglish(value) {
    const english=$('mode').value==='english';
    $('sense-panel').hidden=!english||!value;
    englishOptions($('query-suggestions'),english?value:'');
    if(!english||!value) {$('results').hidden=$('count').hidden=false;return;}
    const list=Support.meanings(value);
    $('sense-label').hidden=!list.length;
    $('sense').replaceChildren(new Option('Search only what I typed',''),
      ...list.map((item,i)=>new Option((i+1)+' · '+item.part+' · '+short(item.gloss,65),String(i))));
    function showSense() {
      const sense=list[$('sense').value];
      const info=$('sense-definition');
      info.replaceChildren();
      if(sense) info.append(make('p',sense.gloss),make('p','In this sense · '+sense.terms.join(', '),'muted'));
      else info.append(make('p',list.length?'Choose from '+list.length+' English senses to see available editorial concept links.':'No entry in this English edition. Searching dictionary text directly.','muted'));
      candidatesFor(target,value,sense,$('related'),false);
      $('results').hidden=!!sense;
      $('count').hidden=!!sense;
    }
    $('sense').onchange=showSense;
    showSense();
  }
  function short(text,n=44) {
    return text.length>n?text.slice(0,n-1)+'…':text;
  }
  function gloss(w,hits) {
    if(w.note) return 'Note · '+short(w.note);
    const ex=Support.example(w.lang,w.form);
    const distinct=new Set(hits.filter(h=>!h.file).map(h=>h.lemma+' · '+h.gloss));
    if(distinct.size>1 || (!distinct.size && hits.length>1)) return 'Multiple possible meanings';
    const first=hits[0];
    if(ex) return 'Example · '+ex.meaning;
    if(!first) return 'Add a meaning';
    if(first.file && first.lang==='grc' && !first.excerpt) return 'See Greek entry';
    return 'Possible · '+short(preview(first).split(/[;·]/)[0].trim()||preview(first));
  }
  function aid(w) {
    const text=Support.reading(w.lang,w.form);
    if(!text) return null;
    const node=make('span',text,'reading-aid');
    node.dir='ltr';
    node.title=w.lang==='hbo'?'Consonant guide':'Approximate letter guide';
    return node;
  }
  function usage(w,hits) {
    const box=make('section',undefined,'usage');
    const example=Support.example(w.lang,w.form);
    if(example) {
      box.append(make('h3','Example of usage (not your sentence)'),script(example.text,w.lang),make('p',example.translation,'translation'),
        make('p',example.help),example.url?link(example.credit,example.url):make('small','Open WW teaching example'));
      return box;
    }
    const hit=hits[0];
    if(hit?.matches?.length) {
      box.append(make('h3','Compare forms'),script(w.form,w.lang), ' · '+hit.matches.map(m=>m.label).join(' / '),
        make('p','Look for the dictionary form below. Compare the ending with other forms before choosing a meaning.'));
      return box;
    }
    if(hit?.file) {
      box.append(make('h3','Check usage'),make('p','Read the entry below. Look for the surrounding words or a cited passage before deciding which meaning fits.'));
      const details=make('details');
      details.append(make('summary','Read source entry'),article(hit));
      box.append(details);
      return box;
    }
    return null;
  }
  function search() {
    const value=$('query').value.trim();
    explainEnglish(value);
    const hits=lookup(target,value,$('mode').value,21);
    const heading=!value?'Choose an example to begin':!hits.length?'No match. Try a headword or change search mode.':
      (hits.length>20?'First 20 matches':hits.length+(hits.length===1?' match':' matches'))+' for ';
    $('count').replaceChildren(heading);
    if(hits.length) $('count').append(script(value,$('query').lang));
    $('results').replaceChildren(...hits.slice(0,20).map(entryCard));
    if(packs[target] && value && !hits.length && $('mode').value==='standard') {
      $('results').append(...Languages.suggest(target,value).map(form=>wordButton(form,target,()=>showWord(form))));
    }
  }
  $('search').onsubmit=e=>{e.preventDefault();search();};
  $('query').oninput=search;
  $('mode').onchange=()=>{samples();search();$('query').select();};

  const pageSize=15;
  let page=0;
  function browse(offset=0) {
    const lang=target, rows=wwRefs[lang];
    const prefix=fold($('prefix').value);
    const [start,end]=Languages.range(rows,prefix);
    const count=end-start;
    page=Math.max(0,Math.min(offset,Math.floor((count-1)/pageSize)*pageSize));
    const last=Math.min(count,page+pageSize);
    $('prev-page').disabled=page===0;
    $('next-page').disabled=last===count;
    $('page-position').textContent=count?(page+1)+'–'+last+' of '+count.toLocaleString('en'):'No headwords for this prefix';
    for(const el of $('alphabet').children) el.setAttribute('aria-pressed',String(el.dataset.letter===prefix));
    $('page-entries').replaceChildren(...rows.slice(start+page,start+last).map(row=>{
      const entry=Languages.reference(lang,row);
      const detail=make('details'), summary=make('summary');
      summary.append(script(entry.lemma,lang),make('span',preview(entry)));
      detail.append(summary);
      detail.ontoggle=()=>{
        if(!detail.open || detail.children.length>1) return;
        detail.append(article(entry),button('Look up',()=>showWord(entry.lemma,lang)),
          button('Add headword to draft',()=>addWord(entry.lemma,lang)));
      };
      return detail;
    }));
  }
  $('prev-page').onclick=()=>browse(page-pageSize);
  $('next-page').onclick=()=>browse(page+pageSize);
  $('prefix').oninput=()=>browse();
  $('all').onclick=()=>{$('prefix').value='';browse();};
  $('backspace').onclick=()=>{
    const input=$('query');
    input.value=input.value.replace(/.\p{M}*$/u,'');
    search();
  };
  $('clear-query').onclick=()=>{$('query').value='';search();$('query').focus();};
  function referencePanel(lang,pack) {
    const count=wwRefs[lang].length.toLocaleString('en');
    $('browse-title').textContent='Alphabet and lexicon · '+count+' '+pack.source+' records';
    $('letter-guide').textContent=pack.letters+' Choose a letter to browse or type a prefix.';
    $('pack-help').replaceChildren(pack.help+' '+pack.scope+' ',link(...pack.grammar));
    $('prefix').lang=lang;
    $('prefix').dir=$('alphabet').dir=$('keyboard').dir=$('passage').dir=pack.direction;
    $('prefix').value='';
    $('alphabet').replaceChildren();
    $('keyboard').replaceChildren();
    $('keys').open=false;
    const names=pack.names.split(' ');
    [...pack.alphabet].forEach((letter,i)=>{
      const variant=pack.variants[letter]||'';
      const forms=(lang==='grc'?letter.toUpperCase()+' ':'')+letter+(variant?' '+variant:'');
      const pick=button('',()=>{$('prefix').value=letter;browse();});
      pick.dataset.letter=letter;
      pick.append(script(forms,lang),make('small',names[i]));
      $('alphabet').append(pick);
      for(const char of letter+variant) {
        const key=wordButton(char,lang,()=>{
          const input=$('query');
          if(input.value.length>=input.maxLength) return;
          input.value+=char;
          search();
        });
        key.setAttribute('aria-label',char+' · '+names[i]+(char===variant?' final':''));
        key.lang='en';
        $('keyboard').append(key);
      }
    });
    browse();
    const [text,translation,citation,url]=pack.lesson;
    const words=text.split(' ');
    $('passage').replaceChildren(...words.map(form=>wordButton(form,lang,()=>showWord(form,lang))));
    $('translation').textContent=translation;
    $('citation').replaceChildren(link(citation,url));
    $('use-passage').onclick=()=>{
      if(commit(d=>{
        active=d.sentences.length;
        selected=0;
        d.sentences.push({words:words.map(form=>({form,lang,note:''})),note:citation});
      })) location.hash='compose';
    };
  }
  function setTarget(lang,saveChoice=true) {
    if(target!==lang) sessions.set(target,[$('mode').value,$('query').value]);
    target=lang;
    const pack=packs[lang];
    $('target-language').value=$('language').value=$('deck').value=lang;
    $('target-hint').textContent='Sets dictionary, new words and practice. Your draft stays intact.';
    $('dictionary-title').textContent=Words.profiles[lang]+' dictionary';
    $('mode').options[0].textContent=pack?.mode||'Latin · allow missing macrons';
    $('mode').options[1].textContent='Exact spelling';
    const [mode,query]=sessions.get(lang)||['standard',pack?.examples[0]||'puellae'];
    $('mode').value=mode;
    $('query').value=query;
    $('latin-help').hidden=!!pack;
    $('reference-panel').hidden=!pack;
    $('temple').toggleAttribute('hidden',lang==='hbo');
    $('scroll').toggleAttribute('hidden',lang!=='hbo');
    if(pack) referencePanel(lang,pack);
    samples();search();palette();study.reset();
    if(saveChoice) {
      try {localStorage.setItem(targetKey,lang);}
      catch {say('This language choice will last for this session.');}
    }
  }
  $('target-language').onchange=()=>setTarget($('target-language').value);
  function choose(i,j) {
    selected=j;
    active=i;
    draw('word-'+i+'-'+j);
  }
  function move(i,j,k) {
    if(k===j || k<0 || k>=doc.sentences[i].words.length) return;
    commit(d=>{
      const list=d.sentences[i].words;
      list.splice(k,0,list.splice(j,1)[0]);
      active=i; selected=k;
    },'word-'+i+'-'+k);
    say('Word moved to position '+(k+1)+'. '+$('saveState').textContent);
  }
  function renderSentence(s,i) {
    const panel=make('section',undefined,'paper'+(i===active?' active':''));
    const head=make('div',undefined,'row');
    const pick=button('Sentence '+(i+1),()=>{active=i;selected=0;draw('sentence-'+i);});
    pick.id='sentence-'+i;
    pick.setAttribute('aria-pressed',String(active===i));
    head.append(pick);
    if(doc.sentences.length>1) head.append(button('Remove sentence '+(i+1),()=>{
      commit(d=>{d.sentences.splice(i,1);
        if(i<active) active--;
        else if(i===active){active=Math.min(i,d.sentences.length-1);selected=0;}},'another');
    }));
    const tokens=make('div',undefined,'tokens row');
    const rtl=s.words[0]?.lang==='hbo';
    tokens.dir=rtl?'rtl':'ltr';
    if(!s.words.length) tokens.append('Start with an example below or type a word.');
    s.words.forEach((w,j)=>{
      const token=button('',()=>choose(i,j));
      const form=make('bdi',w.form);
      form.lang=w.lang;
      const hits=analyze(w),hit=hits[0];
      const label=hit?(new Set(hits.filter(h=>!h.file).map(h=>h.type)).size>1?'Multiple readings':hit.type+(hit.file?' · headword':' · possible')):w.lang==='la'||packs[w.lang]?'Unanalyzed':sets[w.lang][0];
      const hint=make('span',gloss(w,hits),'gloss');
      hint.dir='auto';
      token.append(form);
      const reading=aid(w);
      if($('show-reading').checked && reading) token.append(reading);
      if($('show-gloss').checked) token.append(hint);
      token.append(make('small',label,'tag '+(hit?.type||'')));
      token.id='word-'+i+'-'+j;
      token.draggable=true;
      token.setAttribute('aria-pressed',String(active===i&&selected===j));
      token.ondragstart=e=>{drag={i,j};e.dataTransfer.setData('text/plain',w.form);};
      token.ondragend=()=>{drag=null;};
      token.ondragover=e=>{if(drag?.i===i)e.preventDefault();};
      token.ondrop=e=>{
        e.preventDefault();
        if(drag?.i===i) move(i,drag.j,j);
        drag=null;
      };
      tokens.append(token);
    });
    panel.append(head,tokens);
    if(active===i && s.words.length) {
      const controls=make('div',undefined,'row');
      const earlier=button(rtl?'Earlier →':'← Earlier',()=>move(i,selected,selected-1));
      const later=button(rtl?'← Later':'Later →',()=>move(i,selected,selected+1));
      earlier.disabled=selected===0;
      later.disabled=selected===s.words.length-1;
      const edit=button('Edit word',()=>{
        const word=doc.sentences[i].words[selected];
        $('edit-form').maxLength=packs[word.lang]?256:100;
        $('edit-form').lang=word.lang;
        $('edit-form').value=word.form;
        $('edit-note').value=word.note;
        $('word-editor').showModal();
      });
      controls.append(button('Word help',()=>$('inspector').focus(),'jump-help'),earlier,later,edit,button('Remove word',()=>commit(d=>{
        const list=d.sentences[i].words;
        list.splice(selected,1);
        selected=Math.max(0,Math.min(selected,list.length-1));
      },'sentence-'+i)));
      panel.append(controls);
    }
    const label=make('label','Note for sentence '+(i+1)), field=make('input',undefined,'sentence-note');
    field.value=s.note; field.maxLength=500;field.dir='auto';
    bindField(field,(d,value)=>{d.sentences[i].note=value;});
    label.append(field);
    panel.append(label);
    return panel;
  }
  let drag=null;
  const cache=new Map();
  function analyze({form,lang}) {
    const key=lang+':'+form;
    if(cache.size>1000) cache.clear();
    if(!cache.has(key)) {
      // A cross-period dictionary can help Koine readers. Never apply Attic tables to Koine.
      let hits;
      if(lang===Support.koine) hits=lookup('grc',form,'exact',20).filter(h=>h.file && normalize(h.lemma)===normalize(form));
      else if(packs[lang]) {
        const marked=lookup(lang,form,'exact',5);
        hits=/\p{M}/u.test(form.normalize('NFD'))&&marked.length?marked:lookup(lang,form,'standard',5);
      } else hits=lookup(lang,form,'standard',5);
      cache.set(key,hits);
    }
    return cache.get(key);
  }
  function draw(focus) {
    drag=null;
    $('title').value=doc.title;
    $('draft').replaceChildren(...doc.sentences.map(renderSentence));
    $('target').textContent='Add to sentence '+(active+1);
    $('undo').disabled=!historyBack.length;
    $('redo').disabled=!historyAhead.length;
    $('paragraph').replaceChildren(...doc.sentences.filter(s=>s.words.length).map(s=>{
      const p=make('p',undefined,'reading');
      p.dir=s.words[0].lang==='hbo'?'rtl':'ltr';
      s.words.forEach(w=>{const b=make('bdi',w.form);b.lang=w.lang;p.append(b,' ');});
      const group=make('div');group.append(p);
      if($('show-gloss').checked && s.words.every(w=>w.lang===s.words[0].lang)) {
        const ex=(Support.examples[s.words[0].lang]||[]).find(row=>normalize(row[0])===normalize(plain(s)));
        if(ex) {
          group.append(make('p','Example translation · '+ex[1],'muted'));
          group.append(ex[5]?link(ex[4],ex[5]):make('small','Open WW editorial example · not independently reviewed'));
        }
      }
      return group;
    }));
    const w=doc.sentences[active].words[selected], details=$('details');
    details.replaceChildren();
    if(w){
      const b=make('bdi',w.form);
      b.lang=w.lang;
      const title=make('h2');
      title.append(b);
      details.append(title);
      const reading=aid(w);
      if(reading && $('show-reading').checked) {
        details.append(reading,make('small',w.lang==='hbo'?' · consonants only':' · letter guide'));
      }
      details.append(make('p',sets[w.lang][0],'muted'));
      const hits=analyze(w);
      const answer=make('div');
      answer.hidden=!$('show-gloss').checked;
      if(answer.hidden) {
        const reveal=button('Reveal meaning',()=>{
          answer.hidden=false;
          reveal.hidden=true;
          answer.tabIndex=-1;
          answer.focus();
        },'primary');
        details.append(make('p','Can you recall a meaning?'),reveal);
      }
      details.append(answer);
      if(w.note) answer.append(make('p','Your note · '+w.note));
      const example=Support.example(w.lang,w.form);
      if(example || hits.length) answer.append(make('p',gloss({...w,note:''},hits),'meaning'));
      const context=usage(w,hits);
      if(context) answer.append(context);
      if(!hits.length && !example && !w.note) answer.append(make('p','No matching entry. Try a headword or choose Edit word to add a note.'));
      if(hits.length) {
        answer.append(make('h3','Possible readings'));
        if(w.lang===Support.koine) answer.append(make('p','LSJ covers several periods. Check the passage for Koine usage.','muted'));
        for(const h of hits) {
          const heading=make('h4');
          heading.append(script(h.lemma,w.lang),' · '+h.type);
          answer.append(heading);
          if(h.matches) answer.append(make('p',h.matches.map(m=>m.label).join(' / ')));
          answer.append(make('p',preview(h)),source(h));
        }
        if(w.lang!==Support.koine) answer.append(make('p'),button('See dictionary',()=>showWord(w.form,w.lang)));
      }
      const back=button('Back to word',()=>$('word-'+active+'-'+selected)?.focus(),'jump-help');
      details.append(back);
    } else details.append('Select a word for details.');
    if(focus) $(focus)?.focus();
  }
  $('show-reading').onchange=$('show-gloss').onchange=()=>{draw();renderPalette();};
  $('apply-edit').onsubmit=e=>{
    e.preventDefault();
    if(!$('edit-form').value.trim()) { $('edit-form').focus(); return; }
    $('word-editor').close();
    commit(d=>{
      const word=d.sentences[active].words[selected];
      word.form=$('edit-form').value;
      word.note=$('edit-note').value;
    },'word-'+active+'-'+selected);
  };
  $('cancel-edit').onclick=()=>$('word-editor').close();
  $('another').onclick=()=>commit(d=>{
    active=d.sentences.length;
    selected=0;
    d.sentences.push({words:[],note:''});
  },'word');
  $('add').onsubmit=e=>{
    e.preventDefault();
    if(insert($('word').value,$('language').value,$('note').value)){
      $('word').value=$('note').value='';
      palette();
      $('word').focus();
    }
  };
  function palette(){
    const [label,entries]=currentSet();
    const lang=$('language').value;
    $('word').lang=lang;
    $('find-english').hidden=!Support.capability(lang).dictionary;
    $('english-word').value='';
    $('choices').replaceChildren();
    $('compose-sense-label').hidden=true;
    $('word').maxLength=packs[lang]?256:100;
    renderPalette();
    $('suggest').replaceChildren(...entries.map(([form])=>new Option(form,form)));
  }
  function renderPalette(){
    const [label,entries]=currentSet(),lang=$('language').value;
    $('palette-label').textContent=entries.length?label+' · add an example':label+'. Type or paste a word in your preferred script.';
    $('palette').replaceChildren(...entries.map(([form,note])=>{
      const b=button('',()=>insert(form,lang,note));
      b.append(script(form,lang));
      if($('show-gloss').checked) b.append(make('small',short(note,26)));
      const reading=Support.reading(lang,form);
      if(reading && $('show-reading').checked) b.title=reading;
      return b;
    }));
  }
  $('language').onchange=palette;
  $('english-word').oninput=()=>{
    const value=$('english-word').value.trim();
    englishOptions($('word-completions'),value);
    $('choices').replaceChildren();
    const senses=Support.meanings(value);
    $('compose-sense-label').hidden=!senses.length;
    $('compose-sense').replaceChildren(new Option('Literal gloss only',''),...senses.map((s,i)=>new Option(s.part+' · '+short(s.gloss,80),String(i))));
    const refresh=()=>{if(value.length>=2) candidatesFor($('language').value,value,senses[$('compose-sense').value],$('choices'),true);};
    $('compose-sense').onchange=refresh;refresh();
  };
  $('english-word').onkeydown=e=>{if(e.key==='Enter') e.preventDefault();};
  $('word').oninput=()=>{
    const lang=$('language').value;
    if(lang!=='la' && !packs[lang]) return;
    const value=$('word').value;
    const options=value.length<(lang==='la'?2:1)?currentSet()[1].map(e=>e[0]):lang==='la'?Words.suggest(value):Languages.suggest(lang,value);
    $('suggest').replaceChildren(...options.map(form=>new Option(form,form)));
  };
  const study=mountReviewWidget($('study-content'),()=>{
    const deck=$('deck').value;
    const examples=Object.entries(sets).flatMap(([lang,[,items]])=>items.map(([form,gloss])=>({form,gloss,lang,id:lang+':'+form})));
    return examples.filter(e=>deck==='draft'?doc.sentences.some(s=>s.words.some(w=>Support.samePractice(w,e))):e.lang===deck);
  },()=>$('deck').selectedOptions[0].textContent);
  $('deck').onchange=()=>study.reset();
  $('clear-review').onclick=()=>{
    if(!confirm('Clear all review timing for this profile?')) return;
    try {localStorage.removeItem(REVIEW_KEY);study.reset();say('Review history cleared.');}
    catch {say('Storage unavailable. Check your profile settings.');}
  };
  $('erase').onclick=()=>{
    if(!confirm('Delete your local draft, preferences and practice history? Save a copy first.')) return;
    try {
      for(const key of [storageKey,PREFERENCES_KEY,REVIEW_KEY,targetKey]) localStorage.removeItem(key);
      location.reload();
    } catch {say('Could not complete deletion. Check browser storage settings.');}
  };
  document.querySelector('.skip').onclick=e=>{e.preventDefault();$('main').focus();};
  function navigate(){
    const view=['lookup','compose','study','sources'].find(id=>location.hash==='#'+id)||'lookup';
    document.querySelectorAll('main>section').forEach(el=>{el.hidden=el.id!==view;});
    document.querySelectorAll('nav a').forEach(a=>{
      if(a.hash==='#'+view) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    if(view==='study') study.refresh();
    if(!$('tour').hidden && tour[step][0]!==view) stopTour();
    ($('tour').hidden?$('main'):$('tour-title')).focus();
    window.scrollTo(0,0);
  }
  $('coverage').textContent=wwData.rows.length.toLocaleString('en')+' dictionary rows · '+wwData.rules.length+' selected inflection rules · four teaching tables. This preview does not reproduce the complete WORDS analyzer.';
  $('revision').append(link('View data revision '+wwData.rev.slice(0,8),root+'README.md'));
  $('notice').textContent=wwData.notice;
  $('license').textContent=wwData.license;
  const preferences=mountPreferences(document);
  $('reading-preset').onclick=()=>preferences.change({largeText:true,density:'comfortable'});
  $('quiet-preset').onclick=()=>preferences.change({focus:true,reducedMotion:true});
  const tour=[
    ['lookup','Compare readings','Choose a target language and try one of its words. In Greek or Hebrew, open Alphabet and lexicon to browse by letter. Check the source for each reading.'],
    ['compose','Build a sentence','Select a word and use Earlier or Later to change its position. Undo reverses an edit. Save a copy creates a file you can reopen.'],
    ['study','Recall a meaning','Choose Start practice. Try one meaning or reveal the answer. You decide when to review.'],
    ['sources','Know the limits','Check language coverage and sources here. Open Preferences at any time to enlarge text or reduce distractions.']
  ];
  let step=0;
  function stopTour(){
    $('tour').hidden=true;
    $('start-tour').setAttribute('aria-expanded','false');
    $('start-tour').focus();
  }
  function tourStep(index){
    if(index===tour.length){stopTour();return;}
    step=index;
    const [view,heading,copy]=tour[index];
    $('tour-title').textContent=(index+1)+' of '+tour.length+' · '+heading;
    $('tour-copy').textContent=copy;
    $('previous').disabled=index===0;
    $('advance').textContent=index===tour.length-1?'Finish':'Next';
    $('tour').hidden=false;
    $('start-tour').setAttribute('aria-expanded','true');
    if(location.hash==='#'+view) $('tour-title').focus();
    else location.hash=view;
  }
  $('start-tour').onclick=()=>tourStep(0);
  $('advance').onclick=()=>tourStep(step+1);
  $('previous').onclick=()=>tourStep(step-1);
  $('stop-tour').onclick=stopTour;
  $('wordnet-license').textContent=wwEnglish.notice;
  $('reference-notice').textContent=wwRefs.notice;
  let saved;
  try { saved=localStorage.getItem(targetKey); } catch {}
  setTarget(Object.hasOwn(packs,saved)?saved:'la',false);
  draw();navigate();
  $('boot').hidden=true;
  window.addEventListener('hashchange',navigate);
  if(document.documentElement.dataset.portable || location.protocol==='file:') $('offline').textContent='Offline file';
  else if(location.protocol==='tauri:' || location.hostname.endsWith('tauri.localhost')) {
    $('offline').textContent='Installed locally';
  } else if('serviceWorker' in navigator &&
    (location.protocol==='https:' || (location.protocol==='http:' && ['localhost','127.0.0.1'].includes(location.hostname)))) {
    document.querySelector('footer').append(link('Download for offline use','./download.html'));
    navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
      $('offline').textContent='Offline copy ready';
    }).catch(()=>{$('offline').textContent='Offline copy unavailable. Keep the portable file.';});
  }
}
