const fs=require('fs');let s=fs.readFileSync(__dirname+'/boards.js','utf8');const a=s.indexOf("for(const t of [['Ημι"),b=s.indexOf("await b.close()");
s=s.slice(0,a).replace('g7-b1-1','g7-b2-3').replace('Εργαστήριο σημείων και ευθειών','Εργαστήριο μεσοκαθέτου')+`
const R=(i,v)=>s.locator('input[type=range]').nth(i).fill(String(v)),N=k=>s.locator('[data-node="'+k+'"]').click();
await c('Δύο κύκλοι');for(const l of [[[3,5],[3,3],[4,4]],[[4,4],[5,5]],[[2,7],[4,6]]]){for(const [x,y] of l){await R(0,x);await R(1,y);await c('Έλεγξε');await shot();}await c('Άλλο ερώτημα');}
await c('Πόσα σημεία ισαπέχουν;');for(const [a,n] of [['Ένα',14],['Κανένα',20],['Δύο',14],['Άπειρα',20]]){await shot();await R(0,n);await c(a);await c('Έλεγξε');await shot();await c('Άλλο ερώτημα');}
await c('Τρία σημεία');for(const [bad,ok] of [['6,1','5,4'],['4,7','5,5'],['6,0',null]]){await N(bad);await c('Έλεγξε');await shot();if(ok)await N(ok);else await c('Δεν υπάρχει τέτοιο σημείο');await c('Έλεγξε');await shot();await c('Άλλα σημεία');}
`+s.slice(b);s=s.replace("s.locator('svg[role=img]')","s.locator('svg[aria-label]').first()").replaceAll('await lab.','await s.');eval(s);
