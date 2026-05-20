import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { CrewView } from './components/CrewView';
import { ProjectsView } from './components/ProjectsView';
import { ClaimsView } from './components/ClaimsView';
import { MapView } from './components/MapView';
import { PhotosView } from './components/PhotosView';
import { CalendarView } from './components/CalendarView';
import { ChatView } from './components/ChatView';
import { SettingsView } from './components/SettingsView';
import { ViewState, Project, Claim, CrewMember } from './types';
import { initialProjects, initialClaims, initialCrew } from './data';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');

  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('projects_state');
    return saved ? JSON.parse(saved) : initialProjects;
  });

  const [claims, setClaims] = useState<Claim[]>(() => {
    const saved = localStorage.getItem('claims_state');
    return saved ? JSON.parse(saved) : initialClaims;
  });

  const [crew, setCrew] = useState<CrewMember[]>(() => {
    const saved = localStorage.getItem('crew_state');
    return saved ? JSON.parse(saved) : initialCrew;
  });

  useEffect(() => {
    localStorage.setItem('projects_state', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('claims_state', JSON.stringify(claims));
  }, [claims]);

  useEffect(() => {
    localStorage.setItem('crew_state', JSON.stringify(crew));
  }, [crew]);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView projects={projects} claims={claims} crew={crew} />;
      case 'crew':
        return <CrewView crew={crew} onCrewChange={setCrew} projects={projects} />;
      case 'projects':
        return <ProjectsView projects={projects} onProjectsChange={setProjects} />;
      case 'map':
        return <MapView projects={projects} />;
      case 'photos':
        return <PhotosView projects={projects} />;
      case 'claims':
        return <ClaimsView claims={claims} onClaimsChange={setClaims} projects={projects} onProjectsChange={setProjects} />;
      case 'calendar':
        return <CalendarView projects={projects} />;
      case 'chat':
        return <ChatView projects={projects} claims={claims} crew={crew} />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView projects={projects} claims={claims} crew={crew} />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-tech-bg font-sans selection:bg-tech-accent/30 overflow-hidden text-tech-ink border-tech-line border">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main className="flex-1 h-full overflow-y-auto border-l border-tech-line relative bg-tech-bg flex flex-col">
        <header className="border-b border-tech-line bg-tech-panel flex items-center justify-between px-6 h-[60px] shrink-0">
          <div className="flex items-center gap-4">
             <div className="bg-tech-ink text-tech-panel px-3 py-1 font-mono text-[11px] font-bold">PROJECT: DECK_REBUILD_2026</div>
          </div>
          <div className="data-value text-tech-accent">● LOCAL_RUNTIME: ACTIVE</div>
        </header>
        <div className="p-6 overflow-y-auto flex-1 auto-rows-max">
          {renderView()}
        </div>
      </main>
    </div>
  );
}
