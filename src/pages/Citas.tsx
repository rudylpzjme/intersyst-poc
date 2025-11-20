/* eslint-disable react-hooks/static-components */
import React, { useState, useMemo } from 'react';
import { 
  Calendar, Search, ChevronLeft, ChevronRight, SortAsc, SortDesc, ArrowUpDown, User, Clock, CheckCircle, XCircle, MoreVertical, Briefcase, Check
} from 'lucide-react';
import { format, parseISO, addHours } from 'date-fns';
import { es } from 'date-fns/locale';

// ----------------------------------------------------------------------
// 1. Tipado de Datos y Mock Data
// ----------------------------------------------------------------------

type AppointmentStatus = 'Pendiente' | 'Confirmada' | 'Completada' | 'Cancelada';

interface TimelineEvent {
  step: string;
  timestamp: Date;
  details: string;
  icon: React.ElementType;
  color: string;
}

interface Appointment {
  id: number;
  clientName: string;
  employeeName: string;
  startTime: string; // ISO Date string (ej. '2024-11-20T10:00:00')
  durationMinutes: number;
  status: AppointmentStatus;
  timeline: TimelineEvent[];
}

const generateMockTimeline = (startTime: string, status: AppointmentStatus): TimelineEvent[] => {
  const start = parseISO(startTime);
  const timeline: TimelineEvent[] = [
    { step: 'Creada Inicialmente', timestamp: start, details: 'La cita fue registrada por el equipo de ventas.', icon: Check, color: 'text-gray-500' },
  ];

  if (status === 'Confirmada' || status === 'Completada' || status === 'Cancelada') {
    timeline.push({ 
      step: 'Confirmada por Cliente', 
      timestamp: addHours(start, -48), // 2 días antes
      details: 'El cliente confirmó su asistencia vía email.', 
      icon: User, 
      color: 'text-indigo-600' 
    });
  }
  
  if (status === 'Completada') {
    timeline.push({ 
      step: 'Asignada y en Progreso', 
      timestamp: addHours(start, 0), // Hora de inicio
      details: `El empleado ${timeline[0].details.includes('1') ? 'Juan P.' : 'Ana S.'} inició el servicio.`, 
      icon: Briefcase, 
      color: 'text-blue-600' 
    });
    timeline.push({ 
      step: 'Finalizada y Facturada', 
      timestamp: addHours(start, 2), // 2 horas después
      details: 'Servicio concluido con éxito. Cliente satisfecho.', 
      icon: CheckCircle, 
      color: 'text-emerald-700' 
    });
  }
  
  if (status === 'Cancelada') {
    timeline.push({ 
      step: 'Cancelación Registrada', 
      timestamp: addHours(start, -2), // 2 horas antes
      details: 'Cancelación solicitada por el cliente. Motivo: Cambio de horario.', 
      icon: XCircle, 
      color: 'text-red-600' 
    });
  }

  // Ordenar la línea de tiempo por fecha ascendente
  return timeline.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
};

const MOCK_APPOINTMENTS: Appointment[] = Array.from({ length: 20 }, (_, i) => {
  const statusIndex = i % 4;
  const status: AppointmentStatus = 
    statusIndex === 0 ? 'Confirmada' : 
    statusIndex === 1 ? 'Pendiente' : 
    statusIndex === 2 ? 'Completada' : 
    'Cancelada';
  
  const startTime = format(new Date(2024, 10, i + 1, 9 + (i % 4), (i % 2) * 30), 'yyyy-MM-ddTHH:mm:ss');
    
  return {
    id: 3000 + i + 1,
    clientName: `Cliente Importante ${i + 1}`,
    employeeName: i % 2 === 0 ? 'Juan P. García' : 'Ana S. López',
    startTime: startTime,
    durationMinutes: (i % 3 + 1) * 60, // 60, 120, 180 minutos
    status: status,
    timeline: generateMockTimeline(startTime, status),
  };
});

// ----------------------------------------------------------------------
// 2. Componentes de Renderizado Específicos
// ----------------------------------------------------------------------

