
import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldAlert, Siren, Map, Lock, Radio, Zap, Eye, 
  HeartPulse, Bot, X, Loader2, Bike, PhoneCall, Lightbulb, Wallet,
  Activity, Users, Database, BrainCircuit, Clock, Gavel, Network
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// --- CONSTANTES DEL SISTEMA EXECUTOR-IA ---
const ZONES = {
  'ALL': { name: 'Lima Metropolitana (Global)', cameras: 8200, drones: 1200 },
  'NORTE': { name: 'Lima Norte (SJL/Comas)', cameras: 2100, drones: 300 },
  'ESTE': { name: 'Lima Este (Ate/La Molina)', cameras: 2050, drones: 280 },
  'SUR': { name: 'Lima Sur (VES/Chorrillos)', cameras: 1850, drones: 240 },
  'CENTRAL': { name: 'Lima Central (Cercado)', cameras: 1600, drones: 180 },
  'CALLAO': { name: 'Callao (Puerto)', cameras: 600, drones: 100 },
};

const EXECUTOR_PROMPT_CONTEXT = `
Eres el núcleo IA del sistema 'EXECUTOR-IA'. Tu misión es orquestar la respuesta anti-extorsión.
ARQUITECTURA TÉCNICA DISPONIBLE:
1. Sensores: Cámaras Hikvision 4K, Botones Nordic nRF9160, Micrófonos MEMS.
2. Modelos IA: LSTM (Análisis de voz/estrés), XGBoost (Fraude financiero), CNN (Reconocimiento facial).
3. Activos: Drones Térmicos, Patrullas GOREX, Bloqueo Semafórico, Congelamiento UIF.

Al analizar alertas, DEBES:
- Identificar qué modelo IA (LSTM/XGBoost/CNN) detectó la amenaza.
- Calcular el T-Time (Tiempo desde inicio del evento).
- Recomendar acciones de los 4 Pilares: Prevención, Táctica, Financiera, Rehabilitación.
`;

