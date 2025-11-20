/* eslint-disable react-hooks/static-components */
import React, { useState, useMemo } from 'react';
import { 
  Ticket, Search, ChevronLeft, ChevronRight, SortAsc, SortDesc, ArrowUpDown, User, Clock, XCircle, MoreVertical, Zap, AlertTriangle, MessageSquare, Plus, UserCheck, RefreshCw,
  MinusCircle
} from 'lucide-react';
import { format, parseISO, addHours, subDays } from 'date-fns';
import { es } from 'date-fns/locale';

// ----------------------------------------------------------------------
// 1. Tipado de Datos y Mock Data
// ----------------------------------------------------------------------

type TicketStatus = 'Abierto' | 'En Progreso' | 'Cerrado' | 'En Espera';
type TicketPriority = 'Baja' | 'Media' | 'Alta' | 'Crítica';

interface TicketActivity {
  type: 'Mensaje Cliente' | 'Mensaje Agente' | 'Cambio Estado' | 'Asignación';
  timestamp: Date;
  details: string;
  user: string;
}

interface ServiceTicket {
  id: number;
  clientName: string;
  subject: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedAgent: string;
  dateCreated: string; // ISO Date string
  dateUpdated: string; // ISO Date string
  activityLog: TicketActivity[];
}

const generateActivityLog = (dateCreated: string, status: TicketStatus): TicketActivity[] => {
  const created = parseISO(dateCreated);
  const log: TicketActivity[] = [
    { type: 'Cambio Estado', timestamp: created, details: 'Ticket Creado.', user: 'Sistema Automático' },
    { type: 'Mensaje Cliente', timestamp: addHours(created, 0.5), details: 'Necesito ayuda urgente con mi servicio de facturación.', user: 'Cliente' },
  ];

  if (status === 'En Progreso' || status === 'Cerrado' || status === 'En Espera') {
    log.push({
      type: 'Asignación',
      timestamp: addHours(created, 2),
      details: `Asignado a ${status.includes('Juan') ? 'Juan' : 'Ana'} para revisión.`,
      user: 'Manager Servicio',
    });
  }
  
  if (status === 'En Progreso') {
    log.push({
      type: 'Mensaje Agente',
      timestamp: addHours(created, 4),
      details: 'Confirmando recepción. Estoy revisando la configuración del usuario.',
      user: 'Agente Asignado',
    });
  }

  if (status === 'Cerrado') {
    log.push({
      type: 'Cambio Estado',
      timestamp: addHours(created, 8),
      details: 'Problema resuelto y ticket cerrado.',
      user: 'Agente Asignado',
    });
  }
  
  return log.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
};

const MOCK_TICKETS: ServiceTicket[] = Array.from({ length: 20 }, (_, i) => {
  const statusIndex = i % 4;
  const status: TicketStatus = 
    statusIndex === 0 ? 'Abierto' : 
    statusIndex === 1 ? 'En Progreso' : 
    statusIndex === 2 ? 'Cerrado' : 
    'En Espera';
  
  const priorityIndex = i % 4;
  const priority: TicketPriority = 
    priorityIndex === 0 ? 'Crítica' : 
    priorityIndex === 1 ? 'Alta' : 
    priorityIndex === 2 ? 'Media' : 
    'Baja';

  const dateCreated = format(subDays(new Date(), i * 1.5), 'yyyy-MM-ddTHH:mm:ss');
  const dateUpdated = new Date().toString(); // format(addHours(parseISO(dateCreated), 5 + i % 5), 'yyyy-MM-ddTHH:mm:ss');
    
  return {
    id: 8000 + i + 1,
    clientName: `Cliente ${i + 1}`,
    subject: `Problema con ${i % 3 === 0 ? 'Facturación' : (i % 3 === 1 ? 'Acceso al Portal' : 'Fallo en Servicio X')}`,
    priority: priority,
    status: status,
    assignedAgent: i % 2 === 0 ? 'Juan P. García' : 'Ana S. López',
    dateCreated: dateCreated,
    dateUpdated: dateUpdated,
    activityLog: generateActivityLog(dateCreated, status),
  };
});

// ----------------------------------------------------------------------
// 2. Componentes de Renderizado Específicos
// ----------------------------------------------------------------------

