import type {GameEdition} from '../../utils/compatibility';
import {isEdition} from '../../utils/compatibility';
export default function EditionSelect({value,onChange}:{value:GameEdition;onChange:(value:GameEdition)=>void}){
 return <label className="block text-sm text-app-muted">Édition du jeu<select aria-label="Édition du jeu" className="mt-1 min-h-11 w-full rounded-xl border border-app-border bg-app-surface px-3 text-app-text" value={value} onChange={e=>{if(isEdition(e.target.value))onChange(e.target.value)}}><option value="all">Non précisée · tous les ateliers</option><option value="standard">Standard · masquer les exclusivités confirmées</option><option value="ultimate">Ultimate</option></select></label>;
}
