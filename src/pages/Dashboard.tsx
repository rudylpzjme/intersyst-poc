import React, { useState } from 'react';
import { 
  Star, Settings, Ticket, UserCheck, 
  DollarSign, Clock, AlertTriangle, Zap
} from 'lucide-react';

// ----------------------------------------------------------------------
// 1. Mock Data para los KPIs
// ----------------------------------------------------------------------

interface ChartData {
  labels: string[];
  data: number[];
  mainValue: string;
  trend: 'up' | 'down' | 'flat';
}

// Datos de Muestra
const SALES_DATA: ChartData = { labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'], data: [150, 180, 220, 190, 250, 300], mainValue: '$300K', trend: 'up' };
const CRITICAL_STOCK_DATA: ChartData = { labels: ['Alto', 'Medio', 'Bajo'], data: [50, 30, 20], mainValue: '50 Items', trend: 'up' };
const VENDOR_PERFORMANCE_DATA: ChartData = { labels: ['Q1', 'Q2', 'Q3', 'Q4'], data: [75, 82, 90, 85], mainValue: '85/100', trend: 'flat' };
const PROSPECTS_DATA: ChartData = { labels: ['Frío', 'Cálido', 'Caliente'], data: [60, 25, 15], mainValue: '60% Frío', trend: 'up' };
const PENDING_SERVICES_DATA: ChartData = { labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'], data: [12, 15, 8, 10], mainValue: '10 Pendientes', trend: 'down' };


// ----------------------------------------------------------------------
// 2. Mock Chart Components (Simulando React Charts con SVG/Tailwind)
// ----------------------------------------------------------------------

interface MockChartProps {
  title: string;
  domain: 'CRM' | 'SCM' | 'ERP';
  data: ChartData;
  icon: React.ElementType;
}

// Mapeo de Colores de Dominio
const DOMAIN_COLORS = {
  CRM: { text: 'text-emerald-700', border: 'border-emerald-500', bg: 'bg-emerald-700', bg_light: 'bg-emerald-100' },
  SCM: { text: 'text-amber-700', border: 'border-amber-500', bg: 'bg-amber-700', bg_light: 'bg-amber-100' },
  ERP: { text: 'text-blue-600', border: 'border-blue-500', bg: 'bg-blue-600', bg_light: 'bg-blue-100' },
};

// Componente para Gráfico de LÍNEAS (Ej: Performance, Servicios Pendientes)
const LineChartMock: React.FC<MockChartProps> = ({ title, domain, data, icon: Icon }) => {
  const colors = DOMAIN_COLORS[domain];
  return (
    <div className="bg-white p-5 rounded-xl shadow-lg border border-gray-100 h-96 flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className={`text-lg font-bold ${colors.text}`}>{title}</h2>
        <Icon className={`w-5 h-5 ${colors.text}`} />
      </div>

      <div className="text-3xl font-extrabold text-gray-900 mb-1">{data.mainValue}</div>
      <div className="flex items-center text-sm mb-4">
        <span className={`${data.trend === 'up' ? 'text-emerald-600' : (data.trend === 'down' ? 'text-red-600' : 'text-gray-500')} font-semibold`}>
          {data.trend === 'up' ? '↗️ Crecimiento' : (data.trend === 'down' ? '↘️ Disminución' : '↔️ Estable')}
        </span>
      </div>

      {/* Mock Visual de Gráfico de Líneas (SVG simple) */}
      <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="flex-1 w-full mt-2">
        <polyline
          fill="none"
          stroke={colors.bg}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={data.data.map((val, i) => `${(i / (data.data.length - 1)) * 100},${50 - (val / Math.max(...data.data)) * 40}`).join(' ')}
        />
        {/* Ejes X (Labels) */}
        {data.labels.map((label, i) => (
            <text key={i} x={(i / (data.data.length - 1)) * 100} y="48" fontSize="5" textAnchor="middle" fill="#9CA3AF">
                {label}
            </text>
        ))}
      </svg>
    </div>
  );
};

// Componente para Gráfico de BARRAS (Ej: Ventas del Mes)
const BarChartMock: React.FC<MockChartProps> = ({ title, domain, data, icon: Icon }) => {
  const colors = DOMAIN_COLORS[domain];
  const maxValue = Math.max(...data.data);

  return (
    <div className="bg-white p-5 rounded-xl shadow-lg border border-gray-100 h-96 flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className={`text-lg font-bold ${colors.text}`}>{title}</h2>
        <Icon className={`w-5 h-5 ${colors.text}`} />
      </div>

      <div className="text-3xl font-extrabold text-gray-900 mb-1">{data.mainValue}</div>
      <div className="text-sm text-gray-500 mb-4">Ventas acumuladas del mes.</div>

      {/* Mock Visual de Gráfico de Barras */}
      <div className="flex flex-1 items-end justify-around h-full pt-4">
        {data.data.map((value, index) => (
          <div key={index} className="flex flex-col items-center h-full w-8 mx-1">
            <div 
              className={`w-full rounded-t-lg transition-all duration-700 ease-out ${colors.bg}`}
              style={{ height: `${(value / maxValue) * 80}%` }} 
            ></div>
            <span className="text-xs text-gray-500 mt-1">{data.labels[index]}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Componente para Gráfico de DONA/PIE (Ej: Stock Crítico, Clientes Prospectos)
const PieChartMock: React.FC<MockChartProps> = ({ title, domain, data, icon: Icon }) => {
  const colors = DOMAIN_COLORS[domain];
  const total = data.data.reduce((sum, val) => sum + val, 0);
  const dataPoints = data.data.map(val => (val / total));
  
  // Usar colores secundarios para las rebanadas del pie
  const pieceColors = domain === 'SCM' 
    ? ['#D97706', '#FB923C', '#FCD34D'] // Naranja, Naranja claro, Amarillo
    : ['#065F46', '#34D399', '#6EE7B7']; // Esmeralda, Verde claro

  // Lógica simple de SVG para simular un gráfico de dona
  let cumulativePercentage = 0;

  return (
    <div className="bg-white p-5 rounded-xl shadow-lg border border-gray-100 h-96 flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className={`text-lg font-bold ${colors.text}`}>{title}</h2>
        <Icon className={`w-5 h-5 ${colors.text}`} />
      </div>

      <div className="flex flex-1 items-center justify-center space-x-6">
        {/* Mock Visual de Gráfico de Dona (SVG) */}
        <div className="relative w-32 h-32 flex-shrink-0">
          <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
            {dataPoints.map((percentage, index) => {
              const strokeDasharray = `${percentage * 100} ${100 - percentage * 100}`;
              const offset = (cumulativePercentage) * 100;
              // eslint-disable-next-line react-hooks/immutability
              cumulativePercentage += percentage;
              
              return (
                <circle
                  key={index}
                  cx="18" cy="18" r="15.91549430918954"
                  fill="transparent"
                  stroke={pieceColors[index]}
                  strokeWidth="3.8"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={-offset}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-xl font-bold ${colors.text}`}>{data.data[0]}</span>
          </div>
        </div>

        {/* Leyenda */}
        <div className="space-y-2 text-sm">
          {data.labels.map((label, index) => (
            <div key={index} className="flex items-center">
              <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: pieceColors[index] }}></span>
              {label}: <span className="font-semibold ml-1">{data.data[index]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


// ----------------------------------------------------------------------
// 3. Placeholder para las Tablas del Dashboard
// ----------------------------------------------------------------------

const TablePlaceholder: React.FC<{ name: string }> = ({ name }) => (
  <div className="p-6 mt-4 bg-white rounded-xl shadow-lg border border-gray-100">
    <h3 className="text-lg font-semibold text-[#1A2C42] mb-4">Tabla de {name}</h3>
    <div className="h-64 border border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 text-gray-500">
      Espacio para la tabla interactiva de {name} (implementación completa en páginas dedicadas).
    </div>
  </div>
);


// ----------------------------------------------------------------------
// 4. Componente Principal del Dashboard
// ----------------------------------------------------------------------

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('clientes');

  // Definición de los 5 KPIs solicitados con sus componentes y colores
  const kpis = [
    {
      title: 'Ventas Del Mes', 
      domain: 'CRM' as const, 
      data: SALES_DATA, 
      chart: BarChartMock, 
      icon: DollarSign 
    },
    {
      title: 'Nivel De Stock Crítico', 
      domain: 'SCM' as const, 
      data: CRITICAL_STOCK_DATA, 
      chart: PieChartMock, 
      icon: AlertTriangle 
    },
    {
      title: 'Performance De Vendedor (Score Promedio)', 
      domain: 'CRM' as const, 
      data: VENDOR_PERFORMANCE_DATA, 
      chart: LineChartMock, 
      icon: Star 
    },
    {
      title: 'Clientes Prospectos (Distribución)', 
      domain: 'CRM' as const, 
      data: PROSPECTS_DATA, 
      chart: PieChartMock, 
      icon: Zap 
    },
    {
      title: 'Servicios Pendientes (Tendencia)', 
      domain: 'ERP' as const, 
      data: PENDING_SERVICES_DATA, 
      chart: LineChartMock, 
      icon: Clock 
    },
  ];

  // Definición de los Tabs con sus iconos y contenido
  const tabs = [
    { id: 'clientes', name: 'Clientes Prospectos', icon: UserCheck, content: <TablePlaceholder name="Clientes Prospectos" /> },
    { id: 'servicios', name: 'Servicios en Mantenimiento', icon: Settings, content: <TablePlaceholder name="Servicios en Mantenimiento" /> },
    { id: 'tickets', name: 'Tickets Abiertos (Prioridad Alta)', icon: Ticket, content: <TablePlaceholder name="Tickets Abiertos" /> },
  ];

  return (
    <div>
      {/* 1. SECCIÓN DE GRÁFICOS Y KPIS */}
      <h1 className="text-2xl font-bold text-[#1A2C42] mb-6">Métricas Operacionales Clave</h1>
      
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 mb-10">
        {kpis.map((kpi, index) => (
          <kpi.chart 
            key={index}
            title={kpi.title}
            domain={kpi.domain}
            data={kpi.data}
            icon={kpi.icon}
          />
        ))}
      </div>

      {/* 2. SECCIÓN DE TABS Y TABLAS */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-[#1A2C42] mb-4">Datos Operacionales Recientes</h2>
        
        {/* Nav de Tabs */}
        <div className="flex space-x-4 border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center px-4 py-2 text-sm font-medium transition-colors duration-200 
                ${activeTab === tab.id 
                  ? 'border-b-2 border-blue-600 text-blue-600' // ERP Color para selección
                  : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              <span>{tab.name}</span>
            </button>
          ))}
        </div>

        {/* Contenido del Tab */}
        <div className="pt-4">
          {tabs.find(tab => tab.id === activeTab)?.content}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