// Componente para la Línea de Tiempo
const TimelinePanel: React.FC<{ appointment: Appointment }> = ({ appointment }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-[#1A2C42] border-b pb-2">Línea de Tiempo ({appointment.status})</h3>
      
      <div className="relative border-l border-gray-200 ml-4">
        {appointment.timeline.map((event, index) => (
          <div key={index} className="mb-8 ml-6">
            {/* Círculo del Evento (Timeline Dot) */}
            <span className={`absolute flex items-center justify-center w-6 h-6 rounded-full -left-3 ring-8 ring-white ${event.color} bg-white border border-gray-300`}>
                <event.icon className={`w-3 h-3 ${event.color}`} />
            </span>
            
            <h4 className="flex items-center text-md font-semibold text-gray-900">
              {event.step}
            </h4>
            
            <time className="block mb-2 text-sm font-normal leading-none text-gray-500">
              {format(new Date(), "dd/MM/yyyy 'a las' HH:mm", { locale: es })}
            </time>
            
            <p className="text-sm font-normal text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
              {event.details}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};


// ----------------------------------------------------------------------
// 3. Componente Principal de la Página de Citas
// ----------------------------------------------------------------------

const ITEMS_PER_PAGE = 10;

const Citas: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<AppointmentStatus | 'Todas'>('Todas');
  const [sortBy, setSortBy] = useState<'clientName' | 'startTime'>('startTime');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc'); 
  
  // Estado para el panel lateral
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<number | null>(null);

  // Funciones de Iconos y Estilos para el estado (Usando el color CRM: Verde Esmeralda)
  const getStatusDisplay = (status: AppointmentStatus) => {
    switch (status) {
      case 'Pendiente': return { icon: Clock, color: 'text-amber-700', bg: 'bg-amber-100' };
      case 'Confirmada': return { icon: CheckCircle, color: 'text-emerald-700', bg: 'bg-emerald-100' };
      case 'Completada': return { icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-100' };
      case 'Cancelada': return { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' };
      default: return { icon: Calendar, color: 'text-gray-500', bg: 'bg-gray-100' };
    }
  };

  // Lógica de filtrado y ordenamiento (Memoizada)
  const filteredAndSortedAppointments = useMemo(() => {
    let result = MOCK_APPOINTMENTS;

    // 1. Filtrado por término de búsqueda (cliente o empleado)
    if (searchTerm) {
      result = result.filter(a => 
        a.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        a.employeeName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 2. Filtrado por estado rápido
    if (filterStatus !== 'Todas') {
      result = result.filter(a => a.status === filterStatus);
    }

    // 3. Ordenamiento
    result.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      
      let comparison = 0;
      if (aValue > bValue) comparison = 1;
      if (aValue < bValue) comparison = -1;

      return sortOrder === 'asc' ? comparison : comparison * -1;
    });

    return result;
  }, [searchTerm, filterStatus, sortBy, sortOrder]);

  // Lógica de paginación
  const totalPages = Math.ceil(filteredAndSortedAppointments.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentAppointments = filteredAndSortedAppointments.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  
  const selectedAppointment = MOCK_APPOINTMENTS.find(a => a.id === selectedAppointmentId);


  const handleSort = (column: 'clientName' | 'startTime') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder(column === 'startTime' ? 'desc' : 'asc'); 
    }
  };

  const SortIndicator = ({ column }: { column: 'clientName' | 'startTime' }) => {
    if (sortBy !== column) return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
    return sortOrder === 'asc' 
      ? <SortAsc className="w-3 h-3 text-blue-600" />
      : <SortDesc className="w-3 h-3 text-blue-600" />;
  };
  
  // Calcula la duración en formato H:MM
  const formatDuration = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
  };

  return (
    <div className={`p-4 md:p-8 bg-gray-50 min-h-full ${selectedAppointmentId ? 'pr-80' : ''}`}> {/* Ajuste de padding si el panel está abierto */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-[#1A2C42] flex items-center">
          <Calendar className="w-8 h-8 mr-3 text-emerald-700" />
          Agenda y Gestión de Citas
        </h1>
        <button className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 px-4 rounded-xl shadow-md transition duration-150">
          + Programar Nueva Cita
        </button>
      </div>

      {/* Área de Control y Filtros */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 mb-6">
        
        {/* Filtros Rápidos (Botones de Estado) */}
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-600 mb-2">Filtros Rápidos:</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Todas', status: 'Todas', color: 'bg-purple-600' },
              { label: 'Confirmadas', status: 'Confirmada', color: 'bg-emerald-600' },
              { label: 'Pendientes', status: 'Pendiente', color: 'bg-amber-600' },
              { label: 'Completadas', status: 'Completada', color: 'bg-blue-600' },
              { label: 'Canceladas', status: 'Cancelada', color: 'bg-red-600' },
            ].map(f => (
              <button
                key={f.status}
                onClick={() => setFilterStatus(f.status as AppointmentStatus | 'Todas')}
                className={`flex items-center text-sm font-medium py-1.5 px-3 rounded-full transition-all duration-200 
                  ${filterStatus === f.status 
                    ? `${f.color || 'bg-emerald-700'} text-white shadow-md`
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Búsqueda Detallada */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end border-t pt-4">
          
          <div className="col-span-1 md:col-span-2">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Buscar por Cliente o Empleado</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="search"
                type="text"
                placeholder="Escribe para buscar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          {/* Se pueden agregar filtros de Rango de Fecha de Cita aquí */}

        </div>
      </div>

      {/* Tabla de Citas */}
      <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              
              {/* Columna Cliente con Ordenamiento */}
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('clientName')}
              >
                <div className="flex items-center">
                  Cliente
                  <SortIndicator column="clientName" />
                </div>
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empleado Asignado</th>
              
              {/* Columna Fecha con Ordenamiento */}
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('startTime')}
              >
                <div className="flex items-center">
                  Fecha y Hora
                  <SortIndicator column="startTime" />
                </div>
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duración</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              
              <th className="relative px-6 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentAppointments.map((appointment) => {
              const status = getStatusDisplay(appointment.status);
              // const date = parseISO(appointment.startTime);
              
              return (
                <tr 
                  key={appointment.id} 
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => setSelectedAppointmentId(appointment.id)} // Abre el panel lateral
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{appointment.id}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{appointment.clientName}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{appointment.employeeName}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      {format(new Date(), 'dd/MM/yyyy')}
                    </div>
                    <div className="flex items-center mt-0.5 text-gray-700 font-medium">
                      <Clock className="w-4 h-4 mr-2 text-gray-400" />
                      {format(new Date(), 'HH:mm')} hrs
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{formatDuration(appointment.durationMinutes)}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${status.color} ${status.bg}`}>
                      <status.icon className={`w-3 h-3 mr-1.5 ${status.color}`} />
                      {appointment.status}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-gray-500 hover:text-blue-600 transition-colors">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Paginación */}
        <div className="flex justify-between items-center p-4 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            Mostrando {startIndex + 1} a {Math.min(startIndex + ITEMS_PER_PAGE, filteredAndSortedAppointments.length)} de {filteredAndSortedAppointments.length} citas.
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-2 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition-colors"
              aria-label="Página anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <span className="text-sm font-medium text-gray-700">Página {currentPage} de {totalPages}</span>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="p-2 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition-colors"
              aria-label="Página siguiente"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      
      {/* 4. Panel Lateral de Detalle con Línea de Tiempo (Off-Canvas Side Panel) */}
      {selectedAppointment && (
        <div className={`fixed inset-y-0 right-0 w-80 bg-white shadow-2xl z-40 p-6 overflow-y-auto transition-transform duration-300 transform ${selectedAppointmentId ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex justify-between items-center border-b pb-4 mb-6">
            <h2 className="text-2xl font-bold text-emerald-700">Cita #{selectedAppointment.id}</h2>
            <button onClick={() => setSelectedAppointmentId(null)} className="text-gray-500 hover:text-red-600 p-1 rounded-full transition-colors">
              <XCircle className="w-6 h-6" />
            </button>
          </div>
          
          {/* Detalles Generales */}
          <div className="mb-8 space-y-3 text-sm">
            <p><span className="font-semibold text-gray-700">Cliente:</span> {selectedAppointment.clientName}</p>
            <p><span className="font-semibold text-gray-700">Asignado a:</span> {selectedAppointment.employeeName}</p>
            <p><span className="font-semibold text-gray-700">Fecha:</span> {format(new Date(), 'dd/MM/yyyy')}</p>
            <p><span className="font-semibold text-gray-700">Duración:</span> {formatDuration(selectedAppointment.durationMinutes)}</p>
            <div className="flex items-center">
              <span className="font-semibold text-gray-700 mr-2">Estado:</span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusDisplay(selectedAppointment.status).color} ${getStatusDisplay(selectedAppointment.status).bg}`}>
                {selectedAppointment.status}
              </span>
            </div>
          </div>
          
          {/* LÍNEA DE TIEMPO (Timeline) */}
          <TimelinePanel appointment={selectedAppointment} />
        </div>
      )}

      {/* Overlay para cerrar el panel al hacer clic fuera */}
      {selectedAppointmentId && (
        <div 
          className="fixed inset-0 bg-black opacity-30 z-30 md:hidden" 
          onClick={() => setSelectedAppointmentId(null)} 
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default Citas;