// Componente para el Historial de Actividad (Side Panel)
const ActivityLogPanel: React.FC<{ ticket: ServiceTicket }> = ({ ticket }) => {
  // Lógica de visualización de iconos y colores de actividad
  const getActivityIcon = (type: TicketActivity['type']) => {
    switch (type) {
      case 'Mensaje Cliente': return { icon: User, color: 'text-indigo-600', bg: 'bg-indigo-100' };
      case 'Mensaje Agente': return { icon: UserCheck, color: 'text-blue-600', bg: 'bg-blue-100' };
      case 'Cambio Estado': return { icon: RefreshCw, color: 'text-amber-700', bg: 'bg-amber-100' };
      case 'Asignación': return { icon: Plus, color: 'text-emerald-700', bg: 'bg-emerald-100' };
      default: return { icon: MessageSquare, color: 'text-gray-500', bg: 'bg-gray-100' };
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-[#1A2C42] border-b pb-2">Historial de Actividad</h3>
      
      <div className="relative border-l border-gray-200 ml-4">
        {ticket.activityLog.map((activity, index) => {
          const display = getActivityIcon(activity.type);
          return (
            <div key={index} className="mb-6 ml-6">
              {/* Círculo del Evento */}
              <span className={`absolute flex items-center justify-center w-6 h-6 rounded-full -left-3 ring-8 ring-white ${display.color} ${display.bg} border border-gray-300`}>
                  <display.icon className={`w-3 h-3 ${display.color}`} />
              </span>
              
              <h4 className="text-md font-semibold text-gray-900">{activity.type} ({activity.user})</h4>
              
              <time className="block mb-1 text-sm font-normal leading-none text-gray-500">
                {format(new Date(), "dd/MM/yyyy 'a las' HH:mm", { locale: es })}
              </time>
              
              <p className="text-sm font-normal text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                {activity.details}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};


// ----------------------------------------------------------------------
// 3. Componente Principal de la Página de Tickets
// ----------------------------------------------------------------------

const ITEMS_PER_PAGE = 10;

const Tickets: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<TicketStatus | 'Todos'>('Todos');
  const [filterPriority, setFilterPriority] = useState<TicketPriority | 'Todas'>('Todas');
  const [sortBy, setSortBy] = useState<'dateUpdated' | 'priority'>('dateUpdated');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc'); 
  
  // Estado para el panel lateral
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);

  // Funciones de Iconos y Estilos para Prioridad y Estado
  const getPriorityDisplay = (priority: TicketPriority) => {
    switch (priority) {
      case 'Crítica': return { icon: Zap, color: 'text-red-600', bg: 'bg-red-100' };
      case 'Alta': return { icon: AlertTriangle, color: 'text-amber-700', bg: 'bg-amber-100' };
      case 'Media': return { icon: Clock, color: 'text-indigo-600', bg: 'bg-indigo-100' };
      case 'Baja': return { icon: MinusCircle, color: 'text-gray-500', bg: 'bg-gray-100' };
      default: return { icon: AlertTriangle, color: 'text-gray-500', bg: 'bg-gray-100' };
    }
  };
  
  const getStatusDisplay = (status: TicketStatus) => {
    switch (status) {
      case 'Abierto': return { color: 'text-red-600', bg: 'bg-red-100' };
      case 'En Progreso': return { color: 'text-blue-600', bg: 'bg-blue-100' };
      case 'Cerrado': return { color: 'text-emerald-700', bg: 'bg-emerald-100' };
      case 'En Espera': return { color: 'text-amber-700', bg: 'bg-amber-100' };
      default: return { color: 'text-gray-500', bg: 'bg-gray-100' };
    }
  };

  // Lógica de filtrado y ordenamiento (Memoizada)
  const filteredAndSortedTickets = useMemo(() => {
    let result = MOCK_TICKETS;

    // 1. Filtrado por término de búsqueda (cliente o asunto)
    if (searchTerm) {
      result = result.filter(t => 
        t.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        t.subject.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 2. Filtrado por estado
    if (filterStatus !== 'Todos') {
      result = result.filter(t => t.status === filterStatus);
    }
    
    // 3. Filtrado por prioridad
    if (filterPriority !== 'Todas') {
      result = result.filter(t => t.priority === filterPriority);
    }

    // 4. Ordenamiento
    result.sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'priority') {
          // Ordenar por prioridad (Crítica > Alta > Media > Baja)
          const priorityOrder = ['Crítica', 'Alta', 'Media', 'Baja'];
          comparison = priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority);
      } else {
          // Ordenar por fecha (dateUpdated)
          comparison = parseISO(a.dateUpdated).getTime() - parseISO(b.dateUpdated).getTime();
      }

      return sortOrder === 'asc' ? comparison : comparison * -1;
    });

    return result;
  }, [searchTerm, filterStatus, filterPriority, sortBy, sortOrder]);

  // Lógica de paginación
  const totalPages = Math.ceil(filteredAndSortedTickets.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentTickets = filteredAndSortedTickets.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  
  const selectedTicket = MOCK_TICKETS.find(t => t.id === selectedTicketId);

  const handleSort = (column: 'dateUpdated' | 'priority') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      // Por defecto, queremos que las actualizaciones más recientes y las prioridades más altas sean 'desc' (arriba)
      setSortOrder(column === 'dateUpdated' || column === 'priority' ? 'desc' : 'asc'); 
    }
  };

  const SortIndicator = ({ column }: { column: 'dateUpdated' | 'priority' }) => {
    if (sortBy !== column) return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
    return sortOrder === 'asc' 
      ? <SortAsc className="w-3 h-3 text-blue-600" />
      : <SortDesc className="w-3 h-3 text-blue-600" />;
  };

  return (
    <div className={`p-4 md:p-8 bg-gray-50 min-h-full ${selectedTicketId ? 'pr-80' : ''}`}> {/* Ajuste de padding si el panel está abierto */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-[#1A2C42] flex items-center">
          <Ticket className="w-8 h-8 mr-3 text-emerald-700" />
          Gestión de Tickets de Soporte
        </h1>
        <button className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 px-4 rounded-xl shadow-md transition duration-150">
          + Crear Nuevo Ticket
        </button>
      </div>

      {/* Área de Control y Filtros */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 mb-6">
        
        {/* Filtros Rápidos (Botones de Estado) */}
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-600 mb-2">Filtros Rápidos (Estado):</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Todos', status: 'Todos', color: 'bg-purple-600' },
              { label: 'Abiertos', status: 'Abierto', color: 'bg-red-600' },
              { label: 'En Progreso', status: 'En Progreso', color: 'bg-blue-600' },
              { label: 'Cerrados', status: 'Cerrado', color: 'bg-emerald-600' },
              { label: 'Críticos', status: 'Crítica', isPriority: true, color: 'bg-pink-600' },
            ].map(f => (
              <button
                key={f.label}
                onClick={() => {
                  if (f.isPriority) {
                    setFilterPriority('Crítica');
                    setFilterStatus('Todos');
                  } else {
                    setFilterStatus(f.status as TicketStatus | 'Todos');
                    setFilterPriority('Todas');
                  }
                }}
                className={`flex items-center text-sm font-medium py-1.5 px-3 rounded-full transition-all duration-200 
                  ${(filterStatus === f.status && !f.isPriority) || (filterPriority === f.status && f.isPriority) 
                    ? `${f.color} text-white shadow-md`
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Búsqueda y Filtros Detallados */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end border-t pt-4">
          
          <div className="col-span-1 md:col-span-2">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Buscar por Cliente o Asunto</label>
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
          
          {/* Filtro por Prioridad */}
          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
            <select
              id="priority"
              value={filterPriority}
              onChange={(e) => {
                setFilterPriority(e.target.value as TicketPriority | 'Todas');
                setFilterStatus('Todos'); // Resetear filtro de estado
              }}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Todas">Todas las Prioridades</option>
              <option value="Crítica">Crítica</option>
              <option value="Alta">Alta</option>
              <option value="Media">Media</option>
              <option value="Baja">Baja</option>
            </select>
          </div>
          
          {/* Filtro por Agente (Propuesta) */}
          <div>
            <label htmlFor="agent" className="block text-sm font-medium text-gray-700 mb-1">Agente Asignado</label>
            <select
              id="agent"
              // Lógica de estado para el agente aquí
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Todos">Todos los Agentes</option>
              <option value="Juan">Juan P. García</option>
              <option value="Ana">Ana S. López</option>
            </select>
          </div>

        </div>
      </div>

      {/* Tabla de Tickets */}
      <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Asunto / Cliente</th>
              
              {/* Columna Prioridad con Ordenamiento */}
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('priority')}
              >
                <div className="flex items-center">
                  Prioridad
                  <SortIndicator column="priority" />
                </div>
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agente</th>
              
              {/* Columna Fecha con Ordenamiento */}
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('dateUpdated')}
              >
                <div className="flex items-center">
                  Última Actualización
                  <SortIndicator column="dateUpdated" />
                </div>
              </th>
              
              <th className="relative px-6 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentTickets.map((ticket) => {
              const priority = getPriorityDisplay(ticket.priority);
              const status = getStatusDisplay(ticket.status);
              // const date = parseISO(ticket.dateUpdated);
              
              return (
                <tr 
                  key={ticket.id} 
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => setSelectedTicketId(ticket.id)} // Abre el panel lateral
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{ticket.id}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{ticket.subject}</div>
                    <div className="text-sm text-gray-500">Cliente: {ticket.clientName}</div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${priority.color} ${priority.bg}`}>
                      <priority.icon className={`w-3 h-3 mr-1.5 ${priority.color}`} />
                      {ticket.priority}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${status.color} ${status.bg}`}>
                      {ticket.status}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{ticket.assignedAgent}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-2 text-gray-400" />
                      {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: es })}
                    </div>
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
            Mostrando {startIndex + 1} a {Math.min(startIndex + ITEMS_PER_PAGE, filteredAndSortedTickets.length)} de {filteredAndSortedTickets.length} tickets.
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
      
      {/* 4. Panel Lateral de Detalle con Historial de Actividad (Off-Canvas Side Panel) */}
      {selectedTicket && (
        <div className={`fixed inset-y-0 right-0 w-80 bg-white shadow-2xl z-40 p-6 overflow-y-auto transition-transform duration-300 transform ${selectedTicketId ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex justify-between items-center border-b pb-4 mb-6">
            <h2 className="text-2xl font-bold text-emerald-700">Ticket #{selectedTicket.id}</h2>
            <button onClick={() => setSelectedTicketId(null)} className="text-gray-500 hover:text-red-600 p-1 rounded-full transition-colors">
              <XCircle className="w-6 h-6" />
            </button>
          </div>
          
          {/* Detalles Generales */}
          <div className="mb-8 space-y-3 text-sm border-b pb-4">
            <p><span className="font-semibold text-gray-700">Asunto:</span> {selectedTicket.subject}</p>
            <p><span className="font-semibold text-gray-700">Cliente:</span> {selectedTicket.clientName}</p>
            <p><span className="font-semibold text-gray-700">Agente:</span> {selectedTicket.assignedAgent}</p>
            <div className="flex items-center">
              <span className="font-semibold text-gray-700 mr-2">Prioridad:</span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityDisplay(selectedTicket.priority).color} ${getPriorityDisplay(selectedTicket.priority).bg}`}>
                {selectedTicket.priority}
              </span>
            </div>
            <div className="flex items-center">
              <span className="font-semibold text-gray-700 mr-2">Estado:</span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusDisplay(selectedTicket.status).color} ${getStatusDisplay(selectedTicket.status).bg}`}>
                {selectedTicket.status}
              </span>
            </div>
            <p><span className="font-semibold text-gray-700">Creado:</span> {format(new Date(), 'dd/MM/yyyy HH:mm')}</p>
          </div>
          
          {/* HISTORIAL DE ACTIVIDAD */}
          <ActivityLogPanel ticket={selectedTicket} />
        </div>
      )}

      {/* Overlay para cerrar el panel al hacer clic fuera */}
      {selectedTicketId && (
        <div 
          className="fixed inset-0 bg-black opacity-30 z-30 md:hidden" 
          onClick={() => setSelectedTicketId(null)} 
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default Tickets;
