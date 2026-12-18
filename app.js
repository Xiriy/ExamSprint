const $ = id=>document.getElementById(id);
const sample = "MCQ [Terminology] Which word describes the study of tissues?\n- Anatomy\n* Histology\n- Physiology\n- Cytology\n> Histology focuses on tissues. Cytology focuses on cells.\n\nSAQ [Terminology] How do anatomy and physiology differ?\n= Anatomy describes structure. Physiology describes function.\n> Check that you mentioned both structure and function.\n\nMCQ [Study skills] Which activity is a form of active recall?\n* Answering a question with your notes closed\n- Highlighting a paragraph\n- Reading an answer twice\n> Recall involves retrieving information from memory.\n\nSAQ [Study skills] اذكر مثالاً على الاسترجاع النشط.\n= إغلاق الملاحظات ومحاولة الإجابة عن سؤال من الذاكرة.\n> أي مثال يتضمن استرجاع المعلومة من الذاكرة مقبول.\n";
let bank,answers,marks,index,deadline,timer,active=false;
function node(tag,text,css='') {
  const element=document.createElement(tag);
  element.textContent=text;
  element.className=css;
  element.dir='auto';
  return element;
}
function page(id){
  for(const p of ['setup','exam','review']) $(p).hidden=p!==id;
  window.scrollTo(0,0);
}
function preview(){
  try {
    const items=parseBank($('bank').value);
    const mcq=items.filter(q=>q.type==='MCQ').length;
    $('counts').textContent=items.length+' questions · '+new Set(items.map(q=>q.topic)).size+' topics\n'+mcq+' MCQ / '+(items.length-mcq)+' SAQ';
    $('counts').className='';
    $('start').disabled=false;
  } catch(error) {
    $('counts').textContent=error.message;
    $('counts').className='error';
    $('start').disabled=true;
  }
}
function replaceBank(value){
  if($('bank').value && $('bank').value!==sample && !confirm('Replace your question bank?'))return;
  $('bank').value=value;
  preview();
}
$('bank').oninput=preview;
$('clear').onclick=()=>replaceBank('');
$('load').onclick=()=>replaceBank(sample);
$('file').onchange=async event=>{
  const file=event.target.files[0];
  event.target.value='';
  if(!file)return;
  if(file.size>500000)return alert('Choose a text file under 500 KB.');
  try{replaceBank(await file.text());}catch{alert('Unable to read the file. Paste your questions instead.');}
};
function tick(){
  if(!active||!deadline)return;
  const seconds=Math.ceil((deadline-Date.now())/1000);
  if(seconds<=0)return finish(true);
  $('clock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function start(items){
  bank=items.slice();
  if($('shuffle').checked){
    for(let i=bank.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [bank[i],bank[j]]=[bank[j],bank[i]];
    }
  }
  answers=Array(bank.length).fill(null);
  marks=[];
  active=true;
  deadline=Number($('time').value)?Date.now()+Number($('time').value)*60000:0;
  $('clock').textContent='Untimed';
  page('exam');
  render(0);
  tick();
  timer=setInterval(tick,500);
}
$('start').onclick=()=>start(parseBank($('bank').value));
const answered=a=>a!==null && String(a).trim()!=='';
function refresh(){
  const count=answers.filter(answered).length;
  $('answered').textContent=count+' of '+bank.length+' answered';
  $('bar').max=bank.length;
  $('bar').value=count;
  [...$('jump').children].forEach((el,i)=>el.classList.toggle('done',answered(answers[i])));
}
function render(i){
  index=i;
  const q=bank[i];
  $('progress').textContent='QUESTION '+(i+1)+' / '+bank.length;
  $('tag').textContent=q.type+' · '+q.topic;
  $('prompt').textContent=q.prompt;
  $('choices').replaceChildren();
  const record=value=>{
    if(deadline && Date.now()>=deadline)return finish(true);
    answers[i]=value;
    refresh();
  };
  if(q.type==='MCQ'){
    q.choices.forEach((choice,j)=>{
      const option=node('label',choice,'option');
      const input=document.createElement('input');
      input.type='radio';input.name='choice';input.checked=answers[i]===j;
      input.onchange=()=>record(j);
      option.prepend(input);
      $('choices').append(option);
    });
  } else {
    const box=node('textarea','');
    box.placeholder='Write your answer…';
    box.setAttribute('aria-label','Written answer');
    box.value=answers[i]??'';
    box.oninput=()=>record(box.value);
    $('choices').append(box);
  }
  $('jump').replaceChildren();
  bank.forEach((_,j)=>{
    const b=node('button',j+1,j===i?'current':'');
    b.onclick=()=>render(j);
    $('jump').append(b);
  });
  $('prev').disabled=i===0;
  $('next').textContent=i===bank.length-1?'Submit exam':'Next →';
  refresh();
  window.scrollTo(0,0);
}
$('prev').onclick=()=>render(index-1);
$('next').onclick=()=>index===bank.length-1?submit():render(index+1);
$('exit').onclick=submit;
function submit(){
  const remaining=answers.filter(a=>!answered(a)).length;
  if(!remaining||confirm(remaining+' unanswered. Submit now?'))finish(Boolean(deadline&&Date.now()>=deadline));
}
function finish(expired){
  if(!active)return;
  active=false;clearInterval(timer);
  $('clock').textContent='Offline practice';
  $('resultLabel').textContent=expired?'TIME UP / REVIEW':'SESSION REVIEW';
  page('review');
  review();
}
function answerText(q,a){return !answered(a)?'Unanswered':q.type==='MCQ'?q.choices[a]:a;}
function review(){
  const results=grade(bank,answers,marks);
  const pending=results.filter(r=>r===null).length;
  const correct=results.filter(Boolean).length;
  $('score').textContent=pending?pending+' left to mark':correct+' / '+bank.length+' correct';
  $('instruction').textContent=pending?'Compare each written response with the model answer below.':'Score '+Math.round(correct/bank.length*100)+'% · '+(bank.length-correct)+' missed';
  $('retry').disabled=!!pending||correct===bank.length;
  $('save').disabled=!!pending;
  $('topics').replaceChildren();
  for(const row of breakdown(bank,results)){
    $('topics').append(node('div',row.topic+' · '+row.correct+'/'+row.total+(row.pending?' ('+row.pending+' pending)':'')));
  }
  $('cards').replaceChildren();
  bank.forEach((q,i)=>{
    const card=node('article','','box');
    const status=results[i];
    card.append(node('small',(i+1)+' · '+q.topic+' · '+(status===null?'MARK THIS':status?'CORRECT':'MISSED'),status===null?'':status?'pass':'fail'),
      node('h2',q.prompt),node('p','Your answer · '+answerText(q,answers[i])),
      node('p','Key · '+answerText(q,q.answer),'pass'));
    if(q.reason)card.append(node('p',q.reason));
    if(q.type==='SAQ'&&answered(answers[i])){
      const group=node('div','','marking');
      for(const value of [true,false]){
        const b=node('button',value?'Got it right':'Missed it','mark'+(status===value?' selected':''));
        b.setAttribute('aria-pressed',String(status===value));
        b.onclick=()=>{marks[i]=value;review();};
        group.append(b);
      }
      card.append(group);
    }
    $('cards').append(card);
  });
}
$('reset').onclick=()=>page('setup');
$('retry').onclick=()=>{
  const results=grade(bank,answers,marks);
  start(bank.filter((_,i)=>results[i]===false));
};
$('save').onclick=()=>{
  const text=[$('score').textContent,$('instruction').textContent,$('topics').innerText,$('cards').innerText].join('\n\n');
  const link=node('a','');
  link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  link.download='ExamSprint-results.txt';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
document.addEventListener('visibilitychange',tick);
replaceBank(sample);
