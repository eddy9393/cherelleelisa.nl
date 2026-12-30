"use client";

import {useEffect, useRef, useState, useReducer} from "react";
import {PortalHeader, PortalNav} from "../../components/PortalHeader";
import {createJourney, routes, descriptions, chapters, prompts, conditions, fields} from "./simulation";
import ui from "./journey.module.css";

function Card({title, label, children}) {
  return <article className={ui.card}>
    {label && <p className="accountPortalKicker">{label}</p>}
    <h2>{title}</h2>{children}
  </article>;
}

function Form({send, action, label, children}) {
  return <form autoComplete="off" onSubmit={e=>{
    e.preventDefault();
    const form=e.currentTarget;
    send(action,Object.fromEntries(new FormData(form)));
    form.reset();
  }}>{children}<button type="submit">{label}</button></form>;
}

function Select({name, label, options, value}) {
  return <label>{label}<select name={name} defaultValue={value}>
    {options.map(o=><option key={o}>{o}</option>)}
  </select></label>;
}

function Text({name="text",label,value,optional=false}){
  return <label>{label}<textarea name={name} defaultValue={value} required={!optional} maxLength={1000}/></label>;
}

export default function Journey(){
  const [model]=useState(()=>{const m=createJourney();m.act('admin');return m});
  const [,refresh]=useReducer(v=>v+1,0);
  const {c,clients,day,page,admin,notice,resetting,date,when,s,last,done,remaining}=model.snapshot();
  const dialog=useRef(null);
  const panel=useRef(null);
  useEffect(()=>{
    if(admin)return;
    const modal=dialog.current;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    modal.showModal();
    modal.scrollTop=0;
    return ()=>{modal.close();document.body.style.overflow=previous};
  },[admin]);

  function send(action,data){
    model.act(action,data);
    refresh();
    requestAnimationFrame(()=>{
      if(dialog.current) {
        if(action.startsWith("go")||action.startsWith("open")||action==="check")
          panel.current?.scrollIntoView({block:"start"});
        else dialog.current.scrollTop=0;
      } else window.scrollTo(0,0);
    });
  }
  const button=(a,t)=><button type="button" onClick={()=>send(a)}>{t}</button>;
  const age=day-c.start;
  const tabs=admin?["Dossier","Agenda","Inchecken","Vragen","Facturen","Testpost"]:
    ["Start","Mijn proces","Inchecken","Afspraken","Vragen","Facturen","Testpost"];
  const labels={Start:"Overzicht",Vragen:"Berichten",Inchecken:"Incheckformulier"};
  const toolbar=<div className={ui.tools}>
    <div className={ui.line}>
      <strong>Testmodus</strong>
      <select aria-label="Testklant" value={c.i} onChange={e=>send("select",{id:e.target.value})}>
        {clients.map(x=><option value={x.i} key={x.i}>{x.name} · {routes[x.i]}</option>)}
      </select>
      <span>{date(day)}</span>
      {button("plus1","+1 dag")}{button("plus7","+7 dagen")}
      {button("reset",resetting?"Ja, wis alle tests":"Opnieuw")}
      {admin&&button("customer","Bekijk als klant →")}
    </div>
    <small>Alleen fictieve gegevens. Prijzen en voorwaarden zijn voorbeelden. Geen echte mails, betalingen of boekingen. Verversen wist de test.</small>
  </div>;

  function inbox(){
    return <Card title={admin?"Testpost van "+c.name:"Jouw testpost"}>
      {!c.mail.length&&<p>Hier verschijnen de automatische berichten.</p>}
      {c.mail.map((m,i)=><section key={i}>
        <small>{date(m.day)}</small><h3>{m.title}</h3><p>{m.body}</p>
        {!admin&&(c.stage===3||m.login)&&button("open"+i,m.login?"Inloggen via testlink":"Open "+(labels[m.link]||m.link))}
      </section>)}
    </Card>
  }
  function signup(){
    if(!c.stage)return <div className={ui.grid}>{routes.map((r,i)=>
      <Card key={r} title={r} label={"Voorbeeld · € "+[90,240,360][i]}>
        <p>{descriptions[i]}</p>{button("choose"+i,clients[i].stage?"Verder als "+clients[i].name:"Start als "+clients[i].name)}
      </Card>)}</div>;
    if(c.stage===2)return inbox();
    return <Card title={routes[c.i]} label="Aanmelden">
      <Form action="pay" send={send} label="Betaling simuleren">
        {c.i===2?<><Select name="plan" label="Betaalwijze" options={["Eenmalig € 360","3 termijnen van € 120"]}/>
          <Select name="pace" label="Nieuwe module" options={["Elke week","Elke twee weken"]}/></>:<p>Eenmalig € {c.i?240:90}</p>}
        <label><input type="checkbox" name="news"/> Ik ontvang graag de nieuwsbrief.</label>
      </Form>{button("back","Andere route")}
    </Card>
  }

  function overview(){
    return <>
      <div className="clientOverviewIntro">
        <p className="accountPortalKicker">{routes[c.i]}</p>
        <h2>Lieve {c.name},</h2>
        <p>{last?"Neem na je sessie de tijd om stil te staan bij wat je hebt ervaren. In Mijn proces vind je je reflecties en de berichten bij elke sessie.":"Neem rustig de tijd om in te checken. Zo kan Cherelle de sessie afstemmen op wat jij op dit moment nodig hebt."}</p>
      </div>
      <div className={ui.grid}>
        <Card title={s?"Je volgende sessie":"Jouw afspraken"}><p>{s?when(s):"Er staat nog geen afspraak gepland."}</p>{button("goAfspraken","Naar afspraken →")}</Card>
        {c.i===1&&<Card title={"Nog "+remaining+" van 3 ritten"}><p>{day>c.expiry?"Verlopen op ":"Geldig t/m "}{date(c.expiry)}</p>{(remaining<=1||day>c.expiry)&&button("ask","Verlenging aanvragen")}</Card>}
        <Card title="Mijn proces"><p>{done.length} sessie(s) afgerond{c.i===2?" · "+Object.keys(c.journal).length+" van 4 reflecties":""}</p>{button("goMijn proces","Bekijk mijn proces →")}</Card>
        <Card title="Laatste bericht"><p>{c.mail[0]?.title}</p>{button("goTestpost","Bekijk testpost →")}</Card>
        <Card title="Mijn voorkeuren"><p>Afspraakberichten blijven actief.</p>{button("news",c.newsletter?"Nieuwsbrief uitzetten":"Nieuwsbrief aanzetten")}{button("logout","Testlink opnieuw proberen")}</Card>
      </div>
    </>;
  }
  function appointments(){
    const days=[2,5,8,12,16,21].filter(n=>c.i!==1||day+n<=c.expiry);
    const booking=<Form send={send} action="book" label={s?"Verplaats afspraak":"Bevestig afspraak"}>
      <label>Datum<select name="offset" defaultValue={days.includes(8)?8:days[0]}>{days.map(n=><option key={n} value={n}>{date(day+n)}</option>)}</select></label>
      <Select name="time" label="Tijd" options={["10:00","14:00","19:00"]}/>
      <small>{conditions}</small>
    </Form>;
    return <>
      <Card title={s?"Mijn afspraak":"Een sessie plannen"}>
        {s?<><p>{when(s)}</p><p>{conditions}</p>
          {s.day<=day?<p>Cherelle kan de sessie afronden.</p>:s.day-day<=1?button("goVragen","Vraag Cherelle om hulp"):
            <>{days.length>0&&<details><summary>Afspraak verzetten</summary>{booking}</details>}{button("cancel","Afspraak annuleren")}</>}
        </>:!days.length||(c.i===1&&!remaining)||(c.i===0&&done.length)?button("ask","Een vervolg aanvragen"):
          <>{booking}{c.waiting?<p>Je staat op de wachtlijst.</p>:button("wait","Gewenste tijd vol? Op de wachtlijst")}</>}
      </Card>
      <Card title="Een zachte voorbereiding op jouw sessie."><p>Studio aan zee · Duinpad 1 (fictief). Volg het pad naar de ingang links.</p>
        <p>Draag laagjes, neem water mee en bespreek eventuele vragen over eten met Cherelle.</p>{button("goInchecken","Wijzigingen doorgeven")}</Card>
    </>
  }

  function checkin(){
    return <Card title={admin?"Incheck van "+c.name:last?"Is er iets veranderd?":"Even bij jezelf inchecken."}>
      {admin?(c.alert?button("read","Melding gezien"):!last&&<p>Nog niet ingevuld.</p>):
        <Form action="check" send={send} label="Incheck bevestigen">
          <Text name="intent" label="Wat wil je meenemen in deze sessie?" value={last?.intent??"Meer rust ervaren"}/>
          <Select name="experience" label={fields.experience} value={last?.experience} options={["Geen","Breathwork","Kundalini","Ceremonies","Eerdere begeleiding"]}/>
          <Select name="health" label={fields.health} value={last?.health} options={["Geen bijzonderheden in dit voorbeeld","Medicatie gewijzigd (voorbeeld)","Zwangerschap (voorbeeld)","Recente operatie (voorbeeld)","Andere wijziging (voorbeeld)"]}/>
          <Select name="contact" label="Noodcontact" value={last?.contact} options={["Sam · 06 0000 0000","Robin · 06 0000 0001"]}/>
          <label><input type="checkbox" name="changed"/> Ik wil een verandering bespreken.</label>
          <label><input type="checkbox" name="consent" required/> Ik geef uitdrukkelijk toestemming voor verwerking van deze fictieve gezondheidsgegevens.</label>
        </Form>}
      {c.checks.slice().reverse().map(v=><details key={v.nr} open={admin&&v===last}>
        <summary>Incheck {v.nr} · {date(v.day)}</summary>
        {Object.entries(fields).map(([k,l])=><p key={k}><b>{l}</b><br/>{v[k]}</p>)}
        <small>Toestemming gegeven {v.changed&&" · Wijziging gemeld"}</small>
      </details>)}
    </Card>
  }
  function review(id){
    const r=c.reviews.find(x=>x.id===String(id));
    return r?<><p>{r.text}</p><small>{r.publish?"Publicatie toegestaan":"Alleen voor Cherelle"}</small></>:
      <Form action={"review"+id} send={send} label="Review delen">
        <Text label="Hoe heb je dit ervaren?"/>
        <label><input type="checkbox" name="publish"/> Cherelle mag mijn review op de website gebruiken.</label>
      </Form>
  }
  function processView(){
    const count=Object.keys(c.journal).length;
    return <>
      {c.i===2&&<>
        <Card title="The Feminine Way" label={count+" van 4 reflecties"}>
          <progress value={count} max="4"/>
          {age>=4*c.interval?<><h3>Afronding van je traject</h3>{review("end")}{button("ask","Vervolgtraject aanvragen")}</>:age>=2*c.interval&&button("goAfspraken","Plan je check-in")}
        </Card>
        <div className={ui.grid}>{chapters.map((t,i)=><Card key={i} title={t} label={"Module 0"+(i+1)}>
          {age<i*c.interval?<p>Beschikbaar op {date(c.start+i*c.interval)}</p>:
            <Form action={"journal"+i} send={send} label="Reflectie bewaren">
              <Text label={prompts[i]} value={c.journal[i]}/><small>Zichtbaar voor jou en Cherelle.</small>
            </Form>}
        </Card>)}</div>
        <Card title="Audiobibliotheek">{chapters.map((t,i)=>age>=i*c.interval&&<section key={t}>{button("audio"+i,"▷ "+t+" · simulatie")}</section>)}</Card>
      </>}
      <Card title="Mijn tijdlijn">
        {!c.sessions.length&&<p>Hier verschijnen je sessies en reflecties.</p>}
        {c.sessions.slice().reverse().map(v=><section key={v.id}>
          <small>{v.cancel?"Geannuleerd of verzet":v.done?"Afgerond":"Gepland"}</small><h3>{when(v)}</h3>
          {c.shared[v.id]&&<p>Van Cherelle · {c.shared[v.id]}</p>}{v.done&&review(v.id)}
        </section>)}
      </Card>
    </>
  }
  function dossier(){
    return <>
      <div className={ui.grid}>
        <Card title={c.name} label={routes[c.i]}>
          <p>{!c.stage?"Nog niet gestart":c.stage===1?"Aanmelding open":c.alert?"Wijziging bij de incheck":last?"Incheck ontvangen":"Incheck ontbreekt"}</p>
          {button("goInchecken","Incheck bekijken")}{button("goVragen","Berichten ("+c.chat.length+")")}
        </Card>
        <Card title="Sessies"><p>{done.length} afgerond {c.i===1&&c.stage>=2&&" · "+remaining+" ritten over t/m "+date(c.expiry)}</p>
          {s?<><p>{when(s)}</p>{s.day<=day?button("finish","Sessie afronden"):button("today","Ga naar sessiedag")}</>:button("customer","Ga naar klantomgeving")}
        </Card>
      </div>
      {done.slice().reverse().map(v=><Card key={v.id} title={date(v.day)} label="Sessieverslag">
        <Form action={"note"+v.id} send={send} label="Notitie bewaren en reflectie delen">
          <Text optional name="note" label="Privénotitie · alleen voor Cherelle" value={c.notes[v.id]}/>
          <Text optional name="share" label={"Gedeelde reflectie · zichtbaar voor "+c.name} value={c.shared[v.id]}/>
        </Form>
      </Card>)}
      {c.i===2&&<Card title="Reflecties">{!Object.keys(c.journal).length&&<p>Nog geen reflecties.</p>}{Object.entries(c.journal).map(([i,v])=><p key={i}>{chapters[i]} · {v}</p>)}</Card>}
      <div className={ui.grid}>
        <Card title="Reviews">{!c.reviews.length&&<p>Nog geen reviews.</p>}{c.reviews.map(r=><section key={r.id}><p>{r.text}</p><small>{r.publish?"Mag op website":"Privé houden"}</small></section>)}</Card>
        <Card title="Nieuwsbrief">{c.newsletter?button("send","Testnieuwsbrief versturen"):<p>Geen inschrijving.</p>}</Card>
      </div>
    </>
  }
  function agenda(){
    const rows=clients.flatMap(x=>x.sessions.filter(v=>!v.cancel).map(v=>({x,v}))).sort((a,b)=>a.v.day-b.v.day||a.v.time.localeCompare(b.v.time));
    return <><Card title="Agenda">
      {!rows.length&&<p>Plan een afspraak in de klantweergave.</p>}
      {rows.map(({x,v})=><section key={x.i+"-"+v.id}>
        <small>{v.done?"Afgerond":v.day<=day?"Afronden":"Gepland"}</small>
        <h3>{x.name} · {routes[x.i]}</h3><p>{when(v)}</p>{button("client"+x.i,"Open dossier")}
      </section>)}
    </Card><Card title="Wachtlijst">{clients.some(x=>x.waiting)?clients.filter(x=>x.waiting).map(x=><div key={x.i}>{button("client"+x.i,x.name+" · open dossier")}</div>):"De wachtlijst is leeg."}</Card></>
  }
  function bills(){
    return <div className={ui.grid}>{!c.bills.length&&<p>Nog geen facturen.</p>}
      {c.bills.map((b,i)=><Card key={i} title={"€ "+b.amount+(b.paid?" · Betaald":" · Open")} label={"Proeffactuur "+(i+1)}>
        <p>{routes[c.i]} · {c.name}<br/>Termijn {i+1} van {c.bills.length} · {date(b.due)}</p>
        {!admin&&!b.paid&&button("bill"+i,"Betaling simuleren")}
        <details><summary>Bekijk proeffactuur</summary><p>Cherelle Elisa · {routes[c.i]}<br/>Totaal € {b.amount}<br/>Voorbeeld zonder fiscale waarde</p></details>
      </Card>)}
    </div>
  }
  function chat(){
    return <Card title={admin?"Contact met "+c.name:"Vragen aan Cherelle"}>
      {c.chat.map((m,i)=><section key={i}><small>{m.from} · {date(m.day)}</small><p>{m.text}</p></section>)}
      <Form action="chat" send={send} label="Stuur testbericht"><Text label="Jouw bericht"/></Form>
    </Card>
  }

  const views={Dossier:dossier,Agenda:agenda,Start:overview,"Mijn proces":processView,Inchecken:checkin,Afspraken:appointments,Vragen:chat,Facturen:bills,Testpost:inbox};
  const content=<div className={ui.body} key={[c.i,c.stage,page,admin].join("-")}>
    {!admin&&c.stage<3?signup():views[page]()}
  </div>;
  const noticeBox=notice&&<div role="status" className="clientPortalNotice">{notice}</div>;
  if(admin)return <div className={ui.root}>
    {toolbar}
    <nav className={ui.tabs} aria-label="Klantreis">{tabs.map(t=><button type="button" key={t} aria-pressed={page===t} onClick={()=>send("go"+t)}>{labels[t]||t}</button>)}</nav>
    {noticeBox}{content}
  </div>;

  const enrolled=c.stage===3;
  return <dialog ref={dialog} aria-label="Klantportaal in testmodus" className={ui.preview} onCancel={e=>{e.preventDefault();send("admin")}}>
    <div className={"clientPortalPage "+ui.root}>
      <PortalHeader name={c.name} action={button("admin","← Terug naar beheer")}
        title={enrolled?"Welkom, "+c.name+".":["Kies jouw route.","Welkom, "+c.name+".","Je hebt post."][c.stage]}
        eyebrow={"Testomgeving · "+(c.stage?routes[c.i]:"Aanmelding")}
        description={enrolled?"Alles voor jouw sessie op één rustige plek.":c.stage===2?"Open de persoonlijke link in je welkomstmail.":"Doorloop de aanmelding met een fictieve klant."}
        status={<>
          <div className="clientHeroStatusHead"><span>{enrolled?"Jouw incheck":"Aanmelding"}</span><strong>{enrolled?(last?"Verstuurd":"Open"):(c.stage+1)+" / 3"}</strong></div>
          <div className="clientHeroProgress"><span style={{width:enrolled?(last?"100%":"0%"):(c.stage+1)*100/3+"%"}}/></div>
          <p>{enrolled?(last?"Verstuurd op "+date(last.day):"Neem rustig de tijd om je formulier in te vullen."):"Je gebruikt de testversie van het portaal."}</p>
          {enrolled&&button("goInchecken",last?"Bekijk incheck →":"Ga naar incheck →")}
        </>}/>
      <div className={ui.band}>{toolbar}</div>
      <div className="clientPortalWorkspace" ref={panel} style={{scrollMarginTop:92}}>
        {enrolled&&<PortalNav items={tabs.map(t=>[t,labels[t]||t])} active={page} onSelect={t=>send("go"+t)}/>}
        <section className="clientPortalPanel" style={enrolled?undefined:{gridColumn:"1 / -1"}}>{noticeBox}{content}</section>
      </div>
    </div>
  </dialog>;
}
