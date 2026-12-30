// Sandboxed, in-memory simulation. No service credentials or customer data.
export const demo = String.raw`<!doctype html>
<html lang="nl"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cherelle Elisa · Klantreis</title>
<style>
*{box-sizing:border-box}
:root{--ink:#392f27;--sage:#35463b;--paper:#f8f5ef;--line:#ded7cb;--clay:#874930}
body{margin:0;color:var(--ink);background:var(--paper);font:15px/1.55 system-ui,sans-serif}
header{background:var(--sage);color:white;padding:10px 4vw 16px}
main,.wrap{max-width:1070px;margin:auto}
.row,nav,.tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tools,.spread{justify-content:space-between}
header small{display:block;color:#ede9d9;margin-top:8px}
button,input,select,textarea{font:inherit;color:inherit;max-width:100%}
button{border:1px solid var(--line);border-radius:24px;padding:10px 17px;background:#fffdf9;font-weight:550;font-size:14px;cursor:pointer;min-height:42px}
button:hover{filter:brightness(.94)}
button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid #c48857;outline-offset:2px}
.primary,nav button[aria-pressed=true]{background:var(--sage);color:white;border-color:transparent}
header button{background:transparent;color:white;border-color:#859588;padding:7px 13px}
header [aria-pressed=true]{background:#faf4e9;color:var(--sage)}
main{padding:24px 24px 70px}
.brand,h1,h2,h3{font:normal 30px/1.12 Georgia,serif;letter-spacing:-.025em;margin:0}
.brand{font-size:28px;font-style:italic}
nav{margin:18px 0}
nav button{background:none;border-color:transparent;padding:9px 13px}
.hero{background:#eee3d7;position:relative;overflow:hidden;padding:clamp(23px,4vw,48px);border-radius:22px;margin:18px 0}
.hero svg{position:absolute;right:0;bottom:0;height:100%;width:40%;pointer-events:none}
.hero div{position:relative;max-width:65%}
h1{font-size:clamp(34px,5vw,56px);margin:10px 0}
h2{font-size:27px;margin:6px 0 12px}
h3{font-size:22px;margin:7px 0}
p{margin:8px 0 16px}
.kicker{font:600 11px/1.5 system-ui;letter-spacing:.15em;text-transform:uppercase;color:var(--clay)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(275px,100%),1fr));gap:16px;margin:16px 0;align-items:start}
article,details{background:#fffdfa;border:1px solid var(--line);border-radius:18px;padding:24px;min-width:0;overflow-wrap:anywhere;margin-bottom:14px}
.grid>article{margin:0;height:100%}
article> :last-child{margin-bottom:0}
section{padding:15px 0;border-top:1px solid var(--line)}
summary{cursor:pointer;font-weight:600}
label{display:block;margin:14px 0}
input:not([type=checkbox]),textarea,select{display:block;width:100%;border:1px solid #bcb3a6;background:white;padding:11px;border-radius:9px;margin-top:5px;font-size:16px}
textarea{min-height:88px;resize:vertical}
input[type=checkbox]{accent-color:var(--sage);width:18px;height:18px;vertical-align:middle}
small{font-size:13px}
.tag,#notice{display:inline-block;background:#e6ecdf;color:#344a35;border-radius:10px;padding:6px 11px;font-size:13px}
#notice{display:block;margin-bottom:14px;padding:12px}
#notice:empty{display:none}
.private{background:#f9e9df;border-color:#e4c4ae}
progress{width:100%;accent-color:var(--sage)}
@media(max-width:650px){main{padding:16px 12px 64px}article,details{padding:18px}.hero div{max-width:100%}.hero svg{opacity:.17;width:65%}nav{gap:2px}nav button{padding:8px 10px}.brand{font-size:24px}header button{padding:6px 10px}.tools{gap:12px}header small{font-size:12px}}
</style></head>
<body><header id="controls"></header><main><div id="top"></div><div id="notice" role="status"></div><div id="view"></div></main>
<script>
'use strict';
// Local fixtures only. Day offsets keep the test clock independent of real appointments.
const $=id=>document.getElementById(id);
const routes=['Losse sessie','Rittenkaart','The Feminine Way'];
const descriptions=['Eén sessie met voorbereiding en nazorg.','Drie sessies, met een teller en een geldigheidsduur van 30 dagen.','Vier modules, reflecties en een persoonlijk gesprek halverwege.'];
const chapters=['Landen','Vertragen','Ruimte maken','Integreren'];
const prompts=['Wat merk je vandaag op?','Waar wil je meer tijd voor nemen?','Wat mag je loslaten?','Wat neem je mee in je dagelijks leven?'];
const conditions='Voorbeeldvoorwaarden · tot 24 uur vooraf kosteloos wijzigen. Daarna kun je Cherelle een bericht sturen.';
const start=new Date();
start.setHours(12,0,0,0);
function date(n){const d=new Date(start);d.setDate(d.getDate()+n);return d.toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const btn=(a,t,p=false)=>'<button type="button" data-do="'+a+'" class="'+(p?'primary':'')+'">'+t+'</button>';
const tabs=(items,key)=>items.map(([a,t])=>'<button data-do="'+a+'" aria-pressed="'+(a===key)+'">'+t+'</button>').join('');
const card=(t,b,k='')=>'<article><div class="kicker">'+k+'</div><h2>'+t+'</h2>'+b+'</article>';
const grid=(...x)=>'<div class="grid">'+x.join('')+'</div>';
const tag=t=>'<span class="tag">'+t+'</span>';
const form=(a,b,t)=>'<form data-act="'+a+'">'+b+'<button class="primary">'+t+'</button></form>';
const check=(n,l,v=false,req=false)=>'<label><input type="checkbox" name="'+n+'" '+(v?'checked ':'')+(req?'required':'')+'> '+l+'</label>';
const area=(n,l,v='',req=true)=>'<label>'+l+'<textarea maxlength="1000" name="'+n+'" '+(req?'required':'')+'>'+esc(v)+'</textarea></label>';
const choice=(n,l,opts,v)=>'<label>'+l+'<select name="'+n+'">'+opts.map(o=>'<option '+(o===v?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select></label>';
function hero(k,t,b){return '<div class="hero"><svg viewBox="0 0 400 240" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><circle cx="266" cy="113" r="79" fill="#dca981"/><path fill="#c6bc9e" d="M0 245 Q120 104 262 162 T440 78 V250Z"/><path fill="#89917a" d="M26 246 Q312 223 420 107V250Z"/><g stroke="#fff9ee" fill="none" stroke-width="1.4"><path d="M103 249V123a112 112 0 0 1 224 0v126M117 249V123a98 98 0 0 1 196 0v126M131 249V123a84 84 0 0 1 168 0v126"/></g></svg><div><span class="kicker">'+k+'</span><h1>'+t+'</h1>'+b+'</div></div>'}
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
function slots(){
 const days=[2,5,8,12,16,21].filter(n=>c.i!==1||day+n<=c.expiry);
 if(!days.length)return '<p>Geen plek meer binnen de looptijd.</p>'+btn('ask','Verlenging aanvragen');
 return form('book','<label>Kies een testmoment<select name="offset">'+days.map(n=>'<option value="'+n+'" '+(n===8?'selected':'')+'>'+date(day+n)+'</option>').join('')+'</select></label>'+choice('time','Tijd',['10:00','14:00','19:00'])+'<small>'+conditions+'</small><p></p>',active()?'Nieuwe afspraak bevestigen':'Afspraak bevestigen');
}
function intro(){
 if(!c.stage)return hero('Aanmelding · 01 / 03','Kies jouw route.','<p>Iedere route heeft een eigen testklant. Je kunt tussendoor wisselen.</p>')+
 grid(...routes.map((r,i)=>card(r,'<p>'+descriptions[i]+'</p>'+btn('choose'+i,'Start als '+clients[i].name,true),'Demo · '+['€ 90','€ 240','€ 360'][i])));
 if(c.stage===1)return hero('Aanmelding · 02 / 03','Welkom, '+c.name+'.','<p>'+routes[c.i]+' · Voorbeeldbedragen</p>')+
 card('Testbetaling',form('pay',(c.i===2?choice('plan','Betaalwijze',['Eenmalig € 360','3 termijnen van € 120'])+choice('pace','Nieuwe module',['Elke week','Elke twee weken']):'<p>Eenmalig € '+[90,240][c.i]+'</p>')+check('news','Ik wil de nieuwsbrief ontvangen.')+'<p>Er wordt geen geld afgeschreven.</p>','Betaling simuleren')+btn('back','Andere route'));
 return hero('Aanmelding · 03 / 03','Je hebt post.','<p>Open de persoonlijke link uit de fictieve welkomstmail.</p>')+inbox();
}
function inbox(){
 return card(admin?'Geplande stappen en testpost':'Mijn testpost',(admin&&c.stage>=2?'<p>Incheckherinnering na 2 dagen indien nodig. Voorbereiding 7 en 1 dag vooraf. Nazorg, review en vervolg 1, 3 en 10 dagen na een afgeronde sessie.</p>':'')+c.mail.map((m,i)=>'<section><small>'+date(m.day)+'</small><h3>'+m.title+'</h3><p>'+esc(m.body)+'</p>'+(!admin&&(c.stage===3||m.login)?btn('open'+i,m.login?'Inloggen via testlink':'Open '+m.link,true):'')+'</section>').join('')||'Geen testpost.');
}
function balance(){return c.i===1?card('Nog '+left()+' van 3 ritten','<p>'+(day>c.expiry?'Verlopen':'Geldig t/m')+' '+date(c.expiry)+'</p>'+(left()<=1||day>c.expiry?btn('ask','Verlenging aanvragen'):'')+'<progress max="3" value="'+left()+'"></progress>','Rittenkaart'):''}
function appointments(){
 const s=active();
 let b=s?'<p>'+when(s)+'</p><p>'+conditions+'</p>':'';
 if(s&&s.day<=day)b+='<p>Cherelle kan deze sessie nu afronden.</p>';
 else if(s&&s.day-day<=1)b+=btn('goVragen','Vraag Cherelle om hulp');
 else if(s)b+='<details><summary>Afspraak verzetten</summary>'+slots()+'</details>'+btn('cancel','Afspraak annuleren');
 else if(c.i===1&&(!left()||day>c.expiry))b+=btn('ask','Verlenging aanvragen');
 else if(c.i===0&&finished().length)b+=btn('ask','Vervolgsessie aanvragen');
 else b+=slots()+'<section>Voorkeursmoment vol? '+(c.waiting?tag('Op de wachtlijst'):btn('wait','Op wachtlijst plaatsen'))+'</section>';
 return grid(card(s?'Mijn afspraak':'Plan een sessie',b),card('Rustig aankomen','<p>Studio aan zee · Duinpad 1 (fictief). Volg het pad naar de ingang links.</p><p>Draag laagjes, neem water mee en bekijk de afspraken over eten met Cherelle.</p>'+btn('goInchecken','Wijzigingen doorgeven')),balance());
}
function home(){
 const s=active();
 return hero(routes[c.i],'Welkom, '+c.name+'.','<p>'+(s?when(s):'Fijn dat je er bent. Kies je volgende stap.')+'</p>'+(!latest()?btn('goInchecken','Vul je incheckformulier in',true):btn('goAfspraken',s?'Bekijk afspraak':'Mijn afspraken',true)))+
 grid(card('Mijn proces','<p>'+finished().length+' sessie(s) afgerond · '+(latest()?'Ingecheckt op '+date(latest().day):'Incheck nog open')+'</p>'+btn('goMijn proces','Bekijk mijn proces')),balance(),card('Laatste mail','<p>'+c.mail[0].title+'</p>'+btn('goTestpost','Bekijk testpost')))+
 card('Mijn voorkeuren','<p>Afspraakberichten blijven actief. De nieuwsbrief staat '+(c.newsletter?'aan':'uit')+'.</p>'+btn('news',c.newsletter?'Uitschrijven voor nieuwsbrief':'Aanmelden voor nieuwsbrief')+' '+btn('logout','Testlink opnieuw proberen'));
}
const fields={intent:'Intentie',experience:'Eerdere ervaring',health:'Gezondheid, zwangerschap, medicatie en operaties',contact:'Noodcontact'};
function history(){
 return c.checks.slice().reverse().map(v=>'<details><summary>Incheck '+v.nr+' · '+date(v.day)+'</summary>'+Object.entries(fields).map(([k,l])=>'<p><b>'+l+'</b><br>'+esc(v[k])+'</p>').join('')+tag('Toestemming gegeven')+(v.changed?' · Wijziging gemeld':'')+'</details>').join('');
}
function checkin(){
 const v=latest()||{};
 return card(latest()?'Is er iets veranderd?':'Even bij jezelf inchecken',form('check',
 area('intent','Wat wil je meenemen in deze sessie?',v.intent||'Meer rust ervaren')+
 choice('experience','Waar heb je ervaring mee?',['Geen','Breathwork','Kundalini','Ceremonies','Eerdere begeleiding'],v.experience)+
 choice('health',fields.health,['Geen bijzonderheden in dit voorbeeld','Medicatie gewijzigd (voorbeeld)','Zwangerschap (voorbeeld)','Recente operatie (voorbeeld)','Andere wijziging (voorbeeld)'],v.health)+
 choice('contact','Noodcontact · naam en telefoon',['Sam · 06 0000 0000','Robin · 06 0000 0001'],v.contact)+
 check('changed','Ik wil een verandering met Cherelle bespreken.')+
 check('consent','Ik geef uitdrukkelijk toestemming voor verwerking van deze fictieve gezondheidsgegevens.',false,true),'Incheck bevestigen'))+history();
}
function processView(){
 let b='';
 if(c.i===2){
  const age=day-c.start, count=Object.keys(c.journal).length;
  b+=card('The Feminine Way','<p>'+count+' van 4 reflecties ingevuld · iedere '+c.interval+' dagen een module</p><progress max="4" value="'+count+'"></progress>'+
  (age>=4*c.interval?'<p>Je traject is afgerond.</p>'+btn('ask','Vervolgtraject aanvragen'):age>=2*c.interval?btn('goAfspraken','Plan je check-in'):''));
  b+=grid(...chapters.map((t,i)=>card(t,age<i*c.interval?'Beschikbaar op '+date(c.start+i*c.interval):form('journal'+i,area('text',prompts[i],c.journal[i]),'Reflectie bewaren'),'Module 0'+(i+1))));
  b+=card('Audiobibliotheek',chapters.map((t,i)=>age>=i*c.interval?'<section>'+t+' · '+btn('audio'+i,'Afspelen simuleren')+'</section>':'').join('')+'<small>Demospeler zonder geluidsbestanden.</small>');
 }
 b+=card('Mijn tijdlijn',c.sessions.slice().reverse().map(s=>'<section>'+tag(s.cancel?'Geannuleerd / verzet':s.done?'Afgerond':'Gepland')+'<p>'+when(s)+'</p>'+(c.shared[s.id]?'<b>Van Cherelle</b><p>'+esc(c.shared[s.id])+'</p>':'')+'</section>').join('')||'Hier verschijnen je sessies.');
 const targets=finished().map(s=>['Sessie '+(s.id+1),s.id]);
 if(c.i===2&&day-c.start>=4*c.interval)targets.push(['Traject','end']);
 for(const [t,id] of targets){
  const v=c.reviews.find(r=>r.id===String(id));
  b+=card(t+' · jouw ervaring',v?'<p>'+esc(v.text)+'</p>'+tag(v.publish?'Publicatie toegestaan':'Alleen voor Cherelle'):form('review'+id,area('text','Hoe heb je dit ervaren?')+check('publish','Cherelle mag mijn review op de website gebruiken.'),'Review delen'));
 }
 return b;
}
function chat(){
 return card(admin?'Contact met '+c.name:'Vragen aan Cherelle',c.chat.map(m=>'<section><b>'+m.from+'</b> · '+date(m.day)+'<p>'+esc(m.text)+'</p></section>').join('')+form('chat',area('text','Jouw bericht'),'Stuur testbericht'));
}
function bills(){
 return grid(...c.bills.map((b,i)=>card('€ '+b.amount+' · '+(b.paid?'Betaald':'Open'),'<p>'+routes[c.i]+' · '+c.name+'<br>Termijn '+(i+1)+' van '+c.bills.length+' · '+date(b.due)+'</p>'+(!admin&&!b.paid?btn('bill'+i,'Betaling simuleren',true):'')+'<details><summary>Bekijk proeffactuur</summary><p>Cherelle Elisa · '+routes[c.i]+'<br>Totaal € '+b.amount+'<br>Voorbeeld zonder fiscale waarde</p></details>','Demo '+(c.i+1)+'–0'+(i+1))));
}
function agenda(){
 const rows=clients.flatMap(x=>x.sessions.filter(s=>!s.cancel).map(s=>({x,s}))).sort((a,b)=>a.s.day-b.s.day||a.s.time.localeCompare(b.s.time));
 return card('Agenda',rows.map(({x,s})=>'<section>'+tag(s.done?'Afgerond':s.day<=day?'Afronden':'Gepland')+'<h3>'+x.name+' · '+routes[x.i]+'</h3><p>'+when(s)+'</p>'+btn('client'+x.i,'Open dossier')+'</section>').join('')||'Boek een testmoment in de klantweergave.')+
 card('Wachtlijst',clients.filter(x=>x.waiting).map(x=>btn('client'+x.i,x.name+' · open dossier')).join('')||'De wachtlijst is leeg.');
}
function dashboard(){
 const s=active();
 return hero('Beheer · '+routes[c.i],c.name,'<p>'+(s?when(s):'Geen afspraak gepland')+'</p>'+btn('switch','Bekijk als klant',true))+
 grid(card('Aandachtspunten','<p>'+(c.alert?'Nieuwe melding bij de incheck.':latest()?'Incheck ontvangen':'Incheck ontbreekt')+(c.waiting?' · Wachtlijst':'')+'</p>'+btn('goInchecken','Bekijk incheck')+' '+btn('goVragen','Berichten ('+c.chat.length+')')),
 card('Sessies','<p>'+finished().length+' afgerond'+(c.i===1?' · '+left()+' ritten over · geldig t/m '+date(c.expiry):'')+'</p>'+(s?(s.day<=day?btn('finish','Sessie afronden',true):btn('today','Ga naar sessiedag')):'Plan via de klantweergave.')),
 card('Betalingen','<p>'+c.bills.filter(b=>!b.paid).length+' openstaande termijnen</p>'+btn('goFacturen','Bekijk facturen')))+
 finished().reverse().map(s=>'<article class="private"><h2>'+date(s.day)+'</h2>'+form('note'+s.id,area('note','Privénotitie · alleen in beheer',c.notes[s.id],false)+area('share','Gedeelde reflectie · zichtbaar voor '+c.name,c.shared[s.id],false),'Opslaan en reflectie delen')+'</article>').join('')+
 (c.i===2?card('Traject · reflecties',Object.entries(c.journal).map(([i,v])=>'<p>'+chapters[i]+' · '+esc(v)+'</p>').join('')||'Nog geen reflecties.'):'')+
 card('Reviews',c.reviews.map(r=>'<p>'+esc(r.text)+'</p>'+tag(r.publish?'Mag op website':'Privé houden')).join('')||'Nog geen reviews.')+
 card('Nieuwsbrief',c.newsletter?btn('send','Testnieuwsbrief versturen'):'Geen inschrijving.');
}
function render(msg=''){
 $('controls').innerHTML='<div class="wrap"><div class="tools"><div class="row">'+tabs([['customer','Klant'],['admin','Cherelle']],admin?'admin':'customer')+'</div><div class="row"><small>'+date(day)+'</small>'+btn('plus1','+1 dag')+btn('plus7','+7 dagen')+btn('reset',resetting?'Ja, wis alle tests':'Opnieuw')+'</div></div><small>TESTMODUS · Gebruik alleen verzonnen gegevens. Alle tijden, prijzen en voorwaarden zijn voorbeelden. Geen echte mails, betalingen of boekingen. Na verversen ben je de testgegevens kwijt.</small></div>';
 const names=admin?['Dossier','Agenda','Inchecken','Vragen','Facturen','Testpost']:['Start','Mijn proces','Inchecken','Afspraken','Vragen','Facturen','Testpost'];
 if(!names.includes(page))page=names[0];
 $('top').innerHTML='<div class="row spread"><span class="brand">Cherelle Elisa</span><select style="width:auto" aria-label="Testklant" id="who">'+clients.map(x=>'<option value="'+x.i+'" '+(x===c?'selected':'')+'>'+x.name+' · '+routes[x.i]+'</option>').join('')+'</select></div>'+
 (c.stage>=2&&(admin||c.stage===3)?'<nav>'+tabs(names.map(n=>['go'+n,n]),'go'+page)+'</nav>':'');
 $('notice').textContent=msg;
 const views={Start:home,'Mijn proces':processView,Inchecken:admin?()=>card('Incheck van '+c.name,(c.alert?btn('read','Melding gezien'):'')+(history()||'Nog niet ingevuld.')):checkin,Afspraken:appointments,Vragen:chat,Facturen:bills,Testpost:inbox,Agenda:agenda,Dossier:dashboard};
 $('view').innerHTML=admin&&c.stage<2?card(c.name+' · '+routes[c.i],'<p>De aanmelding is nog niet afgerond.</p>'+btn('switch','Start als klant')):!admin&&c.stage<3?intro():views[page]();
 window.scrollTo(0,0);
}
function act(a,d={}){
 let msg='';
 const s=active();
 if(a!=='reset')resetting=false;
 if(a==='reset'){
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
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)act(b.dataset.do)});
document.addEventListener('submit',e=>{e.preventDefault();act(e.target.dataset.act,Object.fromEntries(new FormData(e.target)))});
document.addEventListener('change',e=>{if(e.target.id==='who'){c=clients[+e.target.value];page=admin?'Dossier':'Start';render()}});
reset();render();
</script></body></html>
`;
