// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("DecisioneGestioneResiduo");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("DecisioneGestioneResiduo");
import { useState } from "react";
import { Button, Dialog, Select, TextArea, useTable, usePrototype } from "../floware";

export default function DecisioneGestioneResiduo({ pageId, rowIndex, value }) {__mk();
 const table = useTable(pageId);
 const { notify } = usePrototype();
 const [aperto, setAperto] = useState(false);
 const [scelta, setScelta] = useState("Da verificare");
 const [nota, setNota] = useState("");
 const opzioni = ["Da mantenere", "Da cancellare", "Da reimputare", "Da finanziare con FPV", "Da verificare"];
 if (!table) return <span>{value}</span>;
 const iStato = table.column("Stato");
 const iSuggerimento = table.column("Suggerimento");
 const disponibile = iStato >= 0 && iSuggerimento >= 0 && Boolean(table.rows[rowIndex]);
 const apri = () => {__mk();
  setScelta(opzioni.includes(value) ? value : "Da verificare");
  setNota("");
  setAperto(true);
 };
 const salva = () => {__mk();
  if (!disponibile) { notify("Riga o colonne mancanti."); return; }
  const precedente = table.value(rowIndex, "Suggerimento").trim();
  const valutazione = "Valutazione del responsabile: " + scelta + (nota.trim() ? ". Motivazione: " + nota.trim() : "");
  table.setCell(rowIndex, "Suggerimento", precedente ? precedente + "\n" + valutazione : valutazione);
  table.setCell(rowIndex, "Stato", scelta);
  setAperto(false);
  notify("Gestione e valutazione aggiornate in memoria.");
 };
 return <div className="grid gap-2">
  <span>{value}</span>
  <Button variant="secondary" onClick={apri} disabled={!disponibile}>Decidi gestione</Button>
  {aperto && <Dialog title="Come vuoi gestire questo residuo?" onClose={() => (__mk(), setAperto(false))} footer={<><Button variant="secondary" onClick={() => (__mk(), setAperto(false))}>Annulla</Button><Button onClick={salva} disabled={!disponibile}>Conferma gestione</Button></>}>
   <div className="grid gap-3">
    <p>{table.value(rowIndex, "Numero pratica")}</p>
    <Select label="Esito della gestione" value={scelta} options={opzioni} onChange={setScelta}/>
    <TextArea label="Motivazione del responsabile (facoltativa)" value={nota} onChange={setNota}/>
    <p className="text-sm text-(--mk-muted)">La scelta aggiorna lo Stato e aggiunge la valutazione al Suggerimento, conservando il testo precedente. La decisione FPV richiede la verifica dei presupposti contabili.</p>
   </div>
  </Dialog>}
 </div>;
}
