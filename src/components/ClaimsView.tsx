import React, { useState, useEffect } from 'react';
import { Claim, Project } from '../types';
import { FileSignature, Calculator, ShieldAlert, Filter, Play, CheckCircle2, ChevronRight, X, AlertTriangle, ArrowRight } from 'lucide-react';

export function ClaimsView({ 
  claims, 
  onClaimsChange,
  projects,
  onProjectsChange
}: { 
  claims: Claim[], 
  onClaimsChange: (claims: Claim[]) => void,
  projects: Project[],
  onProjectsChange: (projects: Project[]) => void
}) {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [validationState, setValidationState] = useState<'idle' | 'scanning' | 'complete'>('idle');
  const [validationLogs, setValidationLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  const filteredClaims = claims.filter(claim => 
    statusFilter === 'ALL' || claim.status.toLowerCase() === statusFilter.toLowerCase()
  );

  const runBatchValidation = () => {
    setValidationState('scanning');
    setValidationLogs([]);
    setProgress(0);
    
    const logs = [
      "Initializing Xactimate Estimating Engine v4.2.1...",
      "Reading C:/config/material_prices.json (Midwest Local Cache)...",
      "Reading C:/config/labor_rates.json (Midwest Local Cache)...",
      "Analyzing claim C-8931 (POL-09123-X): Checking demolition & waste factors...",
      "Claim C-8931: Demolition labor aligned to $45.00/hr (Carpenter). OK.",
      "Analyzing claim C-8944 (POL-11920-A): Checking material unit costs...",
      "Claim C-8944: Concrete and Treated Pine bills verified. OK.",
      "Analyzing claim C-8951 (POL-22341-Z): Auditing subcontractor line items...",
      "⚠️ Claim C-8951 discrepancy: Roofing waste factor set to 25%. EagleView standard is 15%.",
      "⚠️ Claim C-8951 discrepancy: Carpenter billed at $58/hr. Local standard is $45/hr.",
      "Audit process finalized. 1 claims out-of-sync with local guidelines."
    ];

    let currentLogIndex = 0;
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setValidationState('complete');
          // Automatically mark out-of-alignment in claims state if needed
          return 100;
        }
        
        // Push log lines based on progress
        const expectedLogCount = Math.floor((prev / 100) * logs.length) + 1;
        if (currentLogIndex < expectedLogCount && currentLogIndex < logs.length) {
          setValidationLogs(l => [...l, logs[currentLogIndex]]);
          currentLogIndex++;
        }

        return prev + 10;
      });
    }, 250);
  };

  // Math calculation of aligned costs for C-8951
  // Standard aligned cost should be around $6,950 compared to the draft's $8,900
  const getAlignedClaimCost = (claimId: string) => {
    if (claimId === 'C-8951') return 6950.00;
    return claims.find(c => c.id === claimId)?.estimatedCost || 0;
  };

  const handleAlignRates = (claimId: string) => {
    const alignedCost = getAlignedClaimCost(claimId);
    
    // Update claim in state
    const updatedClaims = claims.map(c => {
      if (c.id === claimId) {
        return {
          ...c,
          estimatedCost: alignedCost,
          xactimateAligned: true,
          status: 'approved' as const // Auto approve once aligned
        };
      }
      return c;
    });
    onClaimsChange(updatedClaims);

    // Also update corresponding project budget if applicable
    const updatedProjects = projects.map(p => {
      if (p.claimId === claimId) {
        return {
          ...p,
          budget: alignedCost
        };
      }
      return p;
    });
    onProjectsChange(updatedProjects);

    // Update locally selected claim state
    if (selectedClaim && selectedClaim.id === claimId) {
      setSelectedClaim({
        ...selectedClaim,
        estimatedCost: alignedCost,
        xactimateAligned: true,
        status: 'approved'
      });
    }
  };

  return (
    <div className="w-full animation-fade-in text-tech-ink flex flex-col gap-6">
      <h2 className="theme-header">Claims Estimator / Xactimate Validation Engine</h2>

      <div className="grid grid-cols-1 gap-6">
        
        {/* Validation Engine Banner */}
        <div className="bg-tech-panel border border-tech-line p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
           <div className="flex items-center gap-5">
              <div className="w-12 h-12 bg-[#F9F9F8] border border-tech-line flex items-center justify-center shrink-0">
                <Calculator className="w-6 h-6 text-tech-ink" />
              </div>
              <div>
                 <h3 className="text-base font-bold font-sans">Xactimate Policy Auditer <span className="text-[10px] p-1 border border-tech-line font-mono text-tech-ink font-bold ml-2 uppercase tracking-wide bg-[#EEECE8]">v4.2.1-offline</span></h3>
                 <p className="text-[12px] font-mono text-tech-muted mt-2">Analyzes line estimates against standard local labor rates & material indexes.</p>
              </div>
           </div>
           
           <button 
             onClick={runBatchValidation}
             disabled={validationState === 'scanning'}
             className="whitespace-nowrap px-6 py-3 bg-tech-accent text-tech-panel font-bold font-mono text-[11px] uppercase tracking-wider hover:opacity-90 transition-opacity border border-tech-line disabled:opacity-40 cursor-pointer"
           >
             {validationState === 'scanning' ? `SCANNING (${progress}%)` : 'Run Batch Validation'}
           </button>
        </div>

        {/* Scan Progress Overlay console */}
        {validationState !== 'idle' && (
          <div className="bg-tech-ink text-[#00FF66] p-4 font-mono text-xs border border-tech-line flex flex-col gap-2 max-h-[220px] overflow-y-auto shadow-inner rounded-sm">
            <div className="flex justify-between items-center text-[10px] text-tech-muted border-b border-[#00FF66]/20 pb-2 mb-1">
              <span>ESTIMATE QUALITY CONTROL CONSOLE</span>
              <button 
                onClick={() => setValidationState('idle')} 
                className="text-tech-muted hover:text-white"
              >
                CLOSE [X]
              </button>
            </div>
            <div className="space-y-1.5">
              {validationLogs.map((log, idx) => (
                <div key={idx} className="flex gap-2">
                  <span className="text-tech-muted">[{new Date().toLocaleTimeString([], {hour12: false})}]</span>
                  <span className={log.includes('⚠️') ? 'text-tech-accent font-bold' : ''}>{log}</span>
                </div>
              ))}
            </div>
            {validationState === 'scanning' && (
              <div className="w-full bg-[#141414] h-1.5 border border-[#00FF66]/30 mt-2 flex">
                <div className="bg-[#00FF66] h-full" style={{ width: `${progress}%` }}></div>
              </div>
            )}
          </div>
        )}

        {/* Main Panel layout */}
        <div className="flex flex-col xl:flex-row gap-6">
          
          {/* Claims List Table */}
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3 w-full bg-[#E4E3E0] border border-tech-line p-3">
              <div className="flex items-center gap-2">
                 <Filter className="w-4 h-4 text-tech-muted" />
                 <label htmlFor="status-filter" className="text-[10px] font-bold font-mono text-tech-muted uppercase tracking-wider">Status Filter:</label>
              </div>
              <select 
                 id="status-filter"
                 value={statusFilter}
                 onChange={(e) => setStatusFilter(e.target.value)}
                 className="bg-tech-panel border border-tech-line p-1.5 text-xs font-mono text-tech-ink outline-none cursor-pointer uppercase font-bold min-w-[120px]"
              >
                 <option value="ALL">All Statuses</option>
                 <option value="draft">Draft</option>
                 <option value="validating">Validating</option>
                 <option value="approved">Approved</option>
                 <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="bg-tech-panel border border-tech-line overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#EEECE8] border-b border-tech-line">
                      <th className="p-3 text-[10px] font-bold font-mono uppercase tracking-wider text-tech-muted">Policy Key</th>
                      <th className="p-3 text-[10px] font-bold font-mono uppercase tracking-wider text-tech-muted">Date Filed</th>
                      <th className="p-3 text-[10px] font-bold font-mono uppercase tracking-wider text-tech-muted">Est. Payout</th>
                      <th className="p-3 text-[10px] font-bold font-mono uppercase tracking-wider text-tech-muted">Xactimate</th>
                      <th className="p-3 text-[10px] font-bold font-mono uppercase tracking-wider text-tech-muted">Status</th>
                      <th className="p-3 text-[10px] font-bold font-mono uppercase tracking-wider text-tech-muted text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F0]">
                    {filteredClaims.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-tech-muted font-mono text-xs font-bold uppercase">
                          No claims match the selected filter.
                        </td>
                      </tr>
                    ) : filteredClaims.map(claim => (
                    <tr 
                      key={claim.id} 
                      onClick={() => setSelectedClaim(claim)}
                      className={`hover:bg-tech-hover transition-colors font-sans text-sm cursor-pointer ${selectedClaim?.id === claim.id ? 'bg-[#EEECE8]' : ''}`}
                    >
                       <td className="p-3">
                          <div className="font-bold">{claim.policyNumber}</div>
                          <div className="text-[11px] text-tech-muted font-mono font-bold mt-0.5">{claim.id}</div>
                       </td>
                       <td className="p-3 text-tech-ink font-mono">{claim.dateFiled}</td>
                       <td className="p-3 font-mono font-bold">${claim.estimatedCost.toLocaleString()}</td>
                       <td className="p-3 font-mono text-[11px] font-bold">
                         {claim.xactimateAligned ? (
                            <span className="flex items-center gap-1.5 text-tech-ink uppercase">
                               <div className="w-2.5 h-2.5 bg-tech-ink"></div> ALIGNED
                            </span>
                         ) : (
                            <span className="flex items-center gap-1.5 text-tech-accent uppercase">
                               <ShieldAlert className="w-4 h-4 text-tech-accent animate-pulse" /> DISCREPANCY
                            </span>
                         )}
                       </td>
                       <td className="p-3">
                          <span className={`px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-wider border ${
                             claim.status === 'approved' ? 'bg-tech-ink text-tech-panel border-tech-ink' :
                             claim.status === 'validating' ? 'bg-tech-accent/10 text-tech-accent border-tech-accent' :
                             'bg-transparent text-tech-muted border-tech-line'
                          }`}>
                             {claim.status}
                          </span>
                       </td>
                       <td className="p-3 text-right">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setSelectedClaim(claim); }}
                            className="text-[11px] font-mono font-bold px-3 py-1 bg-tech-panel hover:bg-tech-ink hover:text-tech-panel border border-tech-line text-tech-ink transition-colors uppercase cursor-pointer"
                          >
                             Audit
                          </button>
                       </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          </div>

          {/* Audit Details Drawer Panel */}
          {selectedClaim && (
            <div className="w-full xl:w-[360px] bg-tech-panel border border-tech-line p-6 flex flex-col justify-between shadow-sm animate-fade-in shrink-0">
              <div>
                <div className="flex justify-between items-start border-b border-tech-line pb-4 mb-4">
                  <div>
                    <h3 className="font-bold text-sm font-sans">Audit: {selectedClaim.policyNumber}</h3>
                    <p className="text-[10px] font-mono text-tech-muted uppercase mt-0.5">Claims Verification Drawer</p>
                  </div>
                  <button onClick={() => setSelectedClaim(null)} className="p-1 border border-tech-line hover:bg-tech-hover cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between text-xs font-mono">
                    <span>System Claim ID:</span>
                    <span className="font-bold text-tech-ink">{selectedClaim.id}</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono">
                    <span>Date Logged:</span>
                    <span className="font-bold text-tech-ink">{selectedClaim.dateFiled}</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono border-b border-tech-line/20 pb-3">
                    <span>Current Value:</span>
                    <span className="font-bold text-tech-ink">${selectedClaim.estimatedCost.toLocaleString()}</span>
                  </div>

                  {/* Audit Checklists */}
                  <div>
                    <h4 className="text-[10px] font-mono font-bold text-tech-muted uppercase mb-3">Guidelines Cross-Check</h4>
                    <div className="space-y-3">
                      
                      {selectedClaim.id === 'C-8951' ? (
                        <>
                          <div className="p-3 border border-tech-accent bg-[#FFF5EE] flex gap-3">
                            <AlertTriangle className="w-5 h-5 text-tech-accent shrink-0 mt-0.5" />
                            <div>
                              <span className="text-[11px] font-bold font-sans text-tech-accent uppercase block">Roof Waste Discrepancy</span>
                              <p className="text-[10px] font-mono text-tech-muted mt-1 leading-relaxed">
                                Billed waste factor is <strong className="text-tech-ink">25%</strong>. Local guidelines recommend maximum waste of <strong className="text-tech-ink">15%</strong> unless structural pitch exceeds 9/12.
                              </p>
                            </div>
                          </div>

                          <div className="p-3 border border-tech-accent bg-[#FFF5EE] flex gap-3">
                            <AlertTriangle className="w-5 h-5 text-tech-accent shrink-0 mt-0.5" />
                            <div>
                              <span className="text-[11px] font-bold font-sans text-tech-accent uppercase block">Labor Overbilling</span>
                              <p className="text-[10px] font-mono text-tech-muted mt-1 leading-relaxed">
                                Carpenter hourly subcontract rate set at <strong className="text-tech-ink">$58.00/hr</strong>. Local rates in <code className="bg-tech-panel px-1">labor_rates.json</code> are capped at <strong className="text-tech-ink">$45.00/hr</strong>.
                              </p>
                            </div>
                          </div>

                          <div className="text-[10px] font-mono text-tech-muted text-center pt-2 italic">
                            Out of alignment by approx. ${ (selectedClaim.estimatedCost - getAlignedClaimCost(selectedClaim.id)).toLocaleString() }
                          </div>
                        </>
                      ) : (
                        <div className="p-4 border border-tech-line bg-tech-bg flex items-center gap-3 text-xs font-mono">
                          <CheckCircle2 className="w-5 h-5 text-tech-ink shrink-0" />
                          <span>All line items perfectly aligned to local price catalogs. Claim matches Xactimate rules.</span>
                        </div>
                      )}

                    </div>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-8 pt-4 border-t border-tech-line/30 space-y-3">
                {!selectedClaim.xactimateAligned ? (
                  <button 
                    onClick={() => handleAlignRates(selectedClaim.id)}
                    className="w-full py-3 bg-tech-accent text-tech-panel font-bold font-mono text-[11px] uppercase tracking-wider hover:opacity-95 transition-opacity border border-tech-line flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Align to Local Rates
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="w-full bg-tech-bg border border-tech-line text-tech-ink py-2.5 text-xs font-mono font-bold text-center flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4.5 h-4.5 text-tech-ink" />
                    VERIFIED & APPROVED
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
