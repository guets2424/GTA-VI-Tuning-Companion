import type {ButtonHTMLAttributes} from 'react';
type Props=ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'secondary'};
export default function Button({variant='primary',className='',type='button',...props}:Props){
  return <button type={type} className={`min-h-11 rounded-xl px-4 py-2 font-semibold ${variant==='primary'?'bg-accent text-app-bg':'border border-app-border bg-app-elevated text-app-text'} ${className}`} {...props}/>;
}
