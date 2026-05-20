import React, { useState, useEffect } from 'react';
import { Project } from '../types';
import { Calendar as CalendarIcon, Clock, Sun, CloudRain, Cloud, CloudSnow, HelpCircle, Plus, X, Check, Loader2 } from 'lucide-react';

interface CalendarEvent {
  id: string;
  name: string;
  projectId: string;
  time: string;
  day: number;
}

export function CalendarView({ projects = [] }: { projects: Project[] }) {
  const [time, setTime] = useState(new Date());
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>(() => {
     const saved = localStorage.getItem('calendar_events');
     if (saved) return JSON.parse(saved);
     return [
       { id: 'ev-1', name: 'Lumber & Plywood C3', projectId: 'P-101', time: '11:00 AM', day: 22 },
       { id: 'ev-2', name: 'Concrete Mix Delivery', projectId: 'P-102', time: '08:30 AM', day: 24 },
       { id: 'ev-3', name: 'Shingles & Felt Delivery', projectId: 'P-103', time: '09:00 AM', day: 26 }
     ];
  });
  
  // Weather state from Open-Meteo API
  const [liveWeather, setLiveWeather] = useState<Record<number, { temp: string, condition: string, code: number }>>({});
  const [loadingWeather, setLoadingWeather] = useState(false);

  // Scheduling Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEventName, setNewEventName] = useState('');
  const [newEventProject, setNewEventProject] = useState('P-101');
  const [newEventTime, setNewEventTime] = useState('10:00 AM');
  const [newEventDay, setNewEventDay] = useState(20);

  useEffect(() => {
    localStorage.setItem('calendar_events', JSON.stringify(events));
  }, [events]);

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
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch live weather coordinates for Chicago (Project site default)
  useEffect(() => {
    const fetchWeather = async () => {
      setLoadingWeather(true);
      try {
        const response = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=41.8781&longitude=-87.6298&daily=temperature_2m_max,temperature_2m_min,weathercode&temperature_unit=fahrenheit&timezone=auto"
        );
        const data = await response.json();
        
        if (data && data.daily) {
          const mappedWeather: Record<number, { temp: string, condition: string, code: number }> = {};
          const today = new Date();
          
          data.daily.time.forEach((dateStr: string, index: number) => {
            const forecastDate = new Date(dateStr + "T00:00:00");
            // Only map weather if it's the current month and year
            if (forecastDate.getMonth() === today.getMonth() && forecastDate.getFullYear() === today.getFullYear()) {
              const dayNum = forecastDate.getDate();
              const maxT = Math.round(data.daily.temperature_2m_max[index]);
              const code = data.daily.weathercode[index];
              
              // Map weather codes to friendly conditions
              let cond = "Sunny";
              if (code >= 1 && code <= 3) cond = "Partly Cloudy";
              else if (code >= 45 && code <= 48) cond = "Foggy";
              else if (code >= 51 && code <= 67) cond = "Rain";
              else if (code >= 71 && code <= 77) cond = "Snow";
              else if (code >= 80 && code <= 82) cond = "Showers";
              else if (code >= 95 && code <= 99) cond = "Thunderstorm";

              mappedWeather[dayNum] = {
                temp: `${maxT}°F`,
                condition: cond,
                code: code
              };
            }
          });
          setLiveWeather(mappedWeather);
        }
      } catch (err) {
        console.error("Open-Meteo Weather Fetch Error:", err);
      } finally {
        setLoadingWeather(false);
      }
    };

    fetchWeather();
  }, []);

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
    
  const currentMonth = time.getMonth();
  const currentYear = time.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'Rain':
      case 'Showers':
      case 'Thunderstorm':
        return <CloudRain className="w-3.5 h-3.5 text-tech-accent" />;
      case 'Partly Cloudy':
      case 'Foggy':
        return <Cloud className="w-3.5 h-3.5 text-tech-muted" />;
      case 'Snow':
        return <CloudSnow className="w-3.5 h-3.5 text-blue-300" />;
      default:
        return <Sun className="w-3.5 h-3.5 text-amber-500" />;
    }
  };

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="p-2 border border-transparent"></div>);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    const isToday = i === time.getDate();
    const dayWeather = liveWeather[i];
    const dayEvents = events.filter(e => e.day === i);
    
    days.push(
      <div key={i} className={`p-2 border border-tech-line bg-tech-bg hover:bg-[#F4F3F1] transition-colors flex flex-col justify-between min-h-[90px] sm:min-h-[110px] ${isToday ? 'border-tech-accent bg-[#FDFBF7] shadow-sm' : ''}`}>
         <div className="flex justify-between items-start">
            <span className={`text-[11px] font-bold font-mono ${isToday ? 'text-tech-panel bg-tech-accent px-1.5 py-0.5 rounded-sm' : 'text-tech-muted'}`}>{i}</span>
            {dayWeather && (
              <div className="flex items-center gap-1 opacity-80" title={dayWeather.condition}>
                {getWeatherIcon(dayWeather.condition)}
                <span className="text-[9px] font-mono font-bold text-tech-ink">{dayWeather.temp}</span>
              </div>
            )}
         </div>
         
         <div className="flex flex-col gap-1 mt-1 overflow-y-auto max-h-[60px] scrollbar-thin">
            {dayEvents.map(ev => (
              <div 
                key={ev.id} 
                className="w-full p-1 bg-tech-panel border-l-2 border-tech-accent border-y border-r border-tech-line flex flex-col justify-start"
                title={`${ev.time} - ${ev.name}`}
              >
                <span className="text-[8px] font-mono leading-none truncate text-tech-ink font-bold">{ev.projectId}: {ev.name}</span>
                <span className="text-[7px] font-mono text-tech-muted mt-0.5">{ev.time}</span>
              </div>
            ))}
         </div>
      </div>
    );
  }

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventName.trim()) return;

    const newEv: CalendarEvent = {
      id: `ev-${Date.now()}`,
      name: newEventName,
      projectId: newEventProject,
      time: newEventTime,
      day: newEventDay
    };

    setEvents(prev => [...prev, newEv]);
    setIsModalOpen(false);
    setNewEventName('');
  };

  return (
    <div className="w-full animation-fade-in text-tech-ink flex flex-col gap-6">
      <h2 className="theme-header flex justify-between items-center">
         <span>Logistics & Real-Time Schedule</span>
      </h2>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {!isGoogleConnected ? (
           <div className="bg-[#EEECE8] border border-tech-line p-3 text-xs font-mono text-tech-muted flex items-center justify-between flex-1">
             <span>Status: Local Dev Calendar (Connect Google in Settings to sync work milestones)</span>
             <span className="bg-tech-panel px-2 py-0.5 border border-tech-line text-[9px] font-bold">DEV_STANDBY</span>
           </div>
        ) : (
           <div className="bg-[#E6F4EA] border border-[#BCE4C8] p-3 text-xs font-mono text-tech-ink flex items-center justify-between flex-1">
             <span>Status: Live Google Calendar Integration Active (Two-Way Syncing)</span>
             <span className="bg-tech-panel px-2 py-0.5 border border-tech-line text-[9px] font-bold">CONNECTED</span>
           </div>
        )}

        <button 
          onClick={() => {
             setNewEventDay(time.getDate());
             setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-tech-accent text-tech-panel font-bold font-mono text-[11px] uppercase tracking-wider hover:opacity-90 transition-opacity border border-tech-line cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          ADD DELIVERY/EVENT
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
         
         {/* Left Sidebars */}
         <div className="xl:col-span-1 flex flex-col gap-4">
            
            {/* Clock Widget */}
            <div className="bg-tech-panel border border-tech-line p-6 flex items-center gap-4 shadow-sm">
              <Clock className="w-8 h-8 text-tech-accent shrink-0" />
              <div>
                <div className="text-2xl font-mono tracking-tighter font-bold">
                  {time.toLocaleTimeString([], { hour12: false })}
                </div>
                <div className="text-[11px] font-mono text-tech-muted uppercase tracking-wider">
                  {time.toLocaleDateString([], { weekday: 'short', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>

            {/* Upcoming deliveries */}
            <div className="bg-tech-panel border border-tech-line p-5 shadow-sm">
               <h3 className="text-[10px] uppercase font-mono font-bold tracking-wider text-tech-muted mb-4 pb-2 border-b border-tech-line">Upcoming Logistics & Tasks</h3>
               <div className="space-y-3 max-h-[220px] overflow-y-auto scrollbar-thin">
                 {events.map(ev => (
                   <div key={ev.id} className="flex justify-between items-start border-b border-[#F0F0F0] pb-2 last:border-b-0">
                      <div>
                        <div className="font-bold text-sm font-sans pt-1">{ev.name}</div>
                        <div className="text-[10px] font-mono text-tech-muted mt-1 break-words">
                          Project ID: <strong className="text-tech-ink">{ev.projectId}</strong>
                        </div>
                      </div>
                      <div className="text-xs font-mono bg-tech-bg border border-tech-line px-2 py-1 shrink-0 ml-2">
                        {monthNames[currentMonth].substring(0, 3)} {ev.day} ({ev.time})
                      </div>
                   </div>
                 ))}
               </div>
            </div>

            {/* Live Weather Forecast widget */}
            <div className="bg-tech-panel border border-tech-line p-5 shadow-sm">
               <h3 className="text-[10px] uppercase font-mono font-bold tracking-wider text-tech-muted mb-4 pb-2 border-b border-tech-line flex justify-between items-center">
                 <span>Midwest Region Weather Sync</span>
                 {loadingWeather && <Loader2 className="w-3.5 h-3.5 animate-spin text-tech-accent" />}
               </h3>
               
               <div className="space-y-3">
                 {Object.keys(liveWeather).length === 0 ? (
                   <div className="p-3 text-center text-xs font-mono text-tech-muted">
                     Loading live Open-Meteo meteorological report...
                   </div>
                 ) : (
                   Object.entries(liveWeather).slice(0, 3).map(([dayNum, forecast]) => (
                     <div key={dayNum} className="flex justify-between items-center border-b border-[#F0F0F0] pb-2 last:border-b-0">
                        <div className="flex items-center gap-2.5">
                          {getWeatherIcon(forecast.condition)}
                          <div>
                            <span className="font-bold text-xs font-sans block">{forecast.condition}</span>
                            <span className="text-[9px] font-mono text-tech-muted uppercase">Forecast: Day {dayNum}</span>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-tech-accent">{forecast.temp}</span>
                     </div>
                   ))
                 )}
               </div>
            </div>
         </div>

         {/* Calendar Grid panel */}
         <div className="xl:col-span-2 bg-tech-panel border border-tech-line p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
               <h3 className="font-bold font-sans text-lg">{monthNames[currentMonth]} {currentYear}</h3>
               <div className="flex gap-2">
                 <button className="bg-tech-bg border border-tech-line px-3 py-1 font-mono text-[10px] font-bold uppercase hover:bg-tech-hover">Prev</button>
                 <button className="bg-tech-bg border border-tech-line px-3 py-1 font-mono text-[10px] font-bold uppercase hover:bg-tech-hover">Next</button>
               </div>
            </div>
            
            <div className="grid grid-cols-7 gap-1">
               {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                 <div key={d} className="text-[10px] p-2 text-center font-bold font-mono text-tech-muted uppercase tracking-wider border-b border-tech-line mb-1">
                   {d}
                 </div>
               ))}
               {days}
            </div>
         </div>
      </div>

      {/* EVENT ADDITION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-tech-ink/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <form 
            onSubmit={handleAddEvent}
            className="bg-tech-panel border border-tech-line w-full max-w-md p-6 shadow-2xl animation-fade-in text-tech-ink"
          >
            <div className="flex justify-between items-start border-b border-tech-line pb-4 mb-4">
              <div>
                <h3 className="font-bold text-sm font-sans">Schedule Logistics Event</h3>
                <p className="text-[10px] font-mono text-tech-muted uppercase mt-0.5">Local Dev Calendar Sync</p>
              </div>
              <button 
                type="button" 
                onClick={() => setIsModalOpen(false)}
                className="p-1 border border-tech-line hover:bg-tech-hover"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono font-bold text-tech-muted uppercase">Event Title / Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Drywall delivery, Crew safety audit"
                  value={newEventName}
                  onChange={e => setNewEventName(e.target.value)}
                  className="bg-tech-bg border border-tech-line p-2.5 text-xs font-mono text-tech-ink outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono font-bold text-tech-muted uppercase">Project Target</label>
                  <select 
                    value={newEventProject}
                    onChange={e => setNewEventProject(e.target.value)}
                    className="bg-tech-bg border border-tech-line p-2 text-xs font-mono text-tech-ink outline-none cursor-pointer"
                  >
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.id} ({p.name.substring(0, 12)}...)</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono font-bold text-tech-muted uppercase">Scheduled Time</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. 08:30 AM"
                    value={newEventTime}
                    onChange={e => setNewEventTime(e.target.value)}
                    className="bg-tech-bg border border-tech-line p-2 text-xs font-mono text-tech-ink outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono font-bold text-tech-muted uppercase">Day of Month ({monthNames[currentMonth]} {currentYear})</label>
                <input 
                  type="number"
                  required
                  min={1}
                  max={daysInMonth}
                  value={newEventDay}
                  onChange={e => setNewEventDay(parseInt(e.target.value) || 1)}
                  className="bg-tech-bg border border-tech-line p-2 text-xs font-mono text-tech-ink outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button 
                type="button" 
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-2.5 border border-tech-line bg-tech-panel hover:bg-tech-hover text-[11px] font-bold font-mono uppercase cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-1 py-2.5 bg-tech-accent text-tech-panel font-bold font-mono text-[11px] uppercase tracking-wider hover:opacity-95 transition-opacity border border-tech-line cursor-pointer"
              >
                Schedule Event
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}
