export const formatPrice = (value:number|null) => value===null?'Prix inconnu':new Intl.NumberFormat('fr-FR').format(value)+' GTA$';
