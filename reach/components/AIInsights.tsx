
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { MediaChannel, ReachStep } from '../types';

interface AIInsightsProps {
  mediaList: MediaChannel[];
  reachSteps: ReachStep[];
  onClose: () => void;
}

export const AIInsights: React.FC<AIInsightsProps> = ({ mediaList, reachSteps, onClose }) => {
  const [insight, setInsight] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generateInsights = async () => {
    if (!process.env.API_KEY) {
      setError('La configuración de la API no es válida. Contacte al administrador.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const finalReach = reachSteps[reachSteps.length - 1]?.cumulativeReach;
      
      const prompt = `Actúa como un Director de Planificación de Medios senior de la agencia MEDIÁTICA. 
      Analiza el siguiente plan de medios y proporciona una evaluación estratégica concisa siguiendo estos puntos:
      1. Eficiencia del Mix: ¿Es equilibrado?
      2. Recomendación de saturación: ¿Se puede mejorar el alcance neto?
      3. Próximos pasos tácticos.

      Mix de Medios: ${mediaList.map(m => `${m.name} (${m.reach}%)`).join(', ')}
      Alcance Acumulado Final: ${finalReach}%
      
      Utiliza la metodología Sainsbury. El tono debe ser profesional, ejecutivo y directo.
      No uses demasiados asteriscos. Limita la respuesta a 200 palabras.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setInsight(response.text || 'Análisis no disponible.');
    } catch (err: any) {
      console.error('Gemini Error:', err);
      setError('No se pudo conectar con el motor de IA. Intente en unos minutos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateInsights();
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(insight);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      ></div>
      
      <div className="bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="font-black text-slate-800 leading-tight">OMNIREACH Strategy AI</h3>
              <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Análisis Estratégico Real-Time</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-8 bg-white">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-1 bg-slate-100 rounded-full overflow-hidden mb-6">
                <div className="h-full bg-blue-600 w-1/3 ai-shimmer rounded-full"></div>
              </div>
              <p className="text-slate-500 font-medium">Modelando recomendaciones estratégicas para MEDIÁTICA...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 p-6 rounded-2xl text-red-600 border border-red-100 text-center">
              <p className="font-bold mb-2">Error Estratégico</p>
              <p className="text-sm opacity-80 mb-4">{error}</p>
              <button 
                onClick={generateInsights}
                className="px-6 py-2 bg-red-600 text-white rounded-xl text-xs font-bold shadow-lg hover:bg-red-700 transition-all"
              >
                Reintentar Análisis
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {insight.split('\n').filter(line => line.trim()).map((line, i) => {
                const isHeading = line.startsWith('#') || (line.includes(':') && line.length < 50 && i < 3);
                return (
                  <p key={i} className={`${isHeading ? 'text-slate-900 font-bold text-base' : 'text-slate-600 text-sm leading-relaxed'}`}>
                    {line.replace(/[#*]/g, '').trim()}
                  </p>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
          <button 
            onClick={handleCopy}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              copied ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
            }`}
          >
            {copied ? (
              <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Copiado</>
            ) : (
              <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg> Copiar Texto</>
            )}
          </button>
          <div className="flex gap-2">
            <button 
              onClick={onClose}
              className="px-6 py-2.5 text-slate-500 font-bold text-xs uppercase tracking-widest hover:text-slate-800 transition-colors"
            >
              Cerrar
            </button>
            {!loading && !error && (
              <button 
                onClick={() => window.print()}
                className="px-6 py-2.5 bg-slate-900 text-white font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-800 transition-all shadow-lg"
              >
                Imprimir Informe
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
