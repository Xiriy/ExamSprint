const test=require('node:test');
const assert=require('node:assert/strict');
const {parseBank,grade,breakdown}=require('./engine');
const bank=parseBank(require('node:fs').readFileSync(__dirname+'/example.txt','utf8'));
test('example includes both formats and Arabic',()=>{
  assert.equal(bank.length,4);
  assert.match(bank[3].prompt,/اذكر/);
});
test('Windows line endings',()=>assert.equal(parseBank('MCQ [A] Test\r\n* yes\r\n- no\r\n\r\nSAQ [B] Next\r\n= hello').length,2));
test('choice index zero scores correctly',()=>assert.deepEqual(grade(bank,[1,null,0,null],[]),[true,false,true,false]));
test('written work waits for self-marking',()=>assert.deepEqual(grade(bank,[0,'text',1,'   '],[]),[false,null,false,false]));
test('self-marked answers count',()=>assert.deepEqual(grade(bank,[1,'text',1,'نص'],[null,false,null,true]),[true,false,false,true]));
test('topic totals include pending work',()=>assert.deepEqual(breakdown(bank,[true,null,false,true]),[
  {topic:'Terminology',total:2,correct:1,pending:1},
  {topic:'Study skills',total:2,correct:1,pending:0}
]));
for (const [name,text] of Object.entries({
  empty:'',multipleKeys:'MCQ [T] Test\n* A\n* B',noKey:'MCQ [T] Test\n- A\n- B',
  noModel:'SAQ [T] Test',duplicateChoice:'MCQ [T] Test\n- A\n* A',
  repeat:'SAQ [T] Test\n= A\n\nSAQ [T] Test\n= B',missingTopic:'SAQ [] Test\n= A'
}))test('rejects '+name,()=>assert.throws(()=>parseBank(text)));
