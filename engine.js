// ExamSprint's text format keeps the answer key inside each question block.
function parseBank(source) {
  const blocks = source.replace(/\r\n?/g,'\n').trim().split(/\n[ \t]*\n+/);
  if (!source.trim()) throw Error('Paste a question or load the example.');
  const seen = new Set();
  return blocks.map((block, i) => {
    const fail = message => { throw Error('Question ' + (i+1) + ' — ' + message); };
    const lines = block.split('\n').map(line=>line.trim()).filter(Boolean);
    const header = lines.shift().match(/^(MCQ|SAQ)\s*\[([^\]]+)\]\s*(.+)$/i);
    if (!header || !header[2].trim()) fail('start with MCQ [Topic] or SAQ [Topic] followed by the question.');
    const [,kind,label,prompt] = header;
    if (seen.has(prompt)) fail('this prompt is repeated.');
    seen.add(prompt);
    const item = {type:kind.toUpperCase(),topic:label.trim(),prompt,choices:[],answer:null,reason:''};
    for (const line of lines) {
      if (line.startsWith('>')) {
        if (item.reason || !line.slice(1).trim()) fail('use one explanation after >.');
        item.reason=line.slice(1).trim();
      } else if (item.type==='SAQ') {
        if (!line.startsWith('=') || item.answer!==null) fail('use one model answer starting with =.');
        item.answer=line.slice(1).trim();
      } else {
        if (!/^[*\-]\s*\S/.test(line)) fail('start each choice with - or *.');
        const choice=line.slice(1).trim();
        if(item.choices.includes(choice)) fail('duplicate choice.');
        if(line.startsWith('*')) {
          if(item.answer!==null) fail('mark only one choice with *.');
          item.answer=item.choices.length;
        }
        item.choices.push(choice);
      }
    }
    if (item.type==='MCQ' && (item.choices.length<2 || item.answer===null)) fail('include at least two choices and mark the correct one with *.');
    if (item.type==='SAQ' && !item.answer) fail('add a model answer starting with =.');
    return item;
  });
}
function grade(bank, answers, marks) {
  return bank.map((q,i)=>{
    if(q.type==='MCQ') return answers[i]===q.answer;
    if(!String(answers[i]??'').trim()) return false;
    return typeof marks[i]==='boolean' ? marks[i] : null;
  });
}
function breakdown(bank,results) {
  const topics=new Map();
  bank.forEach((q,i)=>{
    if(!topics.has(q.topic)) topics.set(q.topic,{topic:q.topic,total:0,correct:0,pending:0});
    const row=topics.get(q.topic);
    row.total++;
    if(results[i]===true) row.correct++;
    if(results[i]===null) row.pending++;
  });
  return [...topics.values()];
}
if(typeof module!=='undefined') module.exports={parseBank,grade,breakdown};
