// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("AnalisiResiduo");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("AnalisiResiduo");
import { useState } from "react";
import { Button, Drawer, Dialog, Field, Badge, Select, TextInput, TextArea, useTable, usePrototype } from "../floware";
function numero(t) {__mk(); return Number(String(t || "").replaceAll("€", "").split(".").join("").replace(",", ".").trim()); }
function data(t) {__mk(); const p = String(t || "").split("/"); if (p.length !== 3) return 0; const d = Number(p[0]); const m = Number(p[1]); const a = Number(p[2]); const x = new Date(a, m - 1, d); return x.getFullYear() === a && x.getMonth() === m - 1 && x.getDate() === d ? x.getTime() : 0; }
export default function AnalisiResiduo({ pageId, rowIndex, close }) {__mk();
 const r = useTable(pageId); const a = useTable("atti"); const c = useTable("controlli"); const { notify } = usePrototype();
 const [anno, setAnno] = useState("2025"); const [scelta, setScelta] = useState(""); const [nota, setNota] = useState(""); const [candidato, setCandidato] = useState(-1);
 if (!r || !r.rows[rowIndex]) return null;
 const v = (n) => (__mk(), r.value(rowIndex, n)); const av = (i,n) => (__mk(), a ? a.value(i,n) : ""); const cv = (i,n) => (__mk(), c ? c.value(i,n) : "");
 const pratica = v("Numero pratica"); const importo = numero(v("Importo"));
 const collegati = a && pratica ? a.findRows("Residuo collegato", pratica) : [];
 const possibili = a && !collegati.length ? a.rows.map((x,i) => (__mk(), i)).filter(i => {__mk(); const link = av(i,"Residuo collegato").trim(); return (!link || link === "Da collegare") && v("Fornitore").trim() && av(i,"Fornitore").trim().toLowerCase() === v("Fornitore").trim().toLowerCase() && importo > 0 && Math.abs(numero(av(i,"Importo")) - importo) < 0.01; }) : [];
 const controlli = c && pratica ? c.findRows("Numero pratica", pratica) : [];
 const problemi = [];
 for (const n of ["Numero pratica","Tipo","Fornitore","Importo","Capitolo","Scadenza","Stato","Suggerimento"]) {__mk(); if (!v(n).trim()) problemi.push("Manca: " + n); }
 if (!isFinite(importo) || importo <= 0) problemi.push("Importo da verificare.");
 if (!data(v("Scadenza"))) problemi.push("Scadenza mancante o non valida.");
 if (!collegati.length) problemi.push("Nessun atto collegato: la proposta è incompleta.");
 if (collegati.length > 1) problemi.push("Più atti collegati: verificare quote e assenza di duplicazioni.");
 for (const i of collegati) {__mk();
  for (const n of ["Oggetto","Data","Importo","Data prevista"]) {__mk(); if (!av(i,n).trim()) problemi.push(av(i,"Numero atto") + ": manca " + n); }
  if (av(i,"Fornitore").trim().toLowerCase() !== v("Fornitore").trim().toLowerCase()) problemi.push("Fornitore non coerente con " + av(i,"Numero atto"));
  if (Math.abs(numero(av(i,"Importo")) - importo) > 0.01) problemi.push("Importo diverso nell’atto " + av(i,"Numero atto") + ": verificare la quota residua.");
  if (!data(av(i,"Data prevista")) || !data(av(i,"Data"))) problemi.push("Date non valide nell’atto " + av(i,"Numero atto"));
  if (data(av(i,"Data")) > data(av(i,"Data prevista"))) problemi.push("Data prevista precedente all’atto.");
 }
 const limite = new Date(Number(anno),11,31).getTime();
 const futuro = collegati.some(i => (__mk(), data(av(i,"Data prevista")) > limite));
 const passivo = v("Tipo") === "Passivo";
 const proposta = !collegati.length || problemi.length ? "Da approfondire" : futuro ? "Reimputare" : "Mantenere";
 const motivo = proposta === "Da approfondire" ? "Servono riscontri documentali prima di scegliere un esito." : futuro ? "La data prevista supera l’anno di revisione: verificare l’effettiva esigibilità e la reimputazione." : "La data prevista rientra nell’anno: mantenere solo se obbligazione e importo residuo sono ancora fondati.";
 const esito = scelta || proposta;
 const salva = () => {__mk();
  if (!c || c.column("Valutazione responsabile") < 0 || !pratica) { notify("Dati per il salvataggio mancanti."); return; }
  if (!nota.trim()) { notify("Aggiungi una motivazione del responsabile."); return; }
  const testo = "Anno " + anno + " · " + esito + " · " + nota;
  if (controlli.length) { for (const i of controlli) {__mk();c.setCell(i,"Valutazione responsabile",testo);} }
  else if (c.rows.length < 30) c.addRow({"Numero pratica":pratica,"Controllo":"Valutazione responsabile","Esito proposto":proposta,"Motivo":motivo,"Valutazione responsabile":testo});
  else { notify("Registro controlli pieno."); return; }
  notify("Valutazione registrata in memoria; stato contabile invariato.");
 };
 return <Drawer title={"Analisi " + pratica} onClose={close} footer={<Button onClick={close}>Chiudi</Button>}>
 <div className="grid gap-4">
 <Badge tone="primary">Supporto istruttorio, non decisione automatica</Badge>
 <TextInput label="Anno di revisione" type="number" value={anno} onChange={setAnno}/>
 <p className="text-sm text-(--mk-muted)">Anno iniziale 2025, coerente con i dati dimostrativi. La scadenza passata non prova l’estinzione del credito.</p>
 {r.columns.map(n => (__mk(), <Field key={n} label={n}>{v(n) || "Non indicato"}</Field>))}
 <h3>Atti di riferimento</h3>
 {collegati.map(i => (__mk(), <div key={i} className="border border-(--mk-border) rounded p-3">{["Numero atto","Oggetto","Data","Fornitore","Importo","Data prevista"].map(n => (__mk(), <Field key={n} label={n}>{av(i,n) || "Non indicato"}</Field>))}</div>))}
 {possibili.map(i => (__mk(), <div key={i}><p>{av(i,"Numero atto")} · {av(i,"Oggetto")} · {av(i,"Data")} · {av(i,"Importo")} · Data prevista: {av(i,"Data prevista")}</p><Button onClick={() => (__mk(), setCandidato(i))}>Esamina collegamento</Button></div>))}
 <h3>Dati da verificare</h3>
 {problemi.length ? problemi.map((p,i) => (__mk(), <p key={i} className="text-(--mk-danger)">{p}</p>)) : <p>Nessuna incoerenza formale rilevata: resta necessaria la verifica sostanziale.</p>}
 <h3>Controlli aperti registrati</h3>
 {!controlli.length && <p>Nessun controllo registrato.</p>}
 {controlli.map(i => (__mk(), <div key={i} className="border-b border-(--mk-divider) pb-2">{["Controllo","Atto trovato","Data esigibilità","Esito proposto","Motivo","Scadenza controllo","Valutazione responsabile"].map(n => (__mk(), <Field key={n} label={n}>{cv(i,n) || "Non indicato"}</Field>))}</div>))}
 <h3>Proposta: {proposta}</h3><p>{motivo}</p>
 <p>Confrontare suggerimento e controlli con gli atti: non sono prove. La Data prevista non certifica da sola l’esigibilità.</p>
 <p>Mantenere: verificare titolo valido, importo residuo, esigibilità e assenza di pagamenti o incassi già avvenuti. Cancellare: documentare insussistenza, estinzione o altre ragioni ammesse; una scadenza superata non basta.</p>
 <p>Reimputare: verificare obbligazione perfezionata, esercizio di effettiva esigibilità e cronoprogramma aggiornato. {passivo ? "Valutare FPV separatamente: controllare natura e vincoli delle risorse, copertura e presupposti contabili; una prestazione futura non basta." : "Per un residuo attivo il FPV non è un esito diretto: verificare credito, riscossione, eventuale reimputazione e riflessi sulla copertura."}</p>
 <Select label="Valutazione del responsabile" value={esito} options={["Da approfondire","Mantenere","Cancellare","Reimputare","Valutare FPV"]} onChange={setScelta}/>
 <TextArea label="Motivazione e riscontri del responsabile" value={nota} onChange={setNota}/>
 <Button onClick={salva} disabled={!nota.trim() || !Number.isInteger(Number(anno)) || Number(anno)<1900}>Conferma valutazione istruttoria</Button>
 </div>
 {candidato >= 0 && <Dialog title="Confermare il collegamento?" onClose={() => (__mk(), setCandidato(-1))} footer={<><Button variant="secondary" onClick={() => (__mk(), setCandidato(-1))}>Annulla</Button><Button onClick={() => {__mk(); if (a && a.column("Residuo collegato") >= 0) a.setCell(candidato,"Residuo collegato",pratica); setCandidato(-1); }}>Conferma collegamento</Button></>}><p>{av(candidato,"Numero atto")} → {pratica}. La corrispondenza di fornitore e importo è solo un indizio: verificare oggetto e titolo prima di confermare.</p></Dialog>}
 </Drawer>;
}
