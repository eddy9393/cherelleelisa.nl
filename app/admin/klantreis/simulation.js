const routes=['Losse sessie','Rittenkaart','The Feminine Way'];
const descriptions=['Eén sessie met voorbereiding en nazorg.','Drie sessies, met een teller en een geldigheidsduur van 30 dagen.','Vier modules, reflecties en een persoonlijk gesprek halverwege.'];
const chapters=['Landen','Vertragen','Ruimte maken','Integreren'];
const prompts=['Wat merk je vandaag op?','Waar wil je meer tijd voor nemen?','Wat mag je loslaten?','Wat neem je mee in je dagelijks leven?'];
const conditions='Voorbeeldvoorwaarden · tot 24 uur vooraf kosteloos wijzigen. Daarna kun je Cherelle een bericht sturen.';
const fields={intent:'Intentie',experience:'Eerdere ervaring',health:'Gezondheid, zwangerschap, medicatie en operaties',contact:'Noodcontact'};

export function createJourney(){
const start=new Date();
start.setHours(12,0,0,0);
function date(n){const d=new Date(start);d.setDate(d.getDate()+n);return d.toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}
let day,admin,page,clients,c,resetting;
function fresh(i){return {i,name:['Noor','Linde','Sofia'][i],stage:0,mail:[],bills:[],sessions:[],checks:[],notes:{},shared:{},chat:[],reviews:[],journal:{},interval:7,newsletter:false,waiting:false,alert:false}}
function reset(){day=0;admin=false;page='Start';clients=routes.map((_,i)=>fresh(i));c=clients[0];resetting=false}
const active=()=>c.sessions.find(s=>!s.done&&!s.cancel);
const finished=()=>c.sessions.filter(s=>s.done);
const left=()=>3-finished().length;
const latest=()=>c.checks.at(-1);
const when=s=>date(s.day)+' · '+s.time+' · Studio aan zee (demo)';
function mail(x,title,body,link='Start'){x.mail.unshift({day,title,body,link})}
function book(offset,time){
 const s={day:day+offset,time,id:c.sessions.length};
 c.sessions.push(s);c.waiting=false;
 mail(c,'Je afspraak is bevestigd',when(s),'Afspraken');
 if(offset<=7)prepare(c,s);
}
function prepare(x,s){mail(x,'Voorbereiding · is er iets veranderd?',when(s)+'. Controleer je gezondheid en medicatie in het portaal. Trek comfortabele kleding aan.','Inchecken')}
function bill(number){
 const b=c.bills[number];b.paid=true;
 mail(c,'Betaalbevestiging · proeffactuur '+(number+1),'€ '+b.amount+' betaald in de simulatie. Je voorbeeldfactuur staat klaar.','Facturen');
}
function advance(days){
 for(let j=0;j<days;j++){
  day++;
  for(const x of clients){
   if(x.stage<2)continue;
   const age=day-x.start;
   if(age===2&&!x.checks.length)mail(x,'Een zachte herinnering','Neem even de tijd voor je incheckformulier.','Inchecken');
   for(const s of x.sessions){
    if(s.cancel)continue;
    const d=s.day-day;
    if(!s.done&&d===7)prepare(x,s);
    if(!s.done&&d===1)mail(x,'Tot morgen, '+x.name,when(s)+'. Neem water en laagjes mee. Je vindt de route en eettips in je portaal. Neem even tijd om te landen.','Afspraken');
    if(s.done&&d===-1)mail(x,'Hoe voel je je vandaag?','Neem tijd voor rust. Schrijf op wat je is bijgebleven en stuur gerust een vraag.','Mijn proces');
    if(s.done&&d===-3)mail(x,'Hoe was je sessie?','Deel je ervaring en kies of deze op de website mag staan.','Mijn proces');
    if(s.done&&d===-10)mail(x,'Jouw volgende stap',x.i===1?'Bekijk je ritten en plan je volgende stap.':'Bekijk je vervolgopties of vraag naar een traject.','Afspraken');
   }
   if(x.i===1&&day===x.expiry-7&&x.sessions.filter(s=>s.done).length<3)mail(x,'Je rittenkaart verloopt binnenkort','Geldig tot en met '+date(x.expiry)+'.','Afspraken');
   if(x.i===2){
    if(age%x.interval===0&&age<4*x.interval)mail(x,'Je nieuwe week staat klaar',chapters[age/x.interval],'Mijn proces');
    if(age===2*x.interval)mail(x,'Halverwege je traject','Plan een check-in met Cherelle.','Afspraken');
    if(age===4*x.interval)mail(x,'Afronding van je traject','Deel je ervaring of bespreek een vervolgtraject met Cherelle.','Mijn proces');
    x.bills.forEach(b=>{if(!b.paid&&b.due===day)mail(x,'Je volgende termijn staat klaar','Bekijk je proeffactuur in het portaal.','Facturen')});
   }
  }
 }
}
let notice="";
function render(msg){notice=msg}
function act(a,d={}){
 let msg='';
 const s=active();
 if(a!=='reset')resetting=false;
 if(a==='select'){ c=clients[Number(d.id)];page=admin?'Dossier':'Start'; }else if(a==='reset'){
  if(resetting)reset();else{resetting=true;msg='Klik nogmaals op de wisknop om alle routes opnieuw te beginnen.'}
 }else if(a==='admin'||a==='customer'||a==='switch'){
  admin=a==='switch'?!admin:a==='admin';page=admin?'Dossier':'Start';
 }else if(a.startsWith('client')){c=clients[+a.slice(6)];page='Dossier'}else if(a.startsWith('choose')){
  c=clients[+a.slice(6)];c.stage=Math.max(1,c.stage);page='Start';
 }else if(a==='back')c.stage=0;
 else if(a==='pay'){
  c.stage=2;c.start=day;c.expiry=day+30;c.newsletter=!!d.news;
  c.interval=d.pace==='Elke twee weken'?14:7;
  const n=d.plan?.startsWith('3 ')?3:1;
  c.bills=Array.from({length:n},(_,i)=>({amount:[90,240,360][c.i]/n,due:day+14*i,paid:false}));
  bill(0);
  mail(c,'Welkom, '+c.name,'Je persoonlijke omgeving is klaar. '+(c.i===2?'Bekijk je eerste module in Mijn proces. ':'')+'Vul je incheck in en plan je sessie.');
  c.mail[0].login=true;
 }else if(a==='logout'){c.stage=2;page='Start';mail(c,'Nieuwe testlink','Open je persoonlijke omgeving.');c.mail[0].login=true}
 else if(a.startsWith('open')){const m=c.mail[+a.slice(4)];c.stage=3;page=m.link}
 else if(a.startsWith('go'))page=a.slice(2);
 else if(a.startsWith('plus')||a==='today'){
  const n=a==='today'?s.day-day:+a.slice(4);
  advance(n);msg='Testdatum bijgewerkt voor alle routes. Bekijk Testpost voor de mails.';
  if(active()?.day<=day)msg='De sessie kan nu in het dossier van Cherelle worden afgerond.';
 }else if(a==='book'){
  if(clients.some(x=>x.sessions.some(v=>!v.cancel&&v.day===day+Number(d.offset)&&v.time===d.time))){
   render('Dit moment is al gereserveerd. Kies een andere tijd.');return;
  }
  if(s){s.cancel=true;mail(c,'Afspraak verzet','Het oude moment vervalt. '+when(s),'Afspraken')}
  book(+d.offset,d.time);msg='Nieuwe afspraak bevestigd in Testpost.';
 }else if(a==='cancel'){s.cancel=true;mail(c,'Annulering bevestigd',when(s),'Afspraken');msg='Afspraak geannuleerd. De herinneringen zijn gestopt.'}
 else if(a==='wait'){c.waiting=true;msg='Cherelle ziet je op de wachtlijst.'}
 else if(a==='check'){
  const changed=!!d.changed||(latest()?Object.keys(fields).some(k=>latest()[k]!==d[k]):d.health!=='Geen bijzonderheden in dit voorbeeld');
  c.checks.push({...d,nr:c.checks.length+1,changed,day});
  c.alert=c.alert||changed;page='Start';msg=changed?'Incheck bewaard. Cherelle heeft een melding.':'Je incheck is opgeslagen.';
 }else if(a==='read')c.alert=false;
 else if(a==='finish'){
  s.done=true;msg='Afgerond. Voeg hieronder een privénotitie of een gedeelde reflectie toe.';
  if(c.i===1&&left()<=1)mail(c,left()?'Nog één rit':'Je kaart is opgebruikt',left()?'Plan je laatste sessie.':'Wil je je rittenkaart verlengen?','Afspraken');
  const elapsed=day-s.day;
  if(elapsed>=1)mail(c,'Hoe voel je je vandaag?','Neem tijd voor rust en deel gerust een vraag.','Mijn proces');
  if(elapsed>=3)mail(c,'Hoe was je sessie?','Deel je ervaring.','Mijn proces');
  if(elapsed>=10)mail(c,'Jouw volgende stap','Bespreek je vervolg.','Afspraken');
 }else if(a.startsWith('note')){
  c.notes[a.slice(4)]=d.note;c.shared[a.slice(4)]=d.share;msg='Opgeslagen. Alleen de gedeelde reflectie verschijnt in Mijn proces.';
 }else if(a==='ask'||a==='chat'){
  c.chat.push({day,from:admin?'Cherelle':c.name,text:a==='ask'?'Ik wil graag een vervolg of verlenging bespreken.':d.text});page='Vragen';msg='Bericht toegevoegd.';
 }else if(a.startsWith('journal')){c.journal[a.slice(7)]=d.text;msg='Je reflectie is opgeslagen en zichtbaar voor Cherelle.'}
 else if(a.startsWith('review')){c.reviews.push({...d,id:a.slice(6)});msg='Bedankt voor je ervaring. Er wordt niets online geplaatst.'}
 else if(a.startsWith('audio'))msg='Afspelen getest · '+chapters[a.slice(5)]+' (zonder geluid).';
 else if(a.startsWith('bill')){bill(+a.slice(4));msg='Testbetaling ontvangen.'}
 else if(a==='news')c.newsletter=!c.newsletter;
 else if(a==='send'&&c.newsletter){mail(c,'Nieuws van Cherelle','Een exclusieve update over nieuwe ceremonies.');msg='Toegevoegd aan Testpost.'}
 render(msg);
}
reset();
return {act, snapshot:()=>({c,day,clients,admin,page,notice,resetting,date,when,s:active(),last:latest(),done:finished(),remaining:left()})};
}
export {routes,descriptions,chapters,prompts,conditions,fields};
