import {formatPrice} from '../../utils/formatters';
export default function PriceTag({value}:{value:number|null}){return <span className="text-accent font-semibold tabular">{formatPrice(value)}</span>}
