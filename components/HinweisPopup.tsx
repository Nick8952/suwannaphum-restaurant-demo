"use client";

import { useEffect, useId, useRef, useState } from "react";
import { XIcon } from "@phosphor-icons/react/dist/ssr";
import type { Hinweis, Oeffnungszeiten, Texte } from "@/lib/content/modell";
import { hinweisAktiv, lokal } from "@/lib/content/zeit";
import { useJetzt } from "@/lib/uhr";
import { GewohnteZeiten } from "./GewohnteZeiten";

/**
 * Popup mit den aktuell gültigen befristeten Hinweisen (Betriebsferien, Sonderöffnungszeiten, Mitteilungen), sobald jemand die
 * Website öffnet. Dieselben Hinweise stehen zusätzlich auf der Startseite (`Hinweise`).
 *
 * - Erscheint nur im Browser (die Uhr ist beim Build und während der Hydration null) und nur, solange ein Hinweis nach dem
 *   heutigen Datum in Europe/Zurich aktiv ist. Ist das Anzeigefenster vorbei, erscheint nichts mehr, auch in einem alten Build.
 * - Speichert nichts im Browser (Datenschutzerklärung: «speichert nichts»). Weil die Komponente im Layout sitzt, bleibt sie beim
 *   Seitenwechsel bestehen: nach dem Schliessen kommt der Popup erst beim nächsten Besuch oder Neuladen wieder.
 * - Natives <dialog>: Fokus bleibt im Dialog, Escape und Klick auf den abgedunkelten Hintergrund schliessen. Steht im Layout als
 *   erstes Element im <body> (vor «Zum Inhalt springen»): Nach dem Schliessen beginnt die Tastaturnavigation so wieder oben.
 */
export function HinweisPopup({ hinweise, buildDatum, titel, schliessen, oeffnungszeiten, texte }: { hinweise: Hinweis[]; buildDatum: string; titel: string; schliessen: string; oeffnungszeiten: Pick<Oeffnungszeiten, "tage">; texte: Texte["ui"] }) {
  const jetzt = useJetzt();
  const [zu, setZu] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const titelRef = useRef<HTMLParagraphElement>(null);
  const id = useId();
  const liste = hinweise.filter((h) => h.anzeigenBis >= buildDatum);
  const datum = jetzt ? lokal(jetzt).datum : null;
  const aktive = datum ? liste.filter((h) => hinweisAktiv(h, datum)) : [];
  const zeigen = aktive.length > 0 && !zu;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (zeigen && !d.open) {
      d.showModal();
      // Fokus auf den Titel oben statt auf «Schliessen» am Ende: sonst scrollt ein langer Popup auf dem Handy gleich nach unten.
      titelRef.current?.focus({ preventScroll: true });
      d.scrollTop = 0;
    }
    if (!zeigen && d.open) d.close();
  }, [zeigen]);

  if (!liste.length) return null;
  return (
    <dialog
      ref={ref}
      className="hinweis-popup"
      aria-labelledby={`${id}-titel`}
      onClose={() => setZu(true)}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
    >
      <div className="hinweis-popup-kopf">
        <p ref={titelRef} id={`${id}-titel`} className="titel-3" tabIndex={-1}>{titel}</p>
      </div>
      <ul className="hinweis-popup-liste">
        {aktive.map((h) => (
          <li key={h._key}>
            <span className={`punkt ${h.art === "betriebsferien" ? "zu" : h.art === "sonderoeffnungszeiten" || h.oeffnungszeitenZeigen ? "offen" : ""}`} aria-hidden="true" />
            <div>
              <p className="hinweis-popup-titel">{h.titel}</p>
              <p className="klein mt-1 text-tinte-2">{h.text}</p>
              {h.oeffnungszeitenZeigen ? <GewohnteZeiten oeffnungszeiten={oeffnungszeiten} texte={texte} /> : null}
            </div>
          </li>
        ))}
      </ul>
      <form method="dialog" className="hinweis-popup-fuss">
        <button type="submit" className="knopf knopf-primaer">
          <XIcon size={18} weight="bold" aria-hidden="true" />
          {schliessen}
        </button>
      </form>
    </dialog>
  );
}
