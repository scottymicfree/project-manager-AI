import React, { useState } from 'react';
import { Settings, Lock, CheckCircle2, User, KeyRound } from 'lucide-react';

export function SettingsView() {
  const [googleEmail, setGoogleEmail] = useState('');
  const [isGoogleConnecting, setIsGoogleConnecting] = useState(false);
  const [isGoogleConnected, setIsGoogleConnected] = useState(() => {
    return localStorage.getItem('google_connected') === 'true';
  });
  const [connectedGoogleEmail, setConnectedGoogleEmail] = useState(() => {
    return localStorage.getItem('google_email') || '';
  });

  const [xactimateEmail, setXactimateEmail] = useState('');
  const [xactimatePassword, setXactimatePassword] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(() => {
    return localStorage.getItem('xactimate_connected') === 'true';
  });
  const [connectedEmail, setConnectedEmail] = useState(() => {
    return localStorage.getItem('xactimate_email') || '';
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!xactimateEmail || !xactimatePassword) return;
    
    setIsConnecting(true);
    // Simulate API connection to Xactimate
    setTimeout(() => {
      setIsConnecting(false);
      setIsConnected(true);
      setConnectedEmail(xactimateEmail);
      localStorage.setItem('xactimate_connected', 'true');
      localStorage.setItem('xactimate_email', xactimateEmail);
      setXactimatePassword('');
    }, 1500);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setConnectedEmail('');
    localStorage.removeItem('xactimate_connected');
    localStorage.removeItem('xactimate_email');
  };

  const handleGoogleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleEmail) return;
    
    setIsGoogleConnecting(true);
    // Simulate API connection to Google Account
    setTimeout(() => {
      setIsGoogleConnecting(false);
      setIsGoogleConnected(true);
      setConnectedGoogleEmail(googleEmail);
      localStorage.setItem('google_connected', 'true');
      localStorage.setItem('google_email', googleEmail);
    }, 1500);
  };

  const handleGoogleDisconnect = () => {
    setIsGoogleConnected(false);
    setConnectedGoogleEmail('');
    localStorage.removeItem('google_connected');
    localStorage.removeItem('google_email');
  };

  const [eagleViewEmail, setEagleViewEmail] = useState('');
  const [eagleViewPassword, setEagleViewPassword] = useState('');
  const [isEagleViewConnecting, setIsEagleViewConnecting] = useState(false);
  const [isEagleViewConnected, setIsEagleViewConnected] = useState(() => {
    return localStorage.getItem('eagleview_connected') === 'true';
  });
  const [connectedEagleViewEmail, setConnectedEagleViewEmail] = useState(() => {
    return localStorage.getItem('eagleview_email') || '';
  });

  const handleEagleViewLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eagleViewEmail || !eagleViewPassword) return;
    
    setIsEagleViewConnecting(true);
    // Simulate API connection to EagleView
    setTimeout(() => {
      setIsEagleViewConnecting(false);
      setIsEagleViewConnected(true);
      setConnectedEagleViewEmail(eagleViewEmail);
      localStorage.setItem('eagleview_connected', 'true');
      localStorage.setItem('eagleview_email', eagleViewEmail);
      setEagleViewPassword('');
    }, 1500);
  };

  const handleEagleViewDisconnect = () => {
    setIsEagleViewConnected(false);
    setConnectedEagleViewEmail('');
    localStorage.removeItem('eagleview_connected');
    localStorage.removeItem('eagleview_email');
  };

  return (
    <div className="w-full animation-fade-in text-tech-ink flex flex-col gap-6">
      <h2 className="theme-header">System Settings / Integrations</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-tech-panel p-6 border border-tech-line flex flex-col gap-4">
           <div className="border-b border-tech-line pb-4 mb-2">
             <h3 className="font-bold font-sans text-lg flex items-center gap-2">
                <Settings className="w-5 h-5 text-tech-muted" />
                Offline Data Configuration
             </h3>
             <p className="text-[12px] leading-relaxed mt-2 font-sans text-tech-muted">
                LucyBuild is designed to operate seamlessly without cellular or internet access. Settings configured here dictate how the local database merges when connection is restored.
             </p>
           </div>
           
           <div className="data-grid w-full">
              <div className="bg-tech-panel flex justify-between items-center p-3">
                 <span className="text-[10px] uppercase text-tech-muted font-bold tracking-wider">Device Target:</span>
                 <span className="data-value">Local Manager</span>
              </div>
              <div className="bg-tech-panel flex justify-between items-center p-3">
                 <span className="text-[10px] uppercase text-tech-muted font-bold tracking-wider">UE5 Engine Path:</span>
                 <span className="data-value text-tech-muted">C:\Program Files\Epic</span>
              </div>
              <div className="bg-tech-panel flex justify-between items-center p-3">
                 <span className="text-[10px] uppercase text-tech-muted font-bold tracking-wider">Subscription:</span>
                 <span className="data-value text-tech-accent">Pro Active</span>
              </div>
           </div>
        </div>

        {/* Xactimate Integration Panel */}
        <div className="bg-tech-panel p-6 border border-tech-line flex flex-col gap-4">
           <div className="border-b border-tech-line pb-4 mb-2">
             <h3 className="font-bold font-sans text-lg flex items-center gap-2">
                <Lock className="w-5 h-5 text-tech-muted" />
                Xactimate Account
             </h3>
             <p className="text-[12px] leading-relaxed mt-2 font-sans text-tech-muted">
                Connect your Xactimate account to securely sync local pricing lists, claims estimates, and building codes.
             </p>
           </div>

           {isConnected ? (
             <div className="flex flex-col gap-4 bg-tech-bg border border-tech-line p-5">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-tech-accent" />
                  <div>
                    <div className="font-bold text-sm">Connected to Xactimate</div>
                    <div className="text-[11px] font-mono text-tech-muted uppercase">{connectedEmail}</div>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-tech-muted bg-[#EEECE8] p-2 border border-tech-line">
                   Status: Syncing local changes to cloud when online.
                </div>
                <button 
                  onClick={handleDisconnect}
                  className="w-full bg-transparent border border-tech-line text-tech-ink hover:bg-tech-hover py-2 text-xs font-mono font-bold transition-all"
                >
                  Disconnect Account
                </button>
             </div>
           ) : (
             <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold font-mono tracking-wider uppercase text-tech-muted">XactNet Address / Email</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tech-muted" />
                    <input 
                      type="text" 
                      required
                      value={xactimateEmail}
                      onChange={(e) => setXactimateEmail(e.target.value)}
                      className="w-full bg-tech-bg border border-tech-line p-2 pl-9 text-sm outline-none font-mono text-tech-ink focus:border-tech-ink transition-colors"
                      placeholder="user@xactware.com"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold font-mono tracking-wider uppercase text-tech-muted">Password</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tech-muted" />
                    <input 
                      type="password" 
                      required
                      value={xactimatePassword}
                      onChange={(e) => setXactimatePassword(e.target.value)}
                      className="w-full bg-tech-bg border border-tech-line p-2 pl-9 text-sm outline-none font-mono text-tech-ink focus:border-tech-ink transition-colors"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  disabled={isConnecting}
                  className="mt-2 w-full bg-tech-ink hover:opacity-90 text-tech-panel py-2.5 text-xs font-mono font-bold transition-all border border-tech-line disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isConnecting ? (
                     <>
                        <div className="w-3 h-3 border-2 border-tech-panel border-t-transparent rounded-full animate-spin"></div>
                        Connecting...
                     </>
                  ) : (
                    'Login (Simulation)'
                  )}
                </button>
             </form>
           )}
        </div>

        {/* EagleView Integration Panel */}
        <div className="bg-tech-panel p-6 border border-tech-line flex flex-col gap-4">
           <div className="border-b border-tech-line pb-4 mb-2">
             <h3 className="font-bold font-sans text-lg flex items-center gap-2">
                <Lock className="w-5 h-5 text-tech-muted" />
                EagleView Account
             </h3>
             <p className="text-[12px] leading-relaxed mt-2 font-sans text-tech-muted">
                Connect your EagleView account to automatically import high-resolution aerial roof measurements and 3D models.
             </p>
           </div>

           {isEagleViewConnected ? (
             <div className="flex flex-col gap-4 bg-tech-bg border border-tech-line p-5">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-tech-accent" />
                  <div>
                    <div className="font-bold text-sm">Connected to EagleView</div>
                    <div className="text-[11px] font-mono text-tech-muted uppercase">{connectedEagleViewEmail}</div>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-tech-muted bg-[#EEECE8] p-2 border border-tech-line">
                   Status: Receiving authenticated aerial imports.
                </div>
                <button 
                  onClick={handleEagleViewDisconnect}
                  className="w-full bg-transparent border border-tech-line text-tech-ink hover:bg-tech-hover py-2 text-xs font-mono font-bold transition-all"
                >
                  Disconnect Account
                </button>
             </div>
           ) : (
             <form onSubmit={handleEagleViewLogin} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold font-mono tracking-wider uppercase text-tech-muted">EagleView User / Email</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tech-muted" />
                    <input 
                      type="text" 
                      required
                      value={eagleViewEmail}
                      onChange={(e) => setEagleViewEmail(e.target.value)}
                      className="w-full bg-tech-bg border border-tech-line p-2 pl-9 text-sm outline-none font-mono text-tech-ink focus:border-tech-ink transition-colors"
                      placeholder="user@construction.com"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold font-mono tracking-wider uppercase text-tech-muted">Password</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tech-muted" />
                    <input 
                      type="password" 
                      required
                      value={eagleViewPassword}
                      onChange={(e) => setEagleViewPassword(e.target.value)}
                      className="w-full bg-tech-bg border border-tech-line p-2 pl-9 text-sm outline-none font-mono text-tech-ink focus:border-tech-ink transition-colors"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  disabled={isEagleViewConnecting}
                  className="mt-2 w-full bg-tech-ink hover:opacity-90 text-tech-panel py-2.5 text-xs font-mono font-bold transition-all border border-tech-line disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isEagleViewConnecting ? (
                     <>
                        <div className="w-3 h-3 border-2 border-tech-panel border-t-transparent rounded-full animate-spin"></div>
                        Connecting...
                     </>
                  ) : (
                    'Login (Simulation)'
                  )}
                </button>
             </form>
           )}
        </div>

        {/* Google Workspace / Account Setup Panel */}
        <div className="bg-tech-panel p-6 border border-tech-line flex flex-col gap-4 md:col-span-2 xl:col-span-1">
           <div className="border-b border-tech-line pb-4 mb-2">
             <h3 className="font-bold font-sans text-lg flex items-center gap-2">
                <Lock className="w-5 h-5 text-tech-muted" />
                Google Workspace Integrations
             </h3>
             <p className="text-[12px] leading-relaxed mt-2 font-sans text-tech-muted">
                Connect your Google Account to enable live synchronized Calendar updates and unlock local Gemini Intelligence engines.
             </p>
           </div>

           {isGoogleConnected ? (
             <div className="flex flex-col gap-4 bg-tech-bg border border-tech-line p-5">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-tech-accent" />
                  <div>
                    <div className="font-bold text-sm">Connected to Workspace</div>
                    <div className="text-[11px] font-mono text-tech-muted uppercase">{connectedGoogleEmail}</div>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-tech-ink font-bold bg-[#E6F4EA] p-2 border border-[#BCE4C8]">
                   Status: Gemini Intelligence Unlocked (Local Template Dev Mode)
                </div>
                <button 
                  onClick={handleGoogleDisconnect}
                  className="w-full bg-transparent border border-tech-line text-tech-ink hover:bg-tech-hover py-2 text-xs font-mono font-bold transition-all"
                >
                  Disconnect Account
                </button>
             </div>
           ) : (
             <form onSubmit={handleGoogleLogin} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold font-mono tracking-wider uppercase text-tech-muted">Google Account Email</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tech-muted" />
                    <input 
                      type="email" 
                      required
                      value={googleEmail}
                      onChange={(e) => setGoogleEmail(e.target.value)}
                      className="w-full bg-tech-bg border border-tech-line p-2 pl-9 text-sm outline-none font-mono text-tech-ink focus:border-tech-ink transition-colors"
                      placeholder="user@gmail.com"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  disabled={isGoogleConnecting}
                  className="mt-2 w-full bg-tech-ink hover:opacity-90 text-tech-panel py-2.5 text-xs font-mono font-bold transition-all border border-tech-line disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isGoogleConnecting ? (
                     <>
                        <div className="w-3 h-3 border-2 border-tech-panel border-t-transparent rounded-full animate-spin"></div>
                        Connecting...
                     </>
                  ) : (
                    'Authenticate (Simulation)'
                  )}
                </button>
             </form>
           )}
        </div>
      </div>
    </div>
  );
}