const App = () => {
  const [activeTab, setActiveTab] = useState('operational'); 
  const [currentZone, setCurrentZone] = useState<keyof typeof ZONES>('ALL');
  const [alerts, setAlerts] = useState<any[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Data Simulada Viva
  const [liveStats, setLiveStats] = useState({
    activeIncidents: 3,
    responseAvg: 48, // segundos
    frozenAssets: 142500, // Soles
    recoveredVictims: 88, // %
    uptime: 99.95
  });

  // Estados para integración IA Gemini
  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);

  // Efecto de Reloj y Generador de Eventos
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    const eventGen = setInterval(() => {
      if (Math.random() > 0.7) {
        const newAlert = generateRandomAlert(currentZone);
        setAlerts(prev => [newAlert, ...prev].slice(0, 6));
      }
    }, 4000);
    return () => { clearInterval(timer); clearInterval(eventGen); };
  }, [currentZone]);

  const generateRandomAlert = (zoneKey: string) => {
    const types = [
      { type: 'MOTO-2UP-DETECTADA', risk: 'MEDIO', model: 'CNN-Vision' },
      { type: 'DISPAROS-DETECTADOS', risk: 'CRÍTICO', model: 'LSTM-Audio' },
      { type: 'FRAUDE-YAPE-PATRÓN', risk: 'ALTO', model: 'XGBoost-Fin' },
      { type: 'BOTON-PANICO-BUS', risk: 'ALTO', model: 'Sensor-IoT' }
    ];
    
    const zonesList = zoneKey === 'ALL' ? Object.keys(ZONES).filter(k => k !== 'ALL') : [zoneKey];
    const selectedZone = zonesList[Math.floor(Math.random() * zonesList.length)];
    const alertType = types[Math.floor(Math.random() * types.length)];
    
    return {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      ...alertType,
      zone: selectedZone,
      location: `${ZONES[selectedZone as keyof typeof ZONES].name.split(' ')[1]} - Sector ${Math.floor(Math.random()*10)}`,
      status: 'ACTIVO',
      timeline: Math.floor(Math.random() * 30) // Segundos transcurridos
    };
  };

  const analyzeAlertWithGemini = async (alert: any) => {
    setIsAnalyzing(true);
    setAiAnalysis(null);

    const prompt = `
      ${EXECUTOR_PROMPT_CONTEXT}
      
      ANALIZA ESTA ALERTA EN CURSO:
      ID: ${alert.id}
      TIPO: ${alert.type}
      MODELO DETECCIÓN: ${alert.model}
      ZONA: ${alert.zone}
      TIEMPO TRANSCURRIDO: ${alert.timeline} segundos.

      Genera un JSON estricto con:
      {
        "threat_assessment": "Texto técnico breve sobre la amenaza.",
        "ai_confidence": "Porcentaje de confianza (ej. 98.5%)",
        "immediate_actions": ["Acción 1 (0s)", "Acción 2 (30s)", "Acción 3 (90s)"],
        "resources_deployed": ["Drones", "Patrullas", "Ambulancia"],
        "financial_lock": "Estado de bloqueo UIF (si aplica)",
        "victim_protocol": "Acción psicológica recomendada"
      }
    `;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });

      const text = response.text;
      if (text) setAiAnalysis(JSON.parse(text));
    } catch (error) {
      console.error(error);
      setAiAnalysis({ threat_assessment: "Error de conexión con EXECUTOR-CORE." });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAlertClick = (alert: any) => {
    setSelectedAlert(alert);
    setAiAnalysis(null);
    setIsAnalyzing(false);
  };

  const renderOperationalView = () => (
    <div className="h-full flex flex-col gap-4">
        {/* KPI ROW */}
        <div className="grid grid-cols-4 gap-4">
            <div className="bg-slate-800 p-3 rounded border-l-4 border-cyan-500">
                <div className="text-xs text-slate-400 uppercase">Tiempo Respuesta</div>
                <div className="text-2xl font-mono text-cyan-400">{liveStats.responseAvg}s</div>
                <div className="text-[10px] text-slate-500">Meta: &lt;90s</div>
            </div>
            <div className="bg-slate-800 p-3 rounded border-l-4 border-orange-500">
                <div className="text-xs text-slate-400 uppercase">Cámaras {ZONES[currentZone].name.split(' ')[0]}</div>
                <div className="text-2xl font-mono text-white">{ZONES[currentZone].cameras}</div>
                <div className="text-[10px] text-orange-400">99.8% Uptime</div>
            </div>
             <div className="bg-slate-800 p-3 rounded border-l-4 border-red-500">
                <div className="text-xs text-slate-400 uppercase">Drones en Aire</div>
                <div className="text-2xl font-mono text-white">{Math.floor(ZONES[currentZone].drones * 0.4)}</div>
                <div className="text-[10px] text-slate-500">Total Flota: {ZONES[currentZone].drones}</div>
            </div>
            <div className="bg-slate-800 p-3 rounded border-l-4 border-green-500">
                <div className="text-xs text-slate-400 uppercase">Tasa Éxito</div>
                <div className="text-2xl font-mono text-green-400">91%</div>
                <div className="text-[10px] text-slate-500">Capturas/Interdicciones</div>
            </div>
        </div>

        {/* MAPA TÁCTICO AVANZADO */}
        <div className="flex-1 bg-slate-900 rounded-xl border border-slate-800 relative overflow-hidden group">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
            <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                <Map size={400} className="text-cyan-900" />
            </div>
            
            {/* Simulación de Recursos en Mapa */}
            {Array.from({ length: 8 }).map((_, i) => (
                <div key={`drone-${i}`} className="absolute animate-pulse" style={{ top: `${20 + Math.random()*60}%`, left: `${20 + Math.random()*60}%` }}>
                    <div className="flex flex-col items-center">
                        <Eye size={16} className="text-cyan-400" />
                        <span className="text-[8px] text-cyan-500 bg-slate-900/80 px-1 rounded border border-cyan-900">DRON-{i+1}</span>
                    </div>
                </div>
            ))}

            {/* Alertas Activas en Mapa */}
            {alerts.filter(a => a.status === 'ACTIVO').slice(0,3).map((alert) => (
                <div key={alert.id} 
                     className="absolute cursor-pointer hover:scale-110 transition-transform z-10" 
                     style={{ top: `${30 + Math.random()*40}%`, left: `${30 + Math.random()*40}%` }}
                     onClick={() => handleAlertClick(alert)}
                >
                    <div className="relative">
                        <div className="absolute -inset-4 bg-red-500/20 rounded-full animate-ping"></div>
                        <div className="bg-red-900 border-2 border-red-500 p-2 rounded-full text-white shadow-[0_0_15px_rgba(239,68,68,0.6)]">
                            {alert.type.includes('MOTO') ? <Bike size={20}/> : <Siren size={20}/>}
                        </div>
                        <div className="absolute top-full mt-1 left-1/2 -translate-x-1/2 bg-black/80 text-red-400 text-[10px] font-bold px-2 py-1 rounded whitespace-nowrap border border-red-900">
                            T+{alert.timeline}s
                        </div>
                    </div>
                </div>
            ))}

            <div className="absolute top-4 right-4 bg-slate-900/90 p-2 rounded border border-slate-700 text-[10px] font-mono text-slate-400">
                <div className="flex items-center gap-2 mb-1"><span className="w-2 h-2 rounded-full bg-cyan-500"></span> DRONES (Termal)</div>
                <div className="flex items-center gap-2 mb-1"><span className="w-2 h-2 rounded-full bg-orange-500"></span> MOTOS SOSPECHOSAS</div>
                <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-500"></span> CERCO ACTIVO</div>
            </div>
        </div>
    </div>
  );

  const renderFinancialView = () => (
    <div className="h-full flex flex-col gap-4">
        <div className="bg-yellow-900/10 border border-yellow-600/30 p-4 rounded-lg flex justify-between items-center">
            <div>
                <h3 className="text-yellow-500 font-bold text-lg flex items-center gap-2">
                    <Wallet size={20}/> ESCUDO FINANCIERO (Ley 32209)
                </h3>
                <p className="text-xs text-slate-400">Detección de grafos de pitufeo y congelamiento administrativo &lt;24h</p>
            </div>
            <div className="text-right">
                <div className="text-2xl font-mono text-white">S/. {liveStats.frozenAssets.toLocaleString()}</div>
                <div className="text-xs text-green-400">Fondos Extorsivos Congelados (Mes Actual)</div>
            </div>
        </div>

        <div className="flex-1 bg-slate-900 rounded-xl border border-slate-800 p-6 relative overflow-hidden flex items-center justify-center">
             {/* Visualización Abstracta de Grafos */}
             <div className="absolute inset-0 flex items-center justify-center">
                 <Network size={300} className="text-slate-800 opacity-50" />
             </div>
             
             <div className="relative z-10 grid grid-cols-3 gap-8 w-full max-w-4xl">
                 <div className="bg-slate-950 border border-slate-700 p-4 rounded-lg flex flex-col items-center text-center">
                     <div className="w-12 h-12 rounded-full bg-blue-900/50 flex items-center justify-center mb-2 border border-blue-500">
                         <Database size={20} className="text-blue-400"/>
                     </div>
                     <h4 className="text-slate-300 font-bold text-sm">Ingesta Yape/Plin</h4>
                     <p className="text-[10px] text-slate-500 mt-1">Procesando 15k tps</p>
                     <div className="mt-2 w-full h-1 bg-slate-800 rounded overflow-hidden">
                         <div className="h-full bg-blue-500 w-full animate-pulse"></div>
                     </div>
                 </div>

                 <div className="bg-slate-950 border border-yellow-700 p-4 rounded-lg flex flex-col items-center text-center shadow-[0_0_20px_rgba(234,179,8,0.1)]">
                     <div className="w-12 h-12 rounded-full bg-yellow-900/50 flex items-center justify-center mb-2 border border-yellow-500 animate-pulse">
                         <BrainCircuit size={20} className="text-yellow-400"/>
                     </div>
                     <h4 className="text-yellow-400 font-bold text-sm">XGBoost Fraud Model</h4>
                     <p className="text-[10px] text-slate-500 mt-1">Detección de patrones anómalos</p>
                     <div className="mt-2 text-xs font-mono text-yellow-200">RIESGO: 96.3%</div>
                 </div>

                 <div className="bg-slate-950 border border-red-700 p-4 rounded-lg flex flex-col items-center text-center">
                     <div className="w-12 h-12 rounded-full bg-red-900/50 flex items-center justify-center mb-2 border border-red-500">
                         <Lock size={20} className="text-red-400"/>
                     </div>
                     <h4 className="text-red-400 font-bold text-sm">UIF / SUNAT</h4>
                     <p className="text-[10px] text-slate-500 mt-1">Orden de Congelamiento</p>
                     <button className="mt-2 px-3 py-1 bg-red-600 text-white text-[10px] rounded font-bold hover:bg-red-500">
                         VER BLOQUEOS
                     </button>
                 </div>
             </div>
        </div>
    </div>
  );

  const renderSocialView = () => (
    <div className="h-full flex flex-col gap-4">
         <div className="bg-purple-900/10 border border-purple-600/30 p-4 rounded-lg flex justify-between items-center">
            <div>
                <h3 className="text-purple-400 font-bold text-lg flex items-center gap-2">
                    <HeartPulse size={20}/> MÓDULO SALVATAJE HUMANO
                </h3>
                <p className="text-xs text-slate-400">Rehabilitación integral de víctimas y soporte legal (6 meses)</p>
            </div>
            <div className="flex gap-6 text-right">
                 <div>
                    <div className="text-xl font-mono text-white">120</div>
                    <div className="text-[10px] text-slate-500">Psicólogos Activos</div>
                 </div>
                 <div>
                    <div className="text-xl font-mono text-green-400">88%</div>
                    <div className="text-[10px] text-slate-500">Tasa Recuperación</div>
                 </div>
            </div>
        </div>

        <div className="grid grid-cols-3 gap-4 flex-1">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
                <h4 className="text-xs font-bold text-slate-400 mb-3 uppercase">Cola de Atención Inmediata</h4>
                {[1,2,3,4].map(i => (
                    <div key={i} className="flex items-center gap-3 p-2 border-b border-slate-800 hover:bg-slate-800/50">
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold">V-{i*34}</div>
                        <div>
                            <div className="text-sm text-white">Caso #882{i} - Extorsión SMS</div>
                            <div className="text-[10px] text-red-400">Prioridad Alta • Espera: 2m</div>
                        </div>
                        <button className="ml-auto p-1 bg-purple-600 rounded text-white"><PhoneCall size={12}/></button>
                    </div>
                ))}
            </div>

            <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col">
                <h4 className="text-xs font-bold text-slate-400 mb-3 uppercase">Protocolo de Recuperación (6 Etapas)</h4>
                <div className="flex-1 flex items-center justify-between px-8 relative">
                    {/* Timeline Line */}
                    <div className="absolute left-8 right-8 top-1/2 h-1 bg-slate-800 -z-0"></div>
                    
                    {['Crisis (0-6h)', 'Estabilización (1-7d)', 'Proceso (2-4sem)', 'Legal (3-8sem)', 'Social (2-3m)', 'Resiliencia (3-6m)'].map((step, idx) => (
                        <div key={idx} className="relative z-10 flex flex-col items-center group cursor-pointer">
                            <div className={`w-4 h-4 rounded-full border-2 ${idx < 2 ? 'bg-green-500 border-green-500' : 'bg-slate-900 border-slate-600 group-hover:border-purple-400'} transition-colors`}></div>
                            <div className="mt-4 text-[10px] font-mono text-slate-400 text-center w-20">{step}</div>
                        </div>
                    ))}
                </div>
                 <div className="mt-4 p-3 bg-slate-950 rounded border border-slate-800">
                    <h5 className="text-sm text-white font-bold flex items-center gap-2"><Gavel size={14} className="text-blue-400"/> Estado Legal</h5>
                    <p className="text-xs text-slate-400 mt-1">La víctima V-3492 ha entrado en etapa de "Defensa Legal Integral". Abogado de oficio asignado (PUCP Consultorio).</p>
                </div>
            </div>
        </div>
    </div>
  );

  return (
    <div className="bg-slate-950 min-h-screen text-slate-200 font-sans selection:bg-cyan-500 selection:text-slate-900 relative overflow-hidden">
      
      {/* HEADER MAESTRO */}
      <header className="bg-slate-900 border-b border-slate-800 p-3 flex justify-between items-center sticky top-0 z-40 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="relative group cursor-pointer">
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative p-2 bg-slate-900 rounded-full border border-slate-700">
                 <Bot size={24} className="text-cyan-400" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-wider text-white flex items-center gap-2">
              EXECUTOR-IA <span className="text-[10px] bg-cyan-900/50 text-cyan-400 px-1 rounded border border-cyan-800">V8.2 MAESTRO</span>
            </h1>
            <p className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">Sistema Integral Anti-Extorsión</p>
          </div>
        </div>

        {/* SELECTOR DE ZONA OPERATIVA */}
        <div className="flex bg-slate-950 rounded-lg p-1 border border-slate-800">
            {Object.entries(ZONES).map(([key, data]) => (
                <button 
                    key={key}
                    onClick={() => setCurrentZone(key as keyof typeof ZONES)}
                    className={`px-3 py-1 text-[10px] font-bold rounded transition-all ${
                        currentZone === key 
                        ? 'bg-slate-800 text-white shadow-sm border border-slate-700' 
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                >
                    {key}
                </button>
            ))}
        </div>

        <div className="text-right">
            <div className="text-xs font-mono text-cyan-400">{currentTime.toLocaleTimeString()}</div>
            <div className="text-[10px] text-slate-600 font-bold">{currentTime.toLocaleDateString()}</div>
        </div>
      </header>

      <main className="p-4 h-[calc(100vh-64px)] grid grid-cols-12 gap-4">
        
        {/* BARRA LATERAL NAVEGACIÓN */}
        <aside className="col-span-2 flex flex-col gap-2 h-full">
          {[
            { id: 'operational', label: 'TACTICAL OPS', sub: 'Respuesta 90s', icon: <Zap size={18} />, color: 'cyan' },
            { id: 'financial', label: 'FINANCIAL INTEL', sub: 'Congelamiento', icon: <Wallet size={18} />, color: 'yellow' },
            { id: 'social', label: 'HUMAN RECOVERY', sub: 'Psicología/Legal', icon: <HeartPulse size={18} />, color: 'purple' }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full text-left p-4 rounded-xl flex items-center gap-3 transition-all border relative overflow-hidden group ${
                activeTab === tab.id 
                ? `bg-${tab.color}-950/40 text-white border-${tab.color}-500/50 shadow-[0_0_20px_rgba(0,0,0,0.4)]` 
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:bg-slate-800 hover:border-slate-700'
              }`}
            >
              {activeTab === tab.id && <div className={`absolute left-0 top-0 bottom-0 w-1 bg-${tab.color}-500`}></div>}
              <div className={`p-2 rounded-lg ${activeTab === tab.id ? `bg-${tab.color}-500/20 text-${tab.color}-400` : 'bg-slate-800'}`}>
                  {tab.icon}
              </div>
              <div>
                  <div className="font-bold text-sm tracking-tight">{tab.label}</div>
                  <div className="text-[9px] opacity-70 font-mono">{tab.sub}</div>
              </div>
            </button>
          ))}

          {/* FEED ALERTAS TIEMPO REAL */}
          <div className="flex-1 bg-slate-900 rounded-xl border border-slate-800 mt-2 flex flex-col overflow-hidden">
              <div className="p-3 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-2">
                      <Radio size={12} className="text-red-500 animate-pulse"/> Live Feed
                  </span>
                  <span className="text-[9px] bg-slate-800 px-1 rounded text-slate-500">{alerts.length} Activos</span>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
                  {alerts.map((alert) => (
                      <div 
                        key={alert.id}
                        onClick={() => handleAlertClick(alert)}
                        className={`p-2 rounded border cursor-pointer transition-all relative overflow-hidden ${
                            selectedAlert?.id === alert.id ? 'bg-slate-800 border-cyan-500' : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                          <div className="flex justify-between items-start">
                              <span className={`text-[9px] font-bold px-1 rounded border ${
                                  alert.risk === 'CRÍTICO' ? 'bg-red-950 text-red-400 border-red-900' : 'bg-orange-950 text-orange-400 border-orange-900'
                              }`}>
                                  {alert.type}
                              </span>
                              <span className="text-[9px] font-mono text-slate-500">{alert.time}</span>
                          </div>
                          <div className="mt-1 flex justify-between items-end">
                              <div>
                                  <div className="text-[10px] text-slate-300">{alert.location}</div>
                                  <div className="text-[9px] text-cyan-600">{alert.model}</div>
                              </div>
                              <div className="text-[10px] font-mono text-slate-400">T+{alert.timeline}s</div>
                          </div>
                          {/* Barra de Progreso Timeline */}
                          <div className="absolute bottom-0 left-0 h-0.5 bg-slate-800 w-full">
                              <div 
                                className={`h-full ${alert.timeline > 90 ? 'bg-red-500' : 'bg-cyan-500'}`} 
                                style={{width: `${Math.min((alert.timeline/90)*100, 100)}%`}}
                              ></div>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
        </aside>

        {/* ÁREA PRINCIPAL */}
        <div className="col-span-10 bg-slate-950/50 rounded-2xl flex flex-col">
            {activeTab === 'operational' && renderOperationalView()}
            {activeTab === 'financial' && renderFinancialView()}
            {activeTab === 'social' && renderSocialView()}
        </div>
      </main>

      {/* MODAL DE ANÁLISIS GEMINI EXECUTOR */}
      {selectedAlert && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-4xl shadow-2xl flex overflow-hidden max-h-[90vh]">
            {/* Columna Izquierda: Contexto */}
            <div className="w-1/3 bg-slate-950 p-6 border-r border-slate-800 flex flex-col">
                <div className="flex items-center gap-2 mb-6">
                    <ShieldAlert size={24} className="text-red-500"/>
                    <h2 className="text-lg font-bold text-white leading-tight">INCIDENTE<br/><span className="text-slate-500 text-sm">#{selectedAlert.id}</span></h2>
                </div>

                <div className="space-y-4 flex-1">
                    <div className="bg-slate-900 p-3 rounded border border-slate-800">
                        <div className="text-[10px] text-slate-500 uppercase">Detección IA</div>
                        <div className="text-cyan-400 font-mono text-sm">{selectedAlert.model}</div>
                    </div>
                    <div className="bg-slate-900 p-3 rounded border border-slate-800">
                        <div className="text-[10px] text-slate-500 uppercase">Zona Operativa</div>
                        <div className="text-white text-sm">{selectedAlert.zone}</div>
                    </div>
                    <div className="bg-slate-900 p-3 rounded border border-slate-800">
                        <div className="text-[10px] text-slate-500 uppercase">Timeline Actual</div>
                        <div className="text-orange-400 font-mono text-xl">T+{selectedAlert.timeline}s</div>
                        <div className="w-full bg-slate-800 h-1 mt-2 rounded-full overflow-hidden">
                            <div className="h-full bg-orange-500 animate-pulse" style={{width: '45%'}}></div>
                        </div>
                    </div>
                </div>

                <button onClick={() => setSelectedAlert(null)} className="mt-6 py-3 border border-slate-700 rounded text-slate-400 hover:bg-slate-800 hover:text-white transition-colors text-sm font-bold">
                    CERRAR VENTANA
                </button>
            </div>

            {/* Columna Derecha: Respuesta IA */}
            <div className="w-2/3 p-8 overflow-y-auto relative">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <Bot size={24} className="text-cyan-400"/> ORQUESTADOR EXECUTOR-IA
                </h3>

                {!aiAnalysis && !isAnalyzing && (
                    <div className="flex flex-col items-center justify-center h-64 text-center">
                        <p className="text-slate-400 mb-6 max-w-md">El sistema está listo para correlacionar 347 variables y generar un plan de respuesta táctica multisectorial.</p>
                        <button onClick={() => analyzeAlertWithGemini(selectedAlert)} className="px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded shadow-lg shadow-cyan-500/20 flex items-center gap-3 transition-all transform hover:scale-105">
                            <Zap size={20}/> EJECUTAR ANÁLISIS (3s)
                        </button>
                    </div>
                )}

                {isAnalyzing && (
                     <div className="flex flex-col items-center justify-center h-64 text-center">
                        <Loader2 size={40} className="text-cyan-500 animate-spin mb-4"/>
                        <p className="text-cyan-400 font-mono animate-pulse">ACCEDIENDO A C5i KAFKA STREAM...</p>
                        <p className="text-slate-500 text-xs mt-2">Correlacionando bases de datos RENIEC, PNP, UIF...</p>
                     </div>
                )}

                {aiAnalysis && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-slate-900 p-4 rounded-lg border-l-4 border-cyan-500">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-cyan-400 text-sm">EVALUACIÓN DE AMENAZA</h4>
                                <span className="text-xs font-mono bg-cyan-900/30 text-cyan-300 px-2 py-0.5 rounded">{aiAnalysis.ai_confidence || '99%'} CONFIDENCE</span>
                            </div>
                            <p className="text-slate-300 text-sm leading-relaxed">{aiAnalysis.threat_assessment}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                                <h4 className="font-bold text-white text-xs mb-3 flex items-center gap-2"><Clock size={14} className="text-orange-400"/> ACCIONES INMEDIATAS</h4>
                                <ul className="space-y-2">
                                    {aiAnalysis.immediate_actions?.map((act: string, i: number) => (
                                        <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                                            <span className="text-orange-500 mt-0.5">➜</span> {act}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                             <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                                <h4 className="font-bold text-white text-xs mb-3 flex items-center gap-2"><Network size={14} className="text-purple-400"/> RECURSOS ASIGNADOS</h4>
                                <div className="flex flex-wrap gap-2">
                                    {aiAnalysis.resources_deployed?.map((res: string, i: number) => (
                                        <span key={i} className="text-[10px] bg-slate-800 text-purple-300 px-2 py-1 rounded border border-slate-700">{res}</span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-red-950/20 border border-red-900/50 rounded-lg flex gap-4 items-start">
                             <Lock size={20} className="text-red-500 mt-1 shrink-0"/>
                             <div>
                                 <h4 className="text-red-400 font-bold text-sm">PROTOCOLO FINANCIERO UIF</h4>
                                 <p className="text-xs text-slate-400 mt-1">{aiAnalysis.financial_lock || "Análisis de cuentas en proceso. Preparando orden de congelamiento preventiva."}</p>
                             </div>
                        </div>
                    </div>
                )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default App;
