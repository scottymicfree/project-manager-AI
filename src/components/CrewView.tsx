import React, { useState, useEffect } from 'react';
import { CrewMember, Project } from '../types';
import { Fingerprint, Play, Square, Trophy, CheckCircle2, AlertTriangle } from 'lucide-react';

interface CrewViewProps {
  crew: CrewMember[];
  onCrewChange: React.Dispatch<React.SetStateAction<CrewMember[]>>;
  projects: Project[];
}

export function CrewView({ crew, onCrewChange, projects }: CrewViewProps) {
  const [clockInProject, setClockInProject] = useState<Record<string, string>>({});
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);

  useEffect(() => {
    setIsGoogleConnected(localStorage.getItem('google_connected') === 'true');
    const handleStorageChange = () => {
       setIsGoogleConnected(localStorage.getItem('google_connected') === 'true');
    };
    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(handleStorageChange, 1000);
    return () => {
       window.removeEventListener('storage', handleStorageChange);
       clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const defaults: Record<string, string> = {};
    crew.forEach(m => {
       if (!clockInProject[m.id]) {
         defaults[m.id] = projects[0]?.id || '';
       }
    });
    setClockInProject(prev => ({...defaults, ...prev}));
  }, [crew, projects]);

  const handleToggleLog = (id: string) => {
    onCrewChange(prev => prev.map(member => {
      if (member.id === id) {
        const isClockingIn = member.status === 'clocked_out';
        const now = new Date();
        const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        let newLogs = [...(member.logs || [])];
        let activeProjectId = member.activeProjectId;

        if (isClockingIn) {
            activeProjectId = clockInProject[id] || projects[0]?.id;
            newLogs.push({
              projectId: activeProjectId,
              clockIn: now.toISOString(),
            });
        } else {
            if (newLogs.length > 0) {
              const lastLog = newLogs[newLogs.length - 1];
              if (!lastLog.clockOut) {
                lastLog.clockOut = now.toISOString();
              }
            }
            activeProjectId = undefined;
        }

        return {
          ...member,
          status: isClockingIn ? 'clocked_in' : 'clocked_out',
          lastLogTime: timeString,
          activeProjectId,
          logs: newLogs
        };
      }
      return member;
    }));
  };

  const recommendations = projects.map(proj => {
    let bestMember = crew[0];
    let maxScore = -1;
    
    crew.forEach(m => {
       const logsOnProject = (m.logs || []).filter(l => l.projectId === proj.id).length;
       const score = m.efficiencyScore + (logsOnProject * 10);
       if (score > maxScore) {
         maxScore = score;
         bestMember = m;
       }
    });

    return {
      project: proj,
      member: bestMember,
      reason: bestMember && (bestMember.logs || []).filter(l => l.projectId === proj.id).length > 0 
        ? `${(bestMember.logs || []).filter(l => l.projectId === proj.id).length} prior logs` 
        : `High base efficiency`
    };
  });

  return (
    <div className="w-full animation-fade-in text-tech-ink flex flex-col gap-6">
      <h2 className="theme-header">Crew & Logs / Field Tracking</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: AI Agent Recommendations */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-tech-panel border border-tech-line p-5 relative shadow-sm">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2 uppercase tracking-wider font-mono">
              <Trophy className="w-4 h-4 text-tech-accent" /> 
              Optimal Deployment
            </h3>
            <p className="text-[13px] text-tech-muted mb-4 leading-relaxed font-sans">
              Lucy AI analyzed past performances and logged shift times for active projects.
            </p>
            <div className="data-grid">
               {isGoogleConnected ? (
                 recommendations.map(rec => (
                   <div key={rec.project.id} className="bg-[#EEECE8] flex justify-between items-center text-xs p-3 mb-1 last:mb-0">
                      <div className="flex flex-col">
                        <span className="font-mono text-tech-ink font-bold truncate max-w-[120px]" title={rec.project.name}>{rec.project.name}</span>
                        <span className="font-mono text-tech-muted text-[9px] uppercase">{rec.reason}</span>
                      </div>
                      <span className="font-bold text-tech-ink pl-2">{rec.member?.name || 'Unassigned'}</span>
                   </div>
                 ))
               ) : (
                 <div className="bg-[#EEECE8] text-center p-6 flex flex-col items-center border border-tech-line border-dashed">
                   <AlertTriangle className="w-6 h-6 text-tech-muted mb-2 opacity-50" />
                   <p className="font-mono text-[10px] text-tech-muted uppercase tracking-wider font-bold">Workspace Account Disabled</p>
                 </div>
               )}
            </div>
            <button 
              disabled={!isGoogleConnected}
              className="mt-4 w-full bg-tech-ink hover:opacity-90 text-tech-panel py-2 text-xs font-mono font-bold transition-all border border-tech-line disabled:opacity-35 disabled:hover:opacity-35 cursor-pointer"
            >
              {isGoogleConnected ? 'Apply AI Schedule' : 'Sync Required'}
            </button>
          </div>

          <div className="bg-tech-panel border border-tech-line p-5 shadow-sm">
             <h3 className="text-[11px] font-bold font-mono text-tech-muted uppercase tracking-widest mb-4 border-b border-[#EEE] pb-2">Offline Sync Status</h3>
             <div className="flex items-center gap-3 text-xs font-sans font-medium text-tech-ink">
               <CheckCircle2 className="w-4 h-4 text-tech-ink" />
               Labor Rates (config/labor_rates.json)
             </div>
             <div className="flex items-center gap-3 text-xs font-sans font-bold text-tech-accent mt-3 animate-pulse">
               <AlertTriangle className="w-4 h-4 text-tech-accent" />
               Local logs queued for remote sync
             </div>
          </div>
        </div>

        {/* Right Column: Crew List */}
        <div className="lg:col-span-2">
          <div className="bg-tech-panel border border-tech-line shadow-sm">
            <div className="p-4 border-b border-tech-line bg-tech-bg flex justify-between items-center">
              <h3 className="font-sans font-bold text-sm">Active Personnel Roster</h3>
              <div className="text-[10px] font-mono bg-tech-ink px-3 py-1 text-tech-panel uppercase">
                Terminal Auth Mode
              </div>
            </div>
            
            <div className="divide-y divide-[#F0F0F0]">
              {crew.map(member => (
                <div key={member.id} className="p-4 flex items-center justify-between hover:bg-tech-hover transition-colors flex-wrap gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#E4E3E0] flex items-center justify-center border border-tech-line">
                      <Fingerprint className="w-5 h-5 text-tech-muted" />
                    </div>
                    <div>
                      <h4 className="font-bold text-tech-ink text-sm font-sans">{member.name}</h4>
                      <p className="text-[11px] text-tech-muted font-mono mt-0.5">{member.role} • {member.specialty}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 md:gap-8 ml-auto">
                     <div className="text-right hidden md:block">
                       <p className="text-[9px] text-tech-muted font-bold uppercase tracking-wider">Efficiency</p>
                       <p className={`font-mono text-sm font-bold ${member.efficiencyScore >= 90 ? 'text-tech-ink' : 'text-tech-accent'}`}>
                         {member.efficiencyScore}%
                       </p>
                     </div>
 
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block w-24">
                        <p className="text-[9px] text-tech-muted font-bold uppercase tracking-wider mb-1">Status</p>
                         <span className={`inline-block w-full text-center py-1 text-[9px] font-mono font-bold uppercase border ${member.status === 'clocked_in' ? 'bg-tech-ink text-tech-panel border-tech-ink' : 'bg-transparent text-tech-muted border-tech-line'}`}>
                          {member.status === 'clocked_in' ? 'Clocked In' : 'Clocked Out'}
                        </span>
                      </div>
                      
                      <div className="flex flex-col items-end gap-1">
                        {member.status === 'clocked_out' ? (
                          <select 
                            value={clockInProject[member.id] || projects[0]?.id || ''}
                            onChange={(e) => setClockInProject(p => ({...p, [member.id]: e.target.value}))}
                            className="bg-tech-bg border border-tech-line text-[10px] font-mono p-1 uppercase max-w-[120px] outline-none cursor-pointer"
                          >
                             {projects.map(p => (
                               <option key={p.id} value={p.id}>{p.name.substring(0, 15)}...</option>
                             ))}
                          </select>
                        ) : (
                          <div className="text-[10px] font-mono text-tech-ink bg-tech-bg px-2 py-1 border border-tech-line max-w-[120px] truncate" title={projects.find(p => p.id === member.activeProjectId)?.name}>
                             📍 {projects.find(p => p.id === member.activeProjectId)?.name || 'Unknown'}
                          </div>
                        )}
                        <button 
                          onClick={() => handleToggleLog(member.id)}
                          className={`w-full h-8 flex items-center justify-center border transition-all cursor-pointer ${
                            member.status === 'clocked_in' 
                            ? 'border-tech-accent bg-tech-accent/10 hover:bg-tech-accent/20 text-tech-accent group' 
                            : 'border-tech-line bg-tech-bg hover:bg-tech-line hover:text-tech-panel text-tech-ink group'
                          }`}
                          title={member.status === 'clocked_in' ? 'Clock Out' : 'Clock In'}
                        >
                          {member.status === 'clocked_in' ? (
                            <>
                               <Square className="w-3 h-3 fill-current group-hover:scale-110 transition-transform mr-1" />
                               <span className="text-[10px] font-mono font-bold uppercase">OUT</span>
                            </>
                          ) : (
                            <>
                               <Play className="w-3 h-3 fill-current group-hover:scale-110 transition-transform mr-1" />
                               <span className="text-[10px] font-mono font-bold uppercase">IN</span>
                            </>
                          )}
                        </button>
                      </div>
 
                    </div>
                  </div>
                </div>
              ))}
            </div>
 
          </div>
        </div>
 
      </div>
    </div>
  );
}
