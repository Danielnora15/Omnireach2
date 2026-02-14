
import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import { GoogleGenAI } from "@google/genai";
import { ReachStep, PlanMetadata } from '../types';

interface HeaderProps {
  steps: ReachStep[];
  metadata: PlanMetadata;
}

export const Header: React.FC<HeaderProps> = ({ steps, metadata }) => {
  const [isExporting, setIsExporting] = useState(false);

  const getAIRecommendation = async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const finalReach = steps[steps.length - 1]?.cumulativeReach;
      
      const prompt = `Actúa como un Director de Planificación de Medios senior de la agencia MEDIÁTICA. 
      Proporciona un informe ejecutivo de optimización para:
      Cliente: ${metadata.clientName || 'N/D'}
      Campaña: ${metadata.campaignName || 'N/D'}
      Alcance Final: ${finalReach}%
      
      El informe debe incluir:
      1. ANÁLISIS DE EFICIENCIA DEL MIX.
      2. RECOMENDACIONES DE OPTIMIZACIÓN BASADAS EN SAINSBURY.
      3. PRÓXIMOS PASOS ESTRATÉGICOS.

      Tono profesional, experto y ejecutivo. Sin demasiados símbolos. Máximo 300 palabras.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      return response.text || 'No se pudo generar la recomendación en este momento.';
    } catch (err) {
      console.error('Error fetching AI insight for PDF:', err);
      return 'Error al conectar con el motor de IA estratégico.';
    }
  };

  const exportAIRecommendationPDF = (aiText: string, dateStr: string) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const darkSlate: [number, number, number] = [15, 23, 42];
    const primaryBlue: [number, number, number] = [0, 48, 180];

    // Header
    doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('INFORME ESTRATÉGICO IA', 15, 20);
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`MEDIÁTICA OMNIREACH PRO • ${dateStr}`, 15, 30);

    // Metadata
    doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('DIRIGIDO A:', 15, 55);
    doc.setFont('helvetica', 'normal');
    doc.text(`${metadata.clientName || 'N/D'} - ${metadata.campaignName || 'N/D'}`, 15, 62);

    // AI Content
    doc.setFontSize(11);
    doc.setTextColor(40, 40, 40);
    const splitText = doc.splitTextToSize(aiText, pageWidth - 30);
    doc.text(splitText, 15, 80);

    // Footer
    const finalY = doc.internal.pageSize.getHeight() - 20;
    doc.setDrawColor(200, 200, 200);
    doc.line(15, finalY - 5, pageWidth - 15, finalY - 5);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Este documento contiene recomendaciones generadas por inteligencia artificial estratégica para uso exclusivo de MEDIÁTICA y sus clientes.', 15, finalY);

    doc.save(`MEDIATICA_IA_RECOMENDACION_${metadata.clientName || 'PLAN'}_${dateStr.replace(/\//g, '-')}.pdf`);
  };

  const exportToPDF = async () => {
    if (steps.length === 0) {
      alert('Agregue al menos un medio para exportar el reporte.');
      return;
    }

    setIsExporting(true);
    try {
      await new Promise(r => setTimeout(r, 500));

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      
      const primaryBlue: [number, number, number] = [0, 48, 180];
      const darkSlate: [number, number, number] = [15, 23, 42];
      const lightSlate: [number, number, number] = [148, 163, 184];
      const bgSlate: [number, number, number] = [248, 250, 252];

      const currentDay = new Date().toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });

      // 1. HEADER REPORT
      doc.setFillColor(darkSlate[0], darkSlate[1], darkSlate[2]);
      doc.rect(0, 0, pageWidth, 55, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('MEDIÁTICA', 15, 22);
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(60, 200, 100); 
      doc.text('OMNIREACH • INTELLIGENT MEDIA PLANNING ENGINE', 15, 33);
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('ESTRATEGIA DE ALCANCE ACUMULADO', 15, 45);
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(180, 180, 180);
      doc.text(`FECHA DE REALIZACIÓN: ${currentDay}`, pageWidth - 15, 50, { align: 'right' });

      // 2. METADATA
      let currentY = 65;
      doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('DETALLES DEL PROYECTO', 15, currentY);
      
      currentY += 8;
      doc.setFontSize(8);
      doc.setTextColor(lightSlate[0], lightSlate[1], lightSlate[2]);
      doc.text('CLIENTE', 15, currentY);
      doc.text('CAMPAÑA', 70, currentY);
      doc.text('TAMAÑO DEL UNIVERSO', 140, currentY);
      
      currentY += 5;
      doc.setFontSize(10);
      doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
      doc.setFont('helvetica', 'bold');
      doc.text((metadata.clientName || 'N/D').toUpperCase(), 15, currentY);
      doc.text((metadata.campaignName || 'N/D').toUpperCase(), 70, currentY);
      doc.text(metadata.universeSize > 0 ? metadata.universeSize.toLocaleString() : 'N/D', 140, currentY);

      // 3. SUMMARY BOX
      currentY += 15;
      doc.setFillColor(bgSlate[0], bgSlate[1], bgSlate[2]);
      doc.roundedRect(15, currentY, pageWidth - 30, 30, 2, 2, 'F');
      
      const finalReachPercent = steps[steps.length - 1].cumulativeReach;
      const absoluteReach = (finalReachPercent / 100) * metadata.universeSize;

      doc.setFontSize(8);
      doc.setTextColor(lightSlate[0], lightSlate[1], lightSlate[2]);
      doc.text('ALCANCE TOTAL (%)', 25, currentY + 10);
      doc.text('IMPACTO ABSOLUTO (PERSONAS)', 110, currentY + 10);
      
      doc.setFontSize(18);
      doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
      doc.setFont('helvetica', 'bold');
      doc.text(`${finalReachPercent}%`, 25, currentY + 20);
      doc.text(metadata.universeSize > 0 ? absoluteReach.toLocaleString(undefined, { maximumFractionDigits: 0 }) : '—', 110, currentY + 20);

      currentY += 40;

      // 4. CHART SECTION
      const chartElement = document.getElementById('reach-chart-container');
      if (chartElement) {
        try {
          const canvas = await html2canvas(chartElement, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
          const imgData = canvas.toDataURL('image/png');
          const imgWidth = pageWidth - 30;
          const imgHeight = (canvas.height * imgWidth) / canvas.width;
          if (currentY + imgHeight > 260) { doc.addPage(); currentY = 20; }
          doc.addImage(imgData, 'PNG', 15, currentY, imgWidth, imgHeight);
          currentY += imgHeight + 15;
        } catch (e) { console.error('Error rendering chart', e); }
      }

      // 5. DATA TABLE
      autoTable(doc, {
        startY: currentY,
        head: [['#', 'CANAL SELECCIONADO', 'ALCANCE %', 'PERSONAS EST.', 'ACUMULADO']],
        body: steps.map((s, i) => [
          i + 1,
          s.channelName.toUpperCase(),
          `${s.individualReach}%`,
          metadata.universeSize > 0 ? ((s.individualReach / 100) * metadata.universeSize).toLocaleString(undefined, { maximumFractionDigits: 0 }) : '—',
          `${s.cumulativeReach}%`
        ]),
        headStyles: { fillColor: darkSlate, textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
        styles: { fontSize: 8, cellPadding: 3 },
        columnStyles: { 4: { fontStyle: 'bold', textColor: primaryBlue, halign: 'right' } },
        margin: { left: 15, right: 15 }
      });
      
      const finalY = (doc as any).lastAutoTable.finalY || currentY;
      doc.setFontSize(8); doc.setFont('helvetica', 'italic'); doc.setTextColor(150, 150, 150);
      doc.text(`Análisis realizado el día ${currentDay} utilizando el motor OMNIREACH PRO de MEDIÁTICA.`, 15, finalY + 15);
      doc.text('El alcance multimedia ha sido estimado a través del Método Sainsbury sobre el tamaño de universo proporcionado.', 15, finalY + 20);
      
      // Guardar primer archivo
      doc.save(`MEDIATICA_REACH_REPORT_${metadata.clientName || 'PLAN'}_${currentDay.replace(/\//g, '-')}.pdf`);
      
      // 6. GENERAR Y GUARDAR SEGUNDO ARCHIVO (IA)
      const aiRecommendation = await getAIRecommendation();
      exportAIRecommendationPDF(aiRecommendation, currentDay);
      
    } catch (error) {
      console.error('Error al generar PDF:', error);
      alert('Error al generar los reportes profesionales.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 h-18 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img 
            id="main-logo"
            src="https://raw.githubusercontent.com/mediatica-agency/assets/main/logo-mediatica.png" 
            alt="Mediática Logo" 
            className="h-10 md:h-12 w-auto"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
          <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
          <div className="hidden md:block">
            <h1 className="text-lg font-extrabold tracking-tight text-slate-800 leading-none">
              OMNI<span className="text-blue-600">REACH</span>
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-[10px] text-slate-400 font-bold uppercase">
                {metadata.clientName || 'Planning System'}
              </p>
              <span className="text-[10px] text-slate-200">•</span>
              <p className="text-[10px] text-blue-500 font-bold uppercase">
                {new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-500">
            <button 
              onClick={exportToPDF}
              disabled={isExporting || steps.length === 0}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                steps.length === 0 
                ? 'text-slate-300 cursor-not-allowed' 
                : 'text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 shadow-sm'
              }`}
            >
              {isExporting ? (
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent animate-spin rounded-full"></div>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}
              {isExporting ? 'Generando 2 Archivos...' : 'Exportar Pack Reportes'}
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="bg-slate-900 text-white px-5 py-2 rounded-lg hover:bg-slate-800 transition-all shadow-md shadow-slate-200"
            >
              Nuevo Plan
            </button>
          </nav>
          
          <button 
            onClick={exportToPDF}
            disabled={isExporting || steps.length === 0}
            className="lg:hidden p-2 text-blue-600 bg-blue-50 rounded-lg border border-blue-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};
