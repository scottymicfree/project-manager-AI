import React, { useState } from 'react';
import { Project, Claim, CrewMember } from '../types';
import { AlertCircle, CheckCircle2, TrendingUp, Clock, HardHat, Terminal, Loader2 } from 'lucide-react';

interface DashboardViewProps {
  projects: Project[];
  claims: Claim[];
  crew: CrewMember[];
}

export function DashboardView({ projects = [], claims = [], crew = [] }: DashboardViewProps) {
  const activeProjects = projects.filter(p => p.status === 'active');
  const totalBudget = projects.reduce((acc, curr) => acc + curr.budget, 0);
  const totalSpent = projects.reduce((acc, curr) => acc + curr.spent, 0);
  const activeCrewCount = crew.filter(c => c.status === 'clocked_in').length;
  
  // Compiler State
  const [compilerState, setCompilerState] = useState<'idle' | 'running' | 'complete'>('idle');
  const [compilerLogs, setCompilerLogs] = useState<string[]>([]);
  const [compilerProgress, setCompilerProgress] = useState(0);

  const startCompiler = () => {
    setCompilerState('running');
    setCompilerLogs([]);
    setCompilerProgress(0);
    
    const logs = [
      "LogInit: Display: Unreal Engine 5.4.1 Build Tool initialization...",
      "LogInit: Target Project: C:/Projects/SmithRes_Deck.uproject",
      "LogShaderCompilers: Display: Compiling materials & shaders (842 textures cached)...",
      "LogMaterial: Display: Compiled Material /Game/Materials/M_WoodPlanks_Polished",
      "LogGeometry: Display: Building collision meshes for Deck_Footing_CAD...",
      "LogStaticMesh: Display: Cooked StaticMesh /Game/Meshes/SM_RoofHipSupport",
      "LogProject: Display: Rebuilding static lightmass grids...",
      "LogPackage: Display: Compiling offline local coordinate assets...",
      "LogCook: Display: Cook Process Completed Successfully.",
      "LogInit: Display: UE5Editor-Cmd finalized. 3D Projects synced."
    ];

    let currentLogIndex = 0;
    const interval = setInterval(() => {
      setCompilerProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setCompilerState('complete');
          return 100;
        }

        const expectedLogCount = Math.floor((prev / 100) * logs.length) + 1;
        if (currentLogIndex < expectedLogCount && currentLogIndex < logs.length) {
          setCompilerLogs(l => [...l, logs[currentLogIndex]]);
          currentLogIndex++;
        }

        return prev + 10;
      });
    }, 300);
  };

  return (
    <div className="flex flex-col gap-6 w-full animation-fade-in text-tech-ink">
      <h2 className="theme-header">Intelligence Hub / System Overview & Active Task Metrics</h2>

      {/* KPI Cards */}
      <div className="data-grid grid-cols-1 md:grid-cols-4">
        <div className="bg-tech-panel p-5 border border-tech-line shadow-sm">
          <div className="flex justify-between items-start">
            <div>
               <p className="text-[10px] text-tech-muted font-bold tracking-wider uppercase mb-1">Active Projects</p>
               <p className="text-2xl font-mono text-tech-ink font-bold">{activeProjects.length}</p>
            </div>
            <TrendingUp className="w-5 h-5 text-tech-ink" />
          </div>
        </div>
        
        <div className="bg-tech-panel p-5 border border-tech-line shadow-sm">
          <div className="flex justify-between items-start">
            <div>
               <p className="text-[10px] text-tech-muted font-bold tracking-wider uppercase mb-1">Crew On-site</p>
               <p className="text-2xl font-mono text-tech-ink font-bold">{activeCrewCount}</p>
            </div>
            <HardHat className="w-5 h-5 text-tech-ink" />
          </div>
        </div>

        <div className="bg-tech-panel p-5 border border-tech-line shadow-sm">
          <div className="flex justify-between items-start">
            <div>
               <p className="text-[10px] text-tech-muted font-bold tracking-wider uppercase mb-1">Est. Claims Value</p>
               <p className="text-2xl font-mono text-tech-ink font-bold">${(claims.reduce((acc, curr) => acc + curr.estimatedCost, 0)).toLocaleString()}</p>
            </div>
            <CheckCircle2 className="w-5 h-5 text-tech-ink" />
          </div>
        </div>

        <div className="bg-tech-panel p-5 border border-tech-line shadow-sm">
          <div className="flex justify-between items-start">
            <div>
               <p className="text-[10px] text-tech-muted font-bold tracking-wider uppercase mb-1">Offline Fallback</p>
               <p className="text-lg font-mono text-tech-accent mt-1 font-bold">READY</p>
            </div>
            <AlertCircle className="w-5 h-5 text-tech-accent" />
          </div>
        </div>
      </div>

      <div className="data-grid grid-cols-1 lg:grid-cols-2">
        {/* Urgent Actions */}
        <div className="bg-tech-panel p-0 flex flex-col border border-tech-line shadow-sm">
          <div className="p-4 border-b border-tech-line bg-[#EEECE8] flex items-center gap-2">
            <Clock className="w-4 h-4 text-tech-accent animate-pulse" />
            <h3 className="font-bold font-sans text-sm">Pending Estimator Auditing</h3>
          </div>
          <div className="p-0 max-h-[300px] overflow-y-auto scrollbar-thin">
            {claims.filter(c => c.status === 'validating' || !c.xactimateAligned).map(claim => (
              <div key={claim.id} className="flex justify-between items-center p-4 border-b border-[#F0F0F0] hover:bg-tech-hover transition-colors">
                <div>
                  <p className="font-bold text-tech-ink text-sm">{claim.policyNumber}</p>
                  <p className="text-[10px] text-tech-muted font-bold uppercase tracking-wider mt-1">
                    {claim.xactimateAligned ? "Validation Pending" : "Discrepancy Detected"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-tech-accent">${claim.estimatedCost.toLocaleString()}</span>
                </div>
              </div>
            ))}
            {claims.filter(c => c.status === 'validating' || !c.xactimateAligned).length === 0 && (
              <div className="p-8 text-center text-xs font-mono text-tech-muted uppercase font-bold">
                 All claims fully audited and aligned.
              </div>
            )}
          </div>
        </div>

        {/* AI Recommendations & Compiler */}
        <div className="bg-tech-panel p-0 flex flex-col border border-tech-line shadow-sm">
          <div className="p-4 border-b border-tech-line bg-[#EEECE8]">
            <h3 className="font-bold font-sans text-sm flex items-center gap-2">🤖 Lucy Insights</h3>
          </div>
          <div className="p-4 space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-sm p-4 border border-tech-line bg-[#EEECE8] shadow-sm">
                <span className="text-tech-ink font-bold font-mono uppercase text-[10px] tracking-wider block mb-2 border-b border-[#D0D0D0] pb-1">Crew Optimization</span>
                Based on recent log times, Assigning <strong className="font-mono bg-tech-panel px-1 border border-tech-line">Sarah Jenkins (Electrician, 98% eff)</strong> to Project P-102 (Commercial Fire Damage) will reduce estimated completion time by 1.2 days.
              </div>
              
              <div className="text-sm p-4 border border-tech-line bg-[#E4E3E0] shadow-sm">
                <span className="text-tech-ink font-bold font-mono uppercase text-[10px] tracking-wider block mb-2 border-b border-[#D0D0D0] pb-1">Unreal 3D Model</span>
                Update required for P-101. Structural plans modified on 2026-05-18. Would you like to spawn a background UE5 build?
                
                {compilerState === 'idle' && (
                  <button 
                    onClick={startCompiler}
                    className="mt-4 w-full py-2.5 bg-tech-ink text-tech-panel text-[11px] font-bold font-mono uppercase hover:opacity-90 transition-opacity border border-tech-line flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Terminal className="w-4 h-4" />
                    Run `UE5Editor-Cmd` (Background)
                  </button>
                )}

                {/* Compiler Log console overlay */}
                {compilerState !== 'idle' && (
                  <div className="bg-[#141414] text-[#00FF66] font-mono text-[10px] p-3 mt-3 border border-tech-line shadow-inner max-h-[160px] overflow-y-auto rounded-sm scrollbar-thin">
                    <div className="flex justify-between items-center text-[8px] text-[#00FF66]/60 border-b border-[#00FF66]/20 pb-1.5 mb-1.5 font-bold">
                      <span className="flex items-center gap-1.5">
                        {compilerState === 'running' && <Loader2 className="w-3 h-3 animate-spin text-tech-accent" />}
                        UNREAL ENGINE COMPILER
                      </span>
                      <span>{compilerProgress}% COMPLETE</span>
                    </div>
                    <div className="space-y-1">
                      {compilerLogs.map((log, idx) => (
                        <div key={idx} className="leading-tight">&gt; {log}</div>
                      ))}
                    </div>
                    {compilerState === 'complete' && (
                      <div className="text-center text-[10px] mt-2.5 py-1 bg-[#00FF66]/10 text-[#00FF66] border border-[#00FF66]/20 font-bold uppercase">
                        ✓ UE5 BUILD COMPLETED SUCCESSFULLY
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
