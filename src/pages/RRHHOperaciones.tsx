import React from 'react';
import { 
  Briefcase, Users, FileText, TrendingUp, DollarSign, Calendar, Zap, BookOpen, GraduationCap, XCircle
} from 'lucide-react';

// ----------------------------------------------------------------------
// 1. Definición de Operaciones de RRHH
// ----------------------------------------------------------------------

interface HROperation {
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  action: string; // Placeholder for routing or function name
}

const HR_OPERATIONS: HROperation[] = [
  {
    title: 'Reclutamiento y Contratación',
    description: 'Gestión de ofertas de empleo, seguimiento de candidatos y procesos de incorporación (onboarding).',
    icon: Users,
    color: 'text-blue-600 bg-blue-100', // Usando el azul principal del ERP
    action: '/rrhh/recruitment',
  },
  {
    title: 'Evaluación de Desempeño',
    description: 'Definición de OKRs, gestión de revisiones trimestrales y anuales, y feedback continuo.',
    icon: TrendingUp,
    color: 'text-emerald-600 bg-emerald-100',
    action: '/rrhh/performance',
  },
  {
    title: 'Compensación y Nómina',
    description: 'Administración de salarios, beneficios, bonificaciones y procesamiento de la nómina mensual.',
    icon: DollarSign,
    color: 'text-amber-600 bg-amber-100',
    action: '/rrhh/payroll',
  },
  {
    title: 'Capacitación y Desarrollo (L&D)',
    description: 'Organización de cursos, seguimiento de certificaciones y creación de planes de carrera.',
    icon: BookOpen,
    color: 'text-indigo-600 bg-indigo-100',
    action: '/rrhh/training',
  },
  {
    title: 'Gestión de Ausencias',
    description: 'Solicitudes y aprobación de vacaciones, bajas por enfermedad y permisos especiales.',
    icon: Calendar,
    color: 'text-rose-600 bg-rose-100',
    action: '/rrhh/absences',
  },
  {
    title: 'Documentación y Archivo',
    description: 'Acceso centralizado a contratos, políticas internas, manuales y expedientes de empleados.',
    icon: FileText,
    color: 'text-sky-600 bg-sky-100',
    action: '/rrhh/documents',
  },
  {
    title: 'Cultura y Clima Laboral',
    description: 'Realización de encuestas de clima, gestión de eventos y programas de bienestar.',
    icon: Zap,
    color: 'text-purple-600 bg-purple-100',
    action: '/rrhh/culture',
  },
  {
    title: 'Desvinculación (Offboarding)',
    description: 'Proceso de salida, entrevistas de despido y gestión de documentación final.',
    icon: XCircle,
    color: 'text-red-600 bg-red-100',
    action: '/rrhh/offboarding',
  },
];

// ----------------------------------------------------------------------
// 2. Componente de la Página de Operaciones RRHH
// ----------------------------------------------------------------------

const RRHHOperaciones: React.FC = () => {
  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-full">
      <div className="flex items-center justify-between mb-8 border-b pb-4 border-blue-200">
        <h1 className="text-3xl font-bold text-[#1A2C42] flex items-center">
          <Briefcase className="w-8 h-8 mr-3 text-blue-600" />
          Hub de Operaciones Estratégicas de RRHH
        </h1>
        <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-xl shadow-md transition duration-150">
          Ver Reporte General de RRHH
        </button>
      </div>

      <p className="text-lg text-gray-700 mb-8">
        Selecciona una de las áreas funcionales clave para acceder a las herramientas y métricas específicas que impulsan nuestro departamento de Recursos Humanos.
      </p>

      {/* Grid de Tarjetas de Operaciones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {HR_OPERATIONS.map((op) => (
          <div 
            key={op.title} 
            // Estilos generales y hover
            className="bg-white p-6 rounded-xl shadow-lg border-2 border-transparent hover:border-blue-500 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            onClick={() => console.log(`Navegando a: ${op.action}`)} // Simulación de navegación
          >
            {/* Ícono de Operación */}
            <div className={`p-3 w-fit rounded-xl mb-4 ${op.color}`}>
              <op.icon className="w-6 h-6" />
            </div>
            
            <h2 className="text-xl font-semibold text-gray-900 mb-2">{op.title}</h2>
            
            <p className="text-sm text-gray-600 mb-4 h-12 overflow-hidden">
              {op.description}
            </p>
            
            {/* Enlace de Acción */}
            <div className="flex items-center text-blue-600 font-medium text-sm hover:text-blue-800 transition-colors">
              Ir a la Gestión
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 ml-1">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
              </svg>
            </div>
          </div>
        ))}
      </div>

      {/* Sección de Quick Stats (Ejemplo de métricas rápidas) */}
      <div className="mt-12">
        <h2 className="text-2xl font-semibold text-[#1A2C42] mb-4">Métricas Clave de RRHH</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
            <p className="text-sm font-medium text-gray-500">Tasa de Rotación (Mensual)</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">1.2%</p>
            <p className="text-sm text-red-500 flex items-center mt-2">
              <TrendingUp className="w-4 h-4 mr-1" />
              +0.3% vs. Mes Anterior
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-emerald-500">
            <p className="text-sm font-medium text-gray-500">Tiempo Promedio de Contratación</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">28 Días</p>
            <p className="text-sm text-emerald-500 flex items-center mt-2">
              <GraduationCap className="w-4 h-4 mr-1" />
              -5 Días vs. Trimestre Anterior
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-amber-500">
            <p className="text-sm font-medium text-gray-500">Uso de Presupuesto L&D</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">$45,000</p>
            <p className="text-sm text-gray-500 flex items-center mt-2">
              <DollarSign className="w-4 h-4 mr-1" />
              75% del Presupuesto Anual
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};

export default RRHHOperaciones;
