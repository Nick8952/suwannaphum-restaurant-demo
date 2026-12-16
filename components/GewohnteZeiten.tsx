import type { Oeffnungszeiten, Texte } from "@/lib/content/modell";
import { kuechenschluss, zeitenText, zeitenZeilen } from "@/lib/content/zeit";

/**
 * Der gewohnte Wochenplan als ruhige Liste (gleiche Tage zusammengefasst, Küchenschluss je Zeile), für Hinweise mit
 * «oeffnungszeitenZeigen» im Popup und auf der Startseite. Ohne Hervorhebung des heutigen Tages: Der Hinweis erscheint gerade
 * dann, wenn heute nicht der gewohnte Plan gilt.
 */
export function GewohnteZeiten({ oeffnungszeiten, texte: t }: { oeffnungszeiten: Pick<Oeffnungszeiten, "tage">; texte: Pick<Texte["ui"], "geschlossen" | "uhr" | "kuecheBis"> }) {
  return (
    <ul className="zeiten gewohnte-zeiten">
      {zeitenZeilen(oeffnungszeiten).map((z) => {
        const kueche = kuechenschluss(z.zeiten);
        return (
          <li key={z.tage}>
            <span>{z.tage}</span>
            <span>
              {zeitenText(z.zeiten, t.geschlossen, t.uhr)}
              {kueche.length ? <span className="kueche">{t.kuecheBis} {kueche.join(` ${t.uhr} und `)} {t.uhr}</span> : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
