const fs=require('fs');let s=fs.readFileSync(__dirname+'/boards.js','utf8');const a=s.indexOf("for(const t of [['Ημι"),b=s.indexOf("await b.close()");
s=s.slice(0,a).replace('g7-b1-1','g7-b2-2').replace('Εργαστήριο σημείων και ευθειών','Εργαστήριο αξόνων συμμετρίας')+`
const R=v=>s.locator('input[type=range]').first().fill(String(v)),P=async l=>{for(const k of l)await s.locator('[data-cell="'+k+'"]').click()};
for(const [w,r] of [[2,6],[2,3],[4,2],[4,2]]){for(const v of [w,r]){await R(v);await c('Έλεγξε');await shot();}await c('Άλλο σχήμα');}
await R(0);await shot();await R(11);await shot();await R(8);await shot();await R(5);await shot();
await c('Πόσους άξονες έχει;');for(const a of ['Έναν','Κανέναν','Τέσσερις','Δύο','Τρεις','Κανέναν']){await c(a);await c('Έλεγξε');await shot();await c('Επόμενο σχήμα');}
await c('Συμπλήρωσε το σχέδιο');for(const l of [['1,4','2,5','3,5','3,6','5,4'],['7,4','6,2','5,5','1,6'],['3,0','4,1','5,2','5,6'],['0,4','7,3','7,4','1,6','6,1','6,6','2,2','5,5','5,2']]){await P(l);await c('Έλεγξε');await shot();await c('Άλλο σχέδιο');}
`+s.slice(b);s=s.replace("s.locator('svg[role=img]')","s.locator('svg[aria-label]').first()").replaceAll('await lab.','await s.');eval(s);
