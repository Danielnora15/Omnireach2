import React, { useState } from 'react';
import { MediaChannel, PlanMetadata } from '../types';

interface MediaPlannerProps {
  onAdd: (name: string, reach: number, icon?: string) => void;
  onUpdate: (id: string, reach: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  mediaList: MediaChannel[];
  metadata: PlanMetadata;
  onMetadataChange: (key: keyof PlanMetadata, value: string | number) => void;
}

const mediaIcons = [
  { id: 'tv', label: 'TV', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4h10a2 2 0 012 2v8a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2zm0 14h10m-5-4v4" /></svg> },
  { id: 'smartphone', label: 'Social', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg> },
  { id: 'radio', label: 'Radio', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><circle cx="12" cy="12" r="3" /></svg> },
  { id: 'laptop', label: 'Web', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg> },
  { id: 'megaphone', label: 'Ads', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg> },
  { id: 'billboard', label: 'OOH', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5h16v10H4zM4 15v4m16-4v4m-8-14v10" /></svg> },
  { id: 'video', label: 'YouTube', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg> },
  { id: 'search', label: 'Search', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg> },
];

export const MediaPlanner: React.FC<MediaPlannerProps> = ({ 
  onAdd, 
  onUpdate,
  onRemove, 
  onClear, 
  mediaList,
  metadata,
  onMetadataChange
}) => {
  const [name, setName] = useState('');
  const [reach, setReach] = useState<string>('');
  const [selectedIconId, setSelectedIconId] = useState<string>('megaphone');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && reach) {
      const reachVal = parseFloat(reach);
      if (reachVal >= 0 && reachVal <= 100) {
        onAdd(name, reachVal, selectedIconId);
        setName('');
        setReach('');
      }
    }
  };

  const handleStartEdit = (media: MediaChannel) => {
    setEditingId(media.id);
    setEditValue(media.reach.toString());
  };

  const handleSaveEdit = (id: string) => {
    const val = parseFloat(editValue);
    if (!isNaN(val) && val >= 0 && val <= 100) {
      onUpdate(id, val);
    }
    setEditingId(null);
  };

  const commonChannels = [
    { name: 'TV Abierta', icon: 'tv' },
    { name: 'TV Cable', icon: 'tv' },
    { name: 'Radio FM', icon: 'radio' },
    { name: 'Redes Sociales', icon: 'smartphone' },
    { name: 'Vía Pública', icon: 'billboard' },
    { name: 'Display Ads', icon: 'laptop' },
    { name: 'Search', icon: 'search' },
    { name: 'YouTube', icon: 'video' },
    { name: 'TikTok', icon: 'smartphone' },
    { name: 'Google', icon: 'search' },
    { name: 'Meta', icon: 'smartphone' },
    { name: 'CTV', icon: 'tv' },
    { name: 'DOOH', icon: 'billboard' }
  ];

  const getIconById = (id?: string) => {
    const found = mediaIcons.find(i => i.id === id);
    return found ? found.icon : mediaIcons[4].icon; // Default megaphone
  };

  return (
    <div className="space-y-6">
      {/* Sección de Metadatos del Plan */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
           <img src="https://raw.githubusercontent.com/mediatica-agency/assets/main/logo-mediatica.png" alt="" className="w-24 h-auto" />
        </div>

        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
          Configuración del Proyecto
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Tamaño del Universo (Audiencia Total)</label>
            <div className="relative">
              <input 
                type="number"
                value={metadata.universeSize || ''}
                onChange={(e) => onMetadataChange('universeSize', parseInt(e.target.value) || 0)}
                placeholder="Ej: 1500000"
                className="w-full px-4 py-2 bg-blue-50/30 border border-blue-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-bold text-blue-900"
              />
              <div className="absolute right-4 top-2 text-blue-300">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 italic font-medium">Este valor se usará para calcular el impacto absoluto.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Cliente</label>
              <input 
                type="text"
                value={metadata.clientName}
                onChange={(e) => onMetadataChange('clientName', e.target.value)}
                placeholder="Marca"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Planificador</label>
              <input 
                type="text"
                value={metadata.plannerName}
                onChange={(e) => onMetadataChange('plannerName', e.target.value)}
                placeholder="Nombre"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Campaña</label>
              <input 
                type="text"
                value={metadata.campaignName}
                onChange={(e) => onMetadataChange('campaignName', e.target.value)}
                placeholder="Ej: Lanzamiento Q3"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Periodo</label>
              <input 
                type="text"
                value={metadata.planningMonth}
                onChange={(e) => onMetadataChange('planningMonth', e.target.value)}
                placeholder="Ej: Septiembre 2024"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <div className="w-1.5 h-6 bg-green-500 rounded-full"></div>
          Añadir Canal al Mix
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Nombre del Medio</label>
            <input 
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: YouTube Campaña Q4"
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Categoría</label>
            <div className="grid grid-cols-4 gap-2">
              {mediaIcons.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedIconId(item.id)}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${
                    selectedIconId === item.id 
                      ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-sm' 
                      : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                  }`}
                >
                  {item.icon}
                  <span className="text-[10px] mt-1 font-bold uppercase tracking-tighter">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Alcance Estimado (%)</label>
            <div className="relative">
              <input 
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={reach}
                onChange={(e) => setReach(e.target.value)}
                placeholder="0 - 100"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-bold"
                required
              />
              <span className="absolute right-4 top-2 text-slate-400 font-bold text-sm">%</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Atajos Mediática</label>
            <div className="flex gap-2 flex-wrap">
              {commonChannels.map((chan) => (
                <button
                  key={chan.name}
                  type="button"
                  onClick={() => {
                    setName(chan.name);
                    setSelectedIconId(chan.icon);
                  }}
                  className="text-[10px] bg-slate-50 hover:bg-blue-600 hover:text-white text-slate-600 px-3 py-1.5 rounded-full transition-all border border-slate-200 hover:border-blue-600 font-bold"
                >
                  {chan.name}
                </button>
              ))}
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-[0.98]"
          >
            AÑADIR AL PLAN
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800">Mix Seleccionado</h2>
          {mediaList.length > 0 && (
            <button 
              onClick={onClear}
              className="text-[10px] text-red-500 hover:bg-red-50 px-2 py-1 rounded font-bold uppercase tracking-wider transition-all border border-transparent hover:border-red-100"
            >
              Resetear
            </button>
          )}
        </div>
        
        <div className="max-h-[400px] overflow-y-auto divide-y divide-slate-100">
          {mediaList.length > 0 ? (
            mediaList.map((media, idx) => (
              <div key={media.id} className="p-4 flex items-center justify-between group hover:bg-slate-50/80 transition-all">
                <div className="flex items-center gap-3 flex-grow">
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex-shrink-0 shadow-sm border border-blue-100">
                    {getIconById(media.icon)}
                  </div>
                  <div className="flex-grow">
                    <h4 className="font-bold text-slate-800 text-sm truncate max-w-[140px]" title={media.name}>
                      {media.name}
                    </h4>
                    {editingId === media.id ? (
                      <div className="flex items-center gap-2 mt-1">
                        <div className="relative w-24">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            autoFocus
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(media.id)}
                            className="w-full px-2 py-1 text-xs bg-white border border-blue-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                          />
                          <span className="absolute right-2 top-1 text-[10px] text-slate-400">%</span>
                        </div>
                        <button 
                          onClick={() => handleSaveEdit(media.id)}
                          className="bg-green-500 text-white p-1 rounded-md hover:bg-green-600 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <p 
                          className="text-xs text-slate-400 cursor-pointer hover:text-blue-600 flex items-center gap-1 group/reach"
                          onClick={() => handleStartEdit(media)}
                        >
                          Indiv: <span className="font-bold text-slate-700">{media.reach}%</span>
                        </p>
                        {metadata.universeSize > 0 && (
                          <span className="text-[10px] text-slate-300 font-bold">
                            ({((media.reach / 100) * metadata.universeSize).toLocaleString(undefined, { maximumFractionDigits: 0 })})
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => handleStartEdit(media)}
                    className="p-2 text-slate-300 hover:text-blue-500 rounded-lg hover:bg-blue-50 transition-all md:opacity-0 md:group-hover:opacity-100"
                    title="Editar"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2.5 2.5 0 113.536 3.536L12 14.036H8v-4z" />
                    </svg>
                  </button>
                  <button 
                    onClick={() => onRemove(media.id)}
                    className="p-2 text-slate-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all md:opacity-0 md:group-hover:opacity-100"
                    title="Eliminar"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center">
              <div className="bg-slate-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm text-slate-400 font-medium italic">Agregue medios para iniciar el análisis</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
