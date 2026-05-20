import React, { useState, useEffect, useRef } from 'react';
import { Project } from '../types';
import { Boxes, Map, Hammer, AlertOctagon, Lock, X, Rotate3d, HelpCircle, CheckCircle2 } from 'lucide-react';

export function ProjectsView({ projects, onProjectsChange }: { projects: Project[], onProjectsChange: (projects: Project[]) => void }) {
  const [isEagleViewConnected, setIsEagleViewConnected] = useState(false);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [yaw, setYaw] = useState(0.6);
  const [pitch, setPitch] = useState(0.4);
  const [wasteFactor, setWasteFactor] = useState(15);
  const [roofPitch, setRoofPitch] = useState(6); // inches/12
  const [savedSuccess, setSavedSuccess] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef({ isDragging: false, startX: 0, startY: 0 });

  useEffect(() => {
    setIsEagleViewConnected(localStorage.getItem('eagleview_connected') === 'true');
    const handleStorageChange = () => {
       setIsEagleViewConnected(localStorage.getItem('eagleview_connected') === 'true');
    };
    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(handleStorageChange, 1000);
    return () => {
       window.removeEventListener('storage', handleStorageChange);
       clearInterval(interval);
    };
  }, []);

  // Update local inputs when active project loads
  useEffect(() => {
    if (activeProject) {
      setWasteFactor(activeProject.eagleViewData?.suggestedWasteFactor || 15);
      const pitchStr = activeProject.eagleViewData?.predominantPitch || '6/12';
      const parsedPitch = parseInt(pitchStr.split('/')[0]) || 6;
      setRoofPitch(parsedPitch);
      setSavedSuccess(false);
    }
  }, [activeProject]);

  // 3D Canvas Rendering
  useEffect(() => {
    if (!activeProject || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Draw blueprint-like grid
    ctx.strokeStyle = 'rgba(20, 20, 20, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let j = 0; j < height; j += 20) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(width, j);
      ctx.stroke();
    }

    // Dynamic height based on roof pitch
    const roofHeight = 10 + (roofPitch * 4.5);

    // 3D House coordinates
    const vertices = [
      // Base walls
      { x: -90, y: -45, z: -50 }, // 0
      { x: 90, y: -45, z: -50 },  // 1
      { x: 90, y: -45, z: 50 },   // 2
      { x: -90, y: -45, z: 50 },  // 3
      
      // Eaves
      { x: -90, y: 15, z: -50 },  // 4
      { x: 90, y: 15, z: -50 },   // 5
      { x: 90, y: 15, z: 50 },    // 6
      { x: -90, y: 15, z: 50 },   // 7

      // Roof ridge
      { x: 0, y: roofHeight, z: -50 }, // 8
      { x: 0, y: roofHeight, z: 50 }   // 9
    ];

    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0], // base
      [0, 4], [1, 5], [2, 6], [3, 7], // columns
      [4, 5], [5, 6], [6, 7], [7, 4], // eaves ring
      [4, 8], [5, 8], [7, 9], [6, 9], // gables
      [8, 9]                          // ridge
    ];

    // Trigonometric rotation
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);

    const rotated = vertices.map(v => {
      // Y Rotation (Yaw)
      const x1 = v.x * cosY - v.z * sinY;
      const z1 = v.x * sinY + v.z * cosY;
      // X Rotation (Pitch)
      const y2 = v.y * cosX - z1 * sinX;
      const z2 = v.y * sinX + z1 * cosX;
      return { x: x1, y: y2, z: z2 };
    });

    const cx = width / 2;
    const cy = height / 2;
    const d = 300; // Focal length
    const projected = rotated.map(r => {
      const scale = d / (d + r.z);
      return {
        x: cx + r.x * scale,
        y: cy - r.y * scale
      };
    });

    // Draw wall faces
    ctx.fillStyle = 'rgba(242, 125, 38, 0.02)';
    ctx.beginPath();
    ctx.moveTo(projected[0].x, projected[0].y);
    ctx.lineTo(projected[1].x, projected[1].y);
    ctx.lineTo(projected[5].x, projected[5].y);
    ctx.lineTo(projected[4].x, projected[4].y);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(projected[1].x, projected[1].y);
    ctx.lineTo(projected[2].x, projected[2].y);
    ctx.lineTo(projected[6].x, projected[6].y);
    ctx.lineTo(projected[5].x, projected[5].y);
    ctx.closePath();
    ctx.fill();

    // Draw roof plane face (highly shaded)
    ctx.fillStyle = 'rgba(242, 125, 38, 0.08)';
    ctx.beginPath();
    ctx.moveTo(projected[4].x, projected[4].y);
    ctx.lineTo(projected[5].x, projected[5].y);
    ctx.lineTo(projected[8].x, projected[8].y);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(projected[5].x, projected[5].y);
    ctx.lineTo(projected[6].x, projected[6].y);
    ctx.lineTo(projected[9].x, projected[9].y);
    ctx.lineTo(projected[8].x, projected[8].y);
    ctx.closePath();
    ctx.fill();

    // Draw wireframe lines
    edges.forEach(([p1, p2]) => {
      if ((p1 === 8 && p2 === 9) || (p1 === 4 && p2 === 8) || (p1 === 5 && p2 === 8)) {
        // Roof lines highlighted in tech-orange
        ctx.strokeStyle = '#F27D26';
        ctx.lineWidth = 2.5;
      } else {
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 1.2;
      }
      ctx.beginPath();
      ctx.moveTo(projected[p1].x, projected[p1].y);
      ctx.lineTo(projected[p2].x, projected[p2].y);
      ctx.stroke();
    });

    // Draw vertex markers
    projected.forEach((p, idx) => {
      ctx.fillStyle = idx >= 8 ? '#F27D26' : '#141414';
      ctx.beginPath();
      ctx.arc(p.x, p.y, idx >= 8 ? 4 : 2, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Canvas annotations
    ctx.font = 'bold 10px JetBrains Mono, Courier New';
    ctx.fillStyle = '#F27D26';
    ctx.fillText(`SLOPE: ${roofPitch}/12`, projected[8].x - 35, projected[8].y - 12);
  }, [activeProject, yaw, pitch, roofPitch]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.isDragging) return;
    const deltaX = e.clientX - dragRef.current.startX;
    const deltaY = e.clientY - dragRef.current.startY;
    dragRef.current.startX = e.clientX;
    dragRef.current.startY = e.clientY;

    setYaw(prev => prev + deltaX * 0.007);
    setPitch(prev => Math.max(-Math.PI/2.5, Math.min(Math.PI/2.5, prev - deltaY * 0.007)));
  };

  const handleMouseUpOrLeave = () => {
    dragRef.current.isDragging = false;
  };

  // Calculate Materials
  const totalRoofArea = activeProject?.eagleViewData?.totalRoofArea || 1800; // sq ft
  const totalBundles = Math.ceil((totalRoofArea / 33.3) * (1 + wasteFactor / 100));
  const shingleUnitCost = 35.00; // roofing_shingles_bundle from material_prices
  const computedMaterialCost = totalBundles * shingleUnitCost;

  const saveProjectEstimates = () => {
    if (!activeProject) return;
    
    const updatedProjects = projects.map(p => {
      if (p.id === activeProject.id) {
        // Adjust budget to match new shingle estimates + standard structural labor overhead
        const newBudget = Math.round(computedMaterialCost * 1.6 + 5000);
        return {
          ...p,
          budget: newBudget,
          eagleViewData: p.eagleViewData ? {
            ...p.eagleViewData,
            predominantPitch: `${roofPitch}/12`,
            suggestedWasteFactor: wasteFactor
          } : {
            reportId: 'EV-MOCK-GEN',
            totalRoofArea: 1800,
            predominantPitch: `${roofPitch}/12`,
            suggestedWasteFactor: wasteFactor
          }
        };
      }
      return p;
    });

    onProjectsChange(updatedProjects);
    setSavedSuccess(true);
    setTimeout(() => {
      setActiveProject(null);
      setSavedSuccess(false);
    }, 1200);
  };

  return (
    <div className="w-full animation-fade-in text-tech-ink flex flex-col gap-6">
      <h2 className="theme-header">3D Projects / Unreal Engine Model Coordination</h2>

      <div className="grid gap-6">
        {projects.map(project => (
          <div key={project.id} className="bg-tech-panel border border-tech-line shadow-sm hover:shadow transition-shadow">
            
            {/* Top Bar */}
            <div className="p-4 border-b border-tech-line bg-[#EEECE8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                 <div className={`p-2 border border-tech-line ${project.status === 'active' ? 'bg-tech-ink text-tech-panel' : 'bg-[#E4E3E0] text-tech-muted'}`}>
                    <Boxes className="w-6 h-6" />
                 </div>
                 <div>
                    <h3 className="font-bold text-sm font-sans">{project.name}</h3>
                    <div className="flex items-center gap-3 mt-1 text-[11px] font-mono text-tech-muted">
                      <span className="border border-tech-line bg-tech-panel px-1.5 font-bold text-tech-ink block">{project.id}</span>
                      <span>{project.type}</span>
                    </div>
                 </div>
              </div>

              <div className="flex gap-2">
                 <button 
                    onClick={() => setActiveProject(project)}
                    className="flex items-center gap-2 px-4 py-2 border border-tech-line bg-tech-panel hover:bg-tech-ink hover:text-tech-panel text-[11px] font-bold font-mono tracking-wider transition-colors shadow-sm cursor-pointer"
                 >
                    <Rotate3d className="w-4 h-4" />
                    OPEN UE5 VIEWER
                 </button>
              </div>
            </div>

            {/* Check for EagleView Data */}
            {project.eagleViewData && (
              isEagleViewConnected ? (
                <div className="p-4 bg-[#EBF3FC] border-b border-[#BDE0F9] flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#1A73E8] text-white">
                      <Map className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#1A73E8]">EagleView Roof Data Sync Active</h4>
                      <p className="text-[10px] font-mono mt-0.5 text-[#1A73E8] break-words">Report: {project.eagleViewData.reportId}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs font-mono font-bold text-[#1A73E8]">
                    <div className="flex flex-col border border-[#BDE0F9] bg-white px-3 py-1 text-center">
                      <span className="text-[9px] uppercase text-[#6B9DE8]">Total Area</span>
                      <span>{project.eagleViewData.totalRoofArea} sq ft</span>
                    </div>
                    <div className="flex flex-col border border-[#BDE0F9] bg-white px-3 py-1 text-center">
                      <span className="text-[9px] uppercase text-[#6B9DE8]">Predominant Pitch</span>
                      <span>{project.eagleViewData.predominantPitch}</span>
                    </div>
                    <div className="flex flex-col border border-[#BDE0F9] bg-white px-3 py-1 text-center">
                      <span className="text-[9px] uppercase text-[#6B9DE8]">Calculated Waste</span>
                      <span>{project.eagleViewData.suggestedWasteFactor}%</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-[#EEECE8] border-b border-tech-line border-dashed flex flex-col sm:flex-row gap-4 items-center justify-between opacity-70 grayscale">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-tech-muted text-white">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-tech-ink">EagleView Data Locked</h4>
                      <p className="text-[10px] font-mono mt-0.5 text-tech-muted break-words">Authenticate EagleView in Settings to synchronize 3D roof measurements.</p>
                    </div>
                  </div>
                </div>
              )
            )}

            {/* Financials / Progress */}
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-tech-line">
               <div className="p-5 flex flex-col justify-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider font-mono text-tech-muted mb-1">Budget Allocation</p>
                  <p className="text-xl font-mono text-tech-ink font-bold mb-3">${project.budget.toLocaleString()}</p>
                  <div className="w-full bg-[#E4E3E0] h-2 border border-tech-line flex p-[1px]">
                    <div className="bg-tech-ink h-full" style={{ width: `${(project.spent / project.budget) * 100}%` }}></div>
                  </div>
                  <p className="text-[9px] text-right font-mono font-bold text-tech-muted mt-1 uppercase">${project.spent.toLocaleString()} spent</p>
               </div>
               
               <div className="p-5 md:col-span-2 bg-[#F9F9F8]">
                 <p className="text-[10px] font-bold uppercase tracking-wider font-mono text-tech-ink mb-3 pb-2 border-b border-tech-line">Critical Path Iterations</p>
                 <div className="data-grid border-none">
                   {project.tasks.map(task => (
                      <div key={task.id} className="flex flex-wrap items-center justify-between bg-tech-panel p-3 border-b border-[#F0F0F0] hover:bg-tech-hover transition-colors">
                        <div className="flex items-center gap-3">
                           {task.status === 'completed' ? (
                              <div className="w-2 h-2 bg-tech-ink" />
                           ) : task.status === 'in_progress' ? (
                              <div className="w-2 h-2 bg-tech-accent animate-pulse" />
                           ) : (
                              <div className="w-2 h-2 border border-tech-muted" />
                           )}
                           <span className="font-bold text-sm text-tech-ink font-sans">{task.name}</span>
                        </div>
                        <div className="flex gap-4 items-center">
                           <span className="text-[11px] font-bold font-mono text-tech-muted">{task.dueDate}</span>
                           <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 min-w-20 text-center border ${
                             task.status === 'completed' ? 'bg-[#E4E3E0] text-tech-ink border-tech-line' :
                             task.status === 'in_progress' ? 'bg-tech-accent/10 border-tech-accent text-tech-accent' :
                             'bg-transparent text-tech-muted border-tech-line'
                           }`}>
                             {task.status.replace('_', ' ')}
                           </span>
                        </div>
                      </div>
                   ))}
                 </div>
               </div>
            </div>

          </div>
        ))}
      </div>

      {/* 3D CAD MODAL VIEWER */}
      {activeProject && (
        <div className="fixed inset-0 bg-tech-ink/65 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-tech-panel border border-tech-line w-full max-w-4xl flex flex-col md:flex-row shadow-2xl animation-fade-in text-tech-ink">
            
            {/* Left: 3D CAD Screen */}
            <div className="flex-1 p-6 flex flex-col items-center justify-center bg-[#EEECE8] border-b md:border-b-0 md:border-r border-tech-line relative min-h-[350px]">
              <div className="absolute top-4 left-4 flex items-center gap-2 text-[10px] font-mono font-bold text-tech-muted uppercase">
                <Rotate3d className="w-4 h-4 text-tech-accent animate-spin-slow" />
                <span>Drag to Rotate Model (3D Ortho)</span>
              </div>
              <canvas 
                ref={canvasRef}
                width={450}
                height={350}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
                className="max-w-full aspect-video bg-[#F4F2EE] border border-tech-line cursor-grab active:cursor-grabbing shadow-inner"
              />
              <div className="absolute bottom-4 left-4 text-[9px] font-mono text-tech-muted">
                YAW: {yaw.toFixed(2)} | PITCH: {pitch.toFixed(2)}
              </div>
            </div>

            {/* Right: Controls & Parameters */}
            <div className="w-full md:w-[320px] p-6 flex flex-col justify-between bg-tech-panel shrink-0">
              <div>
                <div className="flex justify-between items-start border-b border-tech-line pb-4 mb-4">
                  <div>
                    <h3 className="font-bold text-sm font-sans truncate max-w-[220px]" title={activeProject.name}>{activeProject.name}</h3>
                    <p className="text-[10px] font-mono text-tech-muted uppercase mt-0.5">UNREAL ENGINE MODEL SYNC</p>
                  </div>
                  <button 
                    onClick={() => setActiveProject(null)}
                    className="p-1 border border-tech-line hover:bg-tech-hover"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="bg-[#EEECE8] p-3 border border-tech-line">
                    <span className="text-[9px] font-mono font-bold text-tech-muted uppercase block">Surface Area Input</span>
                    <span className="text-lg font-mono font-bold text-tech-ink">{totalRoofArea.toLocaleString()} SQ FT</span>
                    {!activeProject.eagleViewData && (
                      <span className="text-[8px] font-mono text-tech-accent block mt-1">⚠️ Simulation Default (No EagleView Auth)</span>
                    )}
                  </div>

                  {/* Sliders */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] font-mono font-bold text-tech-muted uppercase">
                      <span>Roof Pitch (Slope)</span>
                      <span className="text-tech-ink">{roofPitch}/12</span>
                    </div>
                    <input 
                      type="range"
                      min={4}
                      max={12}
                      value={roofPitch}
                      onChange={(e) => setRoofPitch(parseInt(e.target.value))}
                      className="accent-tech-accent cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] font-mono font-bold text-tech-muted uppercase">
                      <span>Waste Allowance</span>
                      <span className="text-tech-ink">{wasteFactor}%</span>
                    </div>
                    <input 
                      type="range"
                      min={5}
                      max={35}
                      step={5}
                      value={wasteFactor}
                      onChange={(e) => setWasteFactor(parseInt(e.target.value))}
                      className="accent-tech-accent cursor-pointer"
                    />
                  </div>

                  {/* Pricing Output */}
                  <div className="border-t border-tech-line/40 pt-4 mt-2 space-y-2">
                    <h4 className="text-[10px] font-mono font-bold text-tech-muted uppercase">Computed Xactimate Material Details</h4>
                    <div className="flex justify-between text-xs font-mono">
                      <span>Shingle Bundles:</span>
                      <span className="font-bold">{totalBundles} Bundles</span>
                    </div>
                    <div className="flex justify-between text-xs font-mono">
                      <span>Bundle Unit Price:</span>
                      <span className="font-bold">${shingleUnitCost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-mono border-t border-tech-line/20 pt-2 text-tech-accent">
                      <span>EST. MATERIAL COST:</span>
                      <span className="font-bold">${computedMaterialCost.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                {savedSuccess ? (
                  <div className="w-full bg-[#E6F4EA] border border-[#BCE4C8] text-tech-ink py-2 text-xs font-mono font-bold text-center flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-tech-ink" />
                    ESTIMATES SYNCED
                  </div>
                ) : (
                  <button 
                    onClick={saveProjectEstimates}
                    className="w-full py-3 bg-tech-accent hover:opacity-95 text-tech-panel font-bold font-mono text-[11px] uppercase tracking-wider transition-opacity cursor-pointer border border-tech-line"
                  >
                    APPLY ESTIMATES & SYNC
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
