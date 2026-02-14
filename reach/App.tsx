
import React, { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { MediaPlanner } from './components/MediaPlanner';
import { ReachChart } from './components/ReachChart';
import { AIInsights } from './components/AIInsights';
import { AIChatbot } from './components/AIChatbot';
import { MediaChannel, ReachStep, PlanMetadata } from './types';

const App: React.FC = () => {
  const [mediaList, setMediaList] = useState<MediaChannel[]>([]);
  const [metadata, setMetadata] = useState<PlanMetadata>({
    clientName: '',
    campaignName: '',
    planningMonth: '',
    plannerName: '',
    universeSize: 0
  });
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);

  const reachSteps = useMemo(() => {
    if (mediaList.length === 0) return [];

    const steps: ReachStep[] = [];
    let currentTotal = 0;

    mediaList.forEach((media, index) => {
      const reachVal = media.reach / 100;

      if (index === 0) {
        currentTotal = reachVal;
        steps.push({
          channelName: media.name,
          individualReach: media.reach,
          cumulativeReach: media.reach,
          calculationDescription: `Alcance inicial: ${media.reach}%`,
        });
      } else {
        const A = currentTotal;
        const B = reachVal;
        const result = (A + B) - (A * B);
        currentTotal = result;
        
        steps.push({
          channelName: media.name,
          individualReach: media.reach,
          cumulativeReach: parseFloat((result * 100).toFixed(2)),
          calculationDescription: `(${ (A * 100).toFixed(1) }% + ${ (B * 100).toFixed(1) }%) - (${ (A * 100).toFixed(1) }% * ${ (B * 100).toFixed(1) }%)`,
        });
      }
    });

    return steps;
  }, [mediaList]);

  const finalReachPercent = reachSteps.length > 0 ? reachSteps[reachSteps.length - 1].cumulativeReach : 0;
  const absoluteReach = (finalReachPercent / 100) * metadata.universeSize;

  const handleAddMedia = (name: string, reach: number, icon?: string) => {
    const newMedia: MediaChannel = {
      id: crypto.randomUUID(),
      name,
      reach,
      icon,
    };
    setMediaList([...mediaList, newMedia]);
  };

  const handleUpdateMedia = (id: string, newReach: number) => {
    setMediaList(prev => prev.map(m => m.id === id ? { ...m, reach: newReach } : m));
  };

  const handleRemoveMedia = (id: string) => {
    setMediaList(mediaList.filter(m => m.id !== id));
  };

  const handleClear = () => {
    if (confirm('¿Está seguro de que desea limpiar todo el plan?')) {
      setMediaList([]);
    }
  };

  const handleMetadataChange = (key: keyof PlanMetadata, value: string | number) => {
    setMetadata(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      <Header steps={reachSteps} metadata={metadata} />
      
      <main className="flex-grow container mx-auto px-4 py-8 lg:px-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Columna Izquierda: Inputs */}
          <div className="lg:col-span-5 space-y-6">
            <MediaPlanner 
              onAdd={handleAddMedia} 
              onUpdate={handleUpdateMedia}
              onRemove={handleRemoveMedia} 
              onClear={handleClear}
              mediaList={mediaList}
              metadata={metadata}
              onMetadataChange={handleMetadataChange}
            />
          </div>

          {/* Columna Derecha: Visualización */}
          <div className="lg:col-span-7 space-y-6">
            {mediaList.length > 0 ? (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Análisis Visual</h3>
                  <button 
                    onClick={() => setIsAIModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full text-xs font-bold shadow-lg hover:shadow-blue-200 transition-all hover:-translate-y-0.5"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Optimizar con IA
                  </button>
                </div>

                <ReachChart steps={reachSteps} />
                
                {/* Dashboard Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Alcance %</p>
                    <p className="text-4xl font-black text-blue-600 tracking-tighter">{finalReachPercent}%</p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Impacto Absoluto</p>
                    <p className="text-4xl font-black text-slate-900 tracking-tighter">
                      {metadata.universeSize > 0 ? absoluteReach.toLocaleString(undefined, { maximumFractionDigits: 0 }) : '—'}
                    </p>
                    <p className="text-[10px] text-slate-400 font-bold mt-1">Personas Alcanzadas</p>
                  </div>
                </div>

                <div className="mt-6 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/30">
                    <h2 className="text-lg font-bold text-slate-800">Cálculo de Progresión</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                          <th className="px-6 py-4">Canal</th>
                          <th className="px-6 py-4 text-center">Alcance %</th>
                          <th className="px-6 py-4">Impacto Est.</th>
                          <th className="px-6 py-4 text-right">Acumulado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {reachSteps.map((step, idx) => (
                          <tr key={idx} className="hover:bg-blue-50/30 transition-colors">
                            <td className="px-6 py-4">
                              <span className="font-bold text-slate-700 block">{step.channelName}</span>
                              <span className="text-[10px] text-slate-400">Paso #{idx + 1}</span>
                            </td>
                            <td className="px-6 py-4 text-center font-medium text-slate-600">{step.individualReach}%</td>
                            <td className="px-6 py-4">
                              <span className="text-xs font-bold text-slate-500">
                                {metadata.universeSize > 0 ? ((step.individualReach / 100) * metadata.universeSize).toLocaleString(undefined, { maximumFractionDigits: 0 }) : '—'}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <span className={`text-lg font-black ${idx === reachSteps.length - 1 ? 'text-blue-600' : 'text-slate-400'}`}>
                                {step.cumulativeReach}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-12 bg-white rounded-[2rem] border-2 border-dashed border-slate-200">
                <div className="bg-blue-50 p-6 rounded-full mb-6">
                  <svg className="w-16 h-16 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Potencie su Estrategia</h3>
                <p className="text-slate-400 mt-4 max-w-sm font-medium leading-relaxed">
                  Ingrese los parámetros de su campaña y el tamaño del universo para calcular el impacto real de su mix de medios.
                </p>
                <div className="mt-8 flex gap-3">
                   <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce"></div>
                   <div className="w-2 h-2 rounded-full bg-blue-400 animate-bounce [animation-delay:-.15s]"></div>
                   <div className="w-2 h-2 rounded-full bg-blue-300 animate-bounce [animation-delay:-.3s]"></div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {isAIModalOpen && (
        <AIInsights 
          mediaList={mediaList} 
          reachSteps={reachSteps} 
          onClose={() => setIsAIModalOpen(false)} 
        />
      )}

      <AIChatbot 
        mediaList={mediaList} 
        reachSteps={reachSteps} 
        metadata={metadata} 
      />
      
      <footer className="bg-white border-t border-slate-100 py-10 mt-12">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold">M</div>
             <span className="text-slate-400 font-bold text-sm">MEDIÁTICA &copy; {new Date().getFullYear()}</span>
          </div>
          <div className="flex gap-8 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <a href="#" className="hover:text-blue-600 transition-colors">Metodología</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Privacidad</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Soporte</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
