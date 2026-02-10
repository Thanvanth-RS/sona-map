
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { CAMPUS_DATA } from './campusData';
import { CampusNode, NavigationPath } from './types';

// Access Global Leaflet Library
declare const L: any;

const SONA_CENTER: [number, number] = [11.6775, 78.1252]; 
// Map Bounds for Sona College - strictly isolates the campus
const CAMPUS_BOUNDS = L.latLngBounds(
  [11.673, 78.120], // Southwest
  [11.681, 78.128]  // Northeast
);

const MAP_LAYER = 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}';
const MAP_ATTRIBUTION = '&copy; Google Maps - Sona Map Navigator';

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3;
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;
  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function findShortestPath(startId: string, endId: string): NavigationPath | null {
  if (startId === endId) return null;
  const nodes = CAMPUS_DATA.nodes;
  const edges = CAMPUS_DATA.edges;
  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const unvisited = new Set<string>();
  
  nodes.forEach(node => { 
    distances[node.id] = Infinity; 
    previous[node.id] = null; 
    unvisited.add(node.id); 
  });
  distances[startId] = 0;

  while (unvisited.size > 0) {
    let currentId: string | null = null;
    let minDistance = Infinity;
    for (const nodeId of unvisited) { 
      if (distances[nodeId] < minDistance) { 
        minDistance = distances[nodeId]; 
        currentId = nodeId; 
      } 
    }

    if (currentId === null || distances[currentId] === Infinity) break;
    if (currentId === endId) break;
    unvisited.delete(currentId);
    
    const neighbors = edges.filter(e => e.from === currentId || e.to === currentId);
    for (const edge of neighbors) {
      const neighborId = edge.from === currentId ? edge.to : edge.from;
      if (!unvisited.has(neighborId)) continue;
      const alt = distances[currentId] + edge.distance;
      if (alt < distances[neighborId]) { 
        distances[neighborId] = alt; 
        previous[neighborId] = currentId; 
      }
    }
  }

  if (!previous[endId]) return null;
  
  const pathNodes: CampusNode[] = [];
  let curr: string | null = endId;
  while (curr) { 
    const node = nodes.find(n => n.id === curr); 
    if (node) pathNodes.unshift(node); 
    curr = previous[curr]; 
  }
  
  const instructions: string[] = [];
  for (let i = 0; i < pathNodes.length; i++) {
    const current = pathNodes[i];
    const next = pathNodes[i + 1];
    if (i === 0) instructions.push(`Start at ${current.name}`);
    else if (i === pathNodes.length - 1) instructions.push(`Arrive at ${current.name}`);
    else if (next) {
      const dist = Math.round(getDistance(current.lat, current.lng, next.lat, next.lng));
      instructions.push(`Follow path to ${next.name} (${dist}m)`);
    }
  }
  return { nodes: pathNodes, edges: [], totalDistance: Math.round(distances[endId]), instructions };
}

