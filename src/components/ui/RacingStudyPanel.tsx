import {datasets} from '../../data';
import {STAT_KEYS} from '../../constants';
import {STAT_LABELS} from '../../utils/catalogue';
import type {Vehicle} from '../../types';
import StatBar from './StatBar';
import PriceTag from './PriceTag';
import RacingAttribution from './RacingAttribution';
export default function RacingStudyPanel({vehicle}:{vehicle:Vehicle}){
 const m=datasets.racing.items.find(r=>r.vehicle_id===vehicle.id);
 const s=datasets.study;const rows=s.items.filter(r=>r.vehicle_id===vehicle.id);
 const kits=s.kit_comparisons.filter(r=>r.vehicle_id===vehicle.id);
 if(!m&&!rows.length)return null;
 return <details className="rounded-2xl border border-app-border bg-app-surface p-4"><summary className="cursor-pointer font-bold">Essais en jeu · Leonida Racing{rows.length?' · '+rows.length+' relevés':''}</summary><div className="mt-3 space-y-3">
  <RacingAttribution/>
  {m&&<div className="space-y-2"><h4 className="font-semibold">Mesures source · origine{Object.values(m.tuned).some(x=>x!==null)?' / entièrement préparé':''}</h4>{STAT_KEYS.map(k=><StatBar key={k} label={STAT_LABELS[k]} base={m.stock[k]} modified={Object.values(m.tuned).some(x=>x!==null)?m.tuned[k]:undefined}/>)}<p className="text-xs text-app-muted">Version individuelle et configuration complète inconnues. Mesures distinctes du catalogue croisé.</p><a className="text-sm underline text-accent" href={m.source} target="_blank" rel="noreferrer">Fiche du véhicule</a></div>}
  {!!rows.length&&<><h4 className="font-semibold">Pièces et prix observés</h4><p className="text-xs text-app-muted">{s.platform} · {s.mode} · {s.period} · versions testées : {s.tested_versions.join(' / ')}. Version exacte par relevé inconnue. Prix hors réductions éventuelles. Les observations ne constituent pas une combinaison compatible et ne sont pas ajoutées au build.</p><a href={s.source} className="text-sm underline text-accent" target="_blank" rel="noreferrer">Étude de tuning</a>
  {rows.map(r=><article key={r.id} className="rounded-xl border border-app-border p-3 space-y-1"><div className="flex justify-between gap-2"><h5 className="font-semibold">{r.name}</h5><PriceTag value={r.price}/></div><p className="text-xs text-app-muted">{r.context}</p><p className="text-xs">{r.availability===false?'Non proposé lors du test':r.availability===true?'Observé lors du test':'Disponibilité inconnue'} · {datasets.shops.items.find(x=>x.id===r.shop_id)?.name??'Atelier inconnu'}</p><div className="flex flex-wrap gap-2 text-xs">{STAT_KEYS.filter(k=>r.deltas[k]!==null).map(k=><span key={k} className={r.deltas[k]!>0?'text-positive':r.deltas[k]!<0?'text-negative':''}>{STAT_LABELS[k]} {r.deltas[k]!>0?'+':''}{r.deltas[k]}</span>)}{r.road_rating_delta!==null&&<span>Road rating {r.road_rating_delta>0?'+':''}{r.road_rating_delta}</span>}</div>{!Object.values(r.deltas).some(x=>x!==null)&&<p className="text-xs text-app-muted">Gains inconnus.</p>}{!!r.market_reference_ids.length&&<p className="text-xs text-app-muted">Même libellé et véhicule dans {r.market_reference_ids.length} référence(s) communautaire(s) ; pas une preuve de même condition ou version.</p>}</article>)}</>}
  {kits.map(k=><article key={k.name} className="rounded-xl border border-app-border p-3 text-sm space-y-1"><h4 className="font-semibold">Kit vs pièces · {k.name}</h4><p>Kit : <PriceTag value={k.kit_price}/></p><p>Pièces de l’essai : <PriceTag value={k.separate_parts_price}/></p><p className="text-accent">Écart : {Math.abs(k.kit_price-k.separate_parts_price).toLocaleString('fr-FR')} GTA$ en faveur {k.kit_price<k.separate_parts_price?'du kit':'des pièces'}</p><p className="text-xs text-app-muted">Comparaison de l’étude uniquement, hors budget actif.</p></article>)}
 </div></details>
}
