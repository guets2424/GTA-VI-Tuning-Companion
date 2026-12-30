import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../../hooks/useOnlineStatus';
export default function OfflineBadge(){const online=useOnlineStatus();return online?null:<span role="status" className="inline-flex items-center gap-1.5 rounded-full bg-app-elevated px-3 py-1 text-xs text-accent"><WifiOff size={15}/> Hors ligne</span>}