export default function App() {
  const mapRef = useRef<any>(null);
  const mapContainer = useRef<HTMLDivElement>(null);
  const polylineRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);

  const [startId, setStartId] = useState('main_entrance');
  const [endId, setEndId] = useState('it_dept');
  const [path, setPath] = useState<NavigationPath | null>(null);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [selectedNode, setSelectedNode] = useState<CampusNode | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const selectableNodes = useMemo(() => CAMPUS_DATA.nodes.filter(n => n.type !== 'junction'), []);
  
  const filteredNodes = useMemo(() => 
    selectableNodes.filter(n => n.name.toLowerCase().includes(searchQuery.toLowerCase())), 
  [searchQuery, selectableNodes]);

  const speak = useCallback((text: string) => {
    if (voiceOn && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  }, [voiceOn]);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = L.map(mapContainer.current, {
      center: SONA_CENTER,
      zoom: 17,
      zoomControl: false,
      maxBounds: CAMPUS_BOUNDS,
      minZoom: 16,
      maxBoundsViscosity: 1.0
    });

    L.tileLayer(MAP_LAYER, { 
      attribution: MAP_ATTRIBUTION,
      maxZoom: 22,
      maxNativeZoom: 20
    }).addTo(map);

    mapRef.current = map;

    selectableNodes.forEach(node => {
      if (typeof node.lat !== 'number' || typeof node.lng !== 'number') return;

      const iconColor = node.type === 'entry' ? '#ef4444' : node.type === 'building' ? '#3b82f6' : '#10b981';
      const icon = L.divIcon({
        className: 'custom-marker',
        html: `<div class="marker-dot" style="background: ${iconColor}; width: 14px; height: 14px; border: 2px solid white; border-radius: 50%; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });

      L.marker([node.lat, node.lng], { icon })
        .addTo(map)
        .on('click', () => {
          setSelectedNode(node);
          // Auto-open drawer to show info if it's mobile, or just let sidebar stay on desktop
          if (window.innerWidth < 768) setDrawerOpen(false);
          map.flyTo([node.lat, node.lng], 19, { duration: 1 });
        });
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [selectableNodes]);

  const handleMyLocation = () => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setIsLocating(false);
        mapRef.current?.flyTo([latitude, longitude], 19);
        
        let minVal = Infinity;
        let nearestId = startId;
        selectableNodes.forEach(n => {
          const d = getDistance(latitude, longitude, n.lat, n.lng);
          if (d < minVal) { minVal = d; nearestId = n.id; }
        });
        setStartId(nearestId);

        if (userMarkerRef.current) {
          userMarkerRef.current.setLatLng([latitude, longitude]);
        } else {
          const userIcon = L.divIcon({
            className: 'user-location-marker',
            html: `<div class="relative flex items-center justify-center"><div class="absolute w-8 h-8 bg-blue-500/40 rounded-full animate-ping"></div><div class="w-5 h-5 bg-blue-600 border-2 border-white rounded-full shadow-lg"></div></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          });
          userMarkerRef.current = L.marker([latitude, longitude], { icon: userIcon, zIndexOffset: 1000 }).addTo(mapRef.current);
        }
      },
      () => setIsLocating(false),
      { enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    if (path && mapRef.current) {
      if (polylineRef.current) polylineRef.current.remove();
      
      const validPoints = path.nodes
        .filter(n => typeof n.lat === 'number' && typeof n.lng === 'number')
        .map(n => [n.lat, n.lng]);
      
      if (validPoints.length < 2) return;

      const group = L.featureGroup([
        L.polyline(validPoints, { color: '#ffffff', weight: 8, opacity: 0.5 }),
        L.polyline(validPoints, { color: '#3b82f6', weight: 5, opacity: 1, lineCap: 'round', lineJoin: 'round' })
      ]).addTo(mapRef.current);
      
      polylineRef.current = group;
      mapRef.current.fitBounds(group.getBounds(), { padding: [100, 100], animate: true });
      speak(path.instructions[0]);
    }
  }, [path, speak]);

  const handleRoute = () => {
    const hasStart = CAMPUS_DATA.nodes.some(n => n.id === startId);
    const hasEnd = CAMPUS_DATA.nodes.some(n => n.id === endId);

    if (!hasStart || !hasEnd) {
      alert("Selected locations are not currently available.");
      return;
    }

    const res = findShortestPath(startId, endId);
    if (res) {
      setPath(res);
      setActiveStepIndex(0);
      if (window.innerWidth < 768) setDrawerOpen(false);
      setSelectedNode(null);
    } else {
      speak("No walkway route found between these two locations.");
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row h-full w-full bg-slate-900 overflow-hidden relative font-sans text-slate-100">
      <style>{`
        .custom-marker { background: none; border: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
      
      {/* Sidebar (Desktop) / Drawer (Mobile) */}
      <div className={`
        fixed bottom-0 left-0 right-0 z-[1002] bg-slate-900/95 backdrop-blur-3xl border-t border-white/10 
        transition-all duration-500 shadow-[0_-20px_60px_rgba(0,0,0,0.8)] 
        ${drawerOpen ? 'h-[75vh]' : 'h-16'} 
        md:relative md:h-full md:min-w-[380px] md:max-w-[380px] md:border-r md:border-t-0 md:rounded-none rounded-t-[3rem] md:flex md:flex-col
      `}>
        <div onClick={() => setDrawerOpen(!drawerOpen)} className="w-full h-8 flex items-center justify-center cursor-pointer md:hidden">
          <div className="w-12 h-1.5 bg-white/10 rounded-full" />
        </div>
        
        <div className="px-7 flex flex-col h-full overflow-hidden">
          {/* Sona Map Header */}
          <div className="py-6 flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center overflow-hidden shadow-lg shadow-blue-500/20 shrink-0">
              <img src="sonamap.jpeg" alt="Sona Map Logo" className="w-full h-full object-cover" onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                const parent = (e.target as HTMLImageElement).parentElement;
                if (parent) {
                  parent.innerHTML = '<div class="w-full h-full bg-blue-600 flex items-center justify-center font-black text-white">S</div>';
                }
              }} />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">Sona Map</h1>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Campus Navigator</p>
            </div>
          </div>

          {!path ? (
            <div className="flex flex-col h-full">
              <div className="mb-6 bg-white/5 p-5 rounded-3xl border border-white/5 shadow-inner">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-500 font-bold px-1 uppercase tracking-wider">Starting Point</label>
                    <select value={startId} onChange={e => setStartId(e.target.value)} className="w-full bg-slate-800/50 py-3 px-3 rounded-xl text-sm font-bold text-white outline-none appearance-none border border-white/5">
                      {selectableNodes.map(n => <option key={n.id} value={n.id} className="bg-slate-900">{n.name}</option>)}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-500 font-bold px-1 uppercase tracking-wider">Destination</label>
                    <select value={endId} onChange={e => setEndId(e.target.value)} className="w-full bg-slate-800/50 py-3 px-3 rounded-xl text-sm font-bold text-white outline-none appearance-none border border-white/5">
                      {selectableNodes.map(n => <option key={n.id} value={n.id} className="bg-slate-900">{n.name}</option>)}
                    </select>
                  </div>
                </div>
                <button onClick={handleRoute} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-500/20 transition-all mt-6 text-xs uppercase tracking-widest">Generate Route</button>
              </div>

              <div className="relative mb-4">
                <input 
                  type="text" 
                  placeholder="Quick Search..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm font-bold text-white outline-none placeholder:text-slate-600 focus:border-blue-500/50 transition-colors"
                />
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar pb-32">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Campus Locations</h4>
                <div className="grid grid-cols-1 gap-2">
                  {filteredNodes.map(n => (
                    <button key={n.id} onClick={() => { setEndId(n.id); setSelectedNode(n); mapRef.current?.flyTo([n.lat, n.lng], 19, { duration: 1 }); }} className="w-full flex items-center gap-4 p-4 hover:bg-white/5 rounded-2xl transition-all group">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-xl shrink-0 group-hover:bg-blue-500/20 group-hover:text-blue-400 transition-colors">
                        {n.type === 'building' ? '🏢' : n.type === 'entry' ? '🏁' : '📍'}
                      </div>
                      <div className="text-left overflow-hidden">
                        <p className="text-sm font-bold text-white group-hover:text-blue-400 truncate transition-colors">{n.name}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{n.type}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <button onClick={() => setPath(null)} className="flex items-center gap-2 text-blue-400 font-bold text-sm bg-blue-400/10 px-4 py-2 rounded-xl">← Back</button>
                <div className="text-right">
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Total Distance</p>
                  <p className="text-xl font-black text-white">{path.totalDistance}m</p>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pb-32">
                {path.instructions.map((step, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => { 
                      setActiveStepIndex(idx); 
                      const target = path.nodes[idx];
                      if (target && typeof target.lat === 'number') {
                        mapRef.current?.flyTo([target.lat, target.lng], 20); 
                      }
                      speak(step); 
                    }} 
                    className={`w-full text-left p-6 rounded-3xl border transition-all flex items-center gap-5 ${activeStepIndex === idx ? 'bg-blue-600 border-blue-400 text-white shadow-2xl scale-[1.02]' : 'bg-white/5 border-transparent text-slate-400'}`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${activeStepIndex === idx ? 'bg-white text-blue-600 shadow-lg' : 'bg-white/5 text-slate-500'}`}>{idx + 1}</div>
                    <p className="text-sm font-bold flex-1 leading-tight">{step}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Map Viewport */}
      <div className="relative flex-1 h-full w-full flex flex-col overflow-hidden">
        {/* Top Controls Overlay */}
        <div className="absolute top-4 left-4 right-4 z-[1001] flex items-center justify-between pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-2">
            <button onClick={() => setVoiceOn(!voiceOn)} className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all backdrop-blur-xl border border-white/10 ${voiceOn ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-900/80 text-slate-500'}`}>
              {voiceOn ? '🔊' : '🔇'}
            </button>
          </div>
          <div className="pointer-events-auto flex flex-col gap-2">
            <button onClick={handleMyLocation} disabled={isLocating} className={`w-14 h-14 rounded-2xl bg-slate-900/90 backdrop-blur-md shadow-2xl border border-white/10 flex items-center justify-center text-blue-500 active:scale-90 transition-all ${isLocating ? 'animate-pulse' : ''}`}>
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            </button>
          </div>
        </div>

        {/* Map Container */}
        <div ref={mapContainer} className="flex-1 h-full w-full bg-slate-950 z-[1]" />

        {/* Floating Info Card (Mobile & Overlay) */}
        {selectedNode && (
          <div className="absolute left-4 right-4 bottom-24 z-[1005] max-w-md mx-auto md:left-6 md:bottom-8 md:mx-0 animate-in slide-in-from-bottom-10 duration-300">
            <div className="bg-slate-900/95 backdrop-blur-2xl rounded-[2.5rem] p-7 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest rounded-md">{selectedNode.type}</span>
                    <h3 className="text-2xl font-bold text-white tracking-tight leading-none mt-1">{selectedNode.name}</h3>
                  </div>
                  <button onClick={() => setSelectedNode(null)} className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-full flex items-center justify-center text-slate-400 transition-colors">✕</button>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed mb-6">{selectedNode.description || "Academic or support facility within Sona College campus."}</p>
                <button onClick={() => { setEndId(selectedNode.id); handleRoute(); }} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"/></svg> Get Directions
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
