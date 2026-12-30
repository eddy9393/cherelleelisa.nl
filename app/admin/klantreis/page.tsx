"use client";

import { useEffect, useState } from "react";
import { getSavedCmsSession, verifyCmsSession } from "../../../lib/cherelleCms";
import { demo } from "./demo";

export default function Klantreis() {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    let active = true;
    async function check() {
      const session = getSavedCmsSession();
      const valid = session && await verifyCmsSession(session);
      if (!active) return;
      if (!valid) {
        setAllowed(false);
        window.location.replace("/admin");
      } else setAllowed(true);
    }
    void check();
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    return () => {
      active = false;
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
    };
  }, []);
  if (!allowed) return <p>Beheertoegang controleren…</p>;
  return (
    <main style={{position:"fixed", inset:0, zIndex:9999, display:"flex", flexDirection:"column", background:"#35463b"}}>
      <a style={{color:"#fff", padding:"8px 18px", fontSize:14, alignSelf:"flex-start"}} href="/admin">← Terug naar beheer</a>
      <iframe title="Testomgeving klantreis" sandbox="allow-scripts allow-forms" srcDoc={demo}
        style={{width:"100%", flex:1, minHeight:0, border:0, display:"block"}} />
    </main>
  );
}
