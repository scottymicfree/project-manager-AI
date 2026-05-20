import React from 'react';
import { LayoutDashboard, HardHat, FileSignature, FolderKanban, Settings, MapPin, Image as ImageIcon, Calendar, Bot } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const [googleUser, setGoogleUser] = React.useState<null | string>(() => {
    return localStorage.getItem('google_connected') === 'true'
      ? (localStorage.getItem('google_email') || 'Construction M.')
      : null;
  });

  React.useEffect(() => {
    const handleStorageChange = () => {
      const isConnected = localStorage.getItem('google_connected') === 'true';
      if (isConnected) {
        setGoogleUser(localStorage.getItem('google_email') || 'Construction M.');
      } else {
        setGoogleUser(null);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(handleStorageChange, 1000);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const handleGoogleSignIn = () => {
    localStorage.setItem('google_connected', 'true');
    localStorage.setItem('google_email', 'user@gmail.com');
    setGoogleUser('user@gmail.com');
    // Dispatch storage event manually for same-document listeners
    window.dispatchEvent(new Event('storage'));
  };

  const handleGoogleSignOut = () => {
    localStorage.removeItem('google_connected');
    localStorage.removeItem('google_email');
    setGoogleUser(null);
    window.dispatchEvent(new Event('storage'));
  };

  const navItems = [
    { id: 'dashboard', label: 'Project Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: '3D Unreal Model', icon: FolderKanban },
    { id: 'calendar', label: 'Real-Time Schedule', icon: Calendar },
    { id: 'chat', label: 'AI Project Manager', icon: Bot },
    { id: 'map', label: 'Map Bridge & Search', icon: MapPin },
    { id: 'photos', label: 'Media & Import', icon: ImageIcon },
    { id: 'claims', label: 'Cost & Estimates', icon: FileSignature },
    { id: 'crew', label: 'Daily Crew Logs', icon: HardHat },
    { id: 'settings', label: 'Settings (Offline Cache)', icon: Settings },
  ] as const;

  return (
    <div className="w-60 bg-[#F9F9F8] text-tech-ink flex flex-col h-full shrink-0">
      <div className="p-5 flex items-center gap-3 border-b border-tech-line bg-tech-panel h-[60px]">
        <div className="font-mono font-bold tracking-tighter text-lg">
          LUCY_BUILD v1.0.4
        </div>
      </div>
      
      <nav className="flex-1 py-5 flex flex-col gap-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as ViewState)}
              className={`flex items-center gap-2.5 px-5 py-2.5 transition-colors font-sans text-[13px] font-medium border-l-4 ${
                isActive 
                  ? 'border-tech-accent bg-tech-panel text-tech-ink' 
                  : 'border-transparent text-tech-ink hover:bg-tech-hover'
              }`}
            >
              <Icon className="w-4 h-4 stroke-[2px]" />
              {item.label}
            </button>
          );
        })}
      </nav>
      
      <div className="p-5 border-t border-tech-line space-y-4 bg-[#F9F9F8]">
        {/* Google Sign-in Optional */}
        {!googleUser ? (
          <button 
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-2 bg-tech-panel border border-tech-line py-2 hover:bg-tech-hover transition-colors font-sans text-xs font-bold"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Sign in (Optional)
          </button>
        ) : (
          <div className="w-full flex items-center justify-between bg-tech-panel border border-tech-line p-2">
            <div className="flex items-center gap-2">
               <div className="w-6 h-6 bg-tech-accent text-tech-panel flex items-center justify-center font-bold text-xs">C</div>
               <div className="font-sans text-[11px] font-bold truncate max-w-[100px]">{googleUser}</div>
            </div>
            <button onClick={handleGoogleSignOut} className="text-[10px] font-mono text-tech-muted hover:text-tech-ink underline uppercase shrink-0">Exit</button>
          </div>
        )}

        <div className="flex items-center gap-2 pt-2 border-t border-tech-line/50">
          <div className="w-2 h-2 bg-tech-accent animate-pulse"></div>
          <span className="text-xs font-mono text-tech-ink font-bold">System Online</span>
        </div>
        <div className="bg-tech-panel p-3 text-[11px] font-mono text-tech-ink border border-tech-line">
          <p>Local DB: <span className="text-tech-accent font-bold">Synced</span></p>
          <p>Unreal Engine: <span className="text-tech-muted">Standby</span></p>
        </div>
      </div>
    </div>
  );
}
