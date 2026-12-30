import type { ReactNode } from "react";

export function PortalHeader({name, action, title, description, status, eyebrow = "Persoonlijke omgeving"}: {
  name: string; action: ReactNode; title: string; description: string; status: ReactNode; eyebrow?: string;
}) {
  return <>
    <header className="clientPortalHeader">
      <a href="/">CHERELLE ELISA</a>
      <div><span>{name}</span>{action}</div>
    </header>
    <section className="clientPortalHero">
      <div className="clientPortalHeroInner">
        <div className="clientPortalHeroCopy">
          <p className="accountPortalScript">jouw plek</p>
          <p className="clientPortalEyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="clientHeroStatus">{status}</div>
      </div>
    </section>
  </>;
}

export function PortalNav<T extends string>({items, active, onSelect, unread = 0}: {
  items: [T,string][]; active: T; onSelect: (id:T)=>void; unread?: number;
}) {
  return <nav className="clientPortalNav" aria-label="Persoonlijke omgeving">
    {items.map(([id,label],index)=>
      <button key={id} type="button" className={active===id?"isActive":""}
        aria-current={active===id?"page":undefined} onClick={()=>onSelect(id)}>
        <span>{String(index+1).padStart(2,"0")}</span>
        <span>{label}</span>
        {id==="berichten" && unread>0 && <strong className="clientNavBadge">{unread}</strong>}
      </button>
    )}
  </nav>;
}
