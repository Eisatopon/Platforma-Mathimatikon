const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const B='/home/user/Platforma-Mathimatikon/frontend/build';
const T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.json':'application/json'};
const srv=http.createServer((q,r)=>{let f=path.join(B,decodeURIComponent(q.url.split('?')[0]).replace(/^\/platforma/,''));if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=path.join(B,'index.html');r.setHeader('Content-Type',T[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:640,height:900}});await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());
await p.goto(`http://localhost:${srv.address().port}/platforma/lesson/g7-b1-1`);await p.getByRole('button',{name:/^Επόμενο/}).last().click();
const s=p.locator('section',{hasText:'Εργαστήριο σημείων και ευθειών'}).last(),c=async(...n)=>{for(const x of n)await s.getByRole('button',{name:x,exact:true}).click()};let i=0;const shot=async()=>s.locator('svg[role=img]').screenshot({path:`b${i++}.png`});
for(const t of [['Ημιευθεία','K','B'],['Ευθύγραμμο τμήμα','A','M'],['Ευθεία','E','M'],['Ημιευθεία','B','A'],['Ευθύγραμμο τμήμα','K','E'],['Ευθεία','A','K']]){await c(...t,'Έλεγξε');await shot();await c('Άλλο σχήμα');}
await c('Ίδιο ημιεπίπεδο;');for(const t of [['B','M'],['K','N'],['K']]){await c(...t,'Έλεγξε');await shot();await c('Άλλο ερώτημα');}
await b.close();srv.close();})();
