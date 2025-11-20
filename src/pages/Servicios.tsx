/* eslint-disable react-hooks/static-components */
import React, { useState, useMemo } from 'react';
import { 
  Wrench, Search, ChevronLeft, ChevronRight, Filter, SortAsc, SortDesc, ArrowUpDown, DollarSign, Settings, Briefcase, 
  Calendar,
  AlertTriangle,
  Check,
  XCircle
} from 'lucide-react';
import { format, parseISO, addDays, subDays } from 'date-fns';

// ----------------------------------------------------------------------
// 1. Tipado de Datos y Mock Data
// ----------------------------------------------------------------------

type ServiceStatus = 'Activo' | 'Descontinuado' | 'Requiere Revisión' | 'Mantenimiento';
type ServiceType = 'Instalación' | 'Monitoreo' | 'Consultoría' | 'Mantenimiento';

interface Service {
  id: number;
  name: string;
  description: string;
  basePrice: number;
  type: ServiceType;
  status: ServiceStatus;
  dateLaunched: string; // Fecha de lanzamiento del servicio
  lastReviewed: string; // Última fecha de revisión o actualización
}

const SERVICE_TYPES: ServiceType[] = ['Instalación', 'Monitoreo', 'Consultoría', 'Mantenimiento'];

const MOCK_SERVICES: Service[] = Array.from({ length: 20 }, (_, i) => {
  const statusIndex = i % 4;
  const status: ServiceStatus = 
    statusIndex === 0 ? 'Activo' : 
    statusIndex === 1 ? 'Mantenimiento' : 
    statusIndex === 2 ? 'Requiere Revisión' : 
    'Descontinuado';
  
  const type: ServiceType = SERVICE_TYPES[i % SERVICE_TYPES.length];
  
  const baseDate = subDays(new Date(), 365 + i * 30);
  
  let name = '';
  let description = '';

  switch (i % 6) {
    case 0: 
      name = 'Instalación de Cercos Perimetrales'; 
      description = 'Instalación profesional de cercos electrificados y malla ciclónica.'; 
      break;
    case 1: 
      name = 'Monitoreo CCTV 24/7'; 
      description = 'Servicio continuo de vigilancia remota de cámaras de seguridad.'; 
      break;
    case 2: 
      name = 'Portones de Acceso Automáticos'; 
      description = 'Suministro e instalación de portones eléctricos con control de acceso.'; 
      break;
    case 3: 
      name = 'Sistemas de Alarma Inteligente'; 
      description = 'Instalación de alarmas conectadas a central con respuesta inmediata.'; 
      break;
    case 4: 
      name = 'Control Biométrico de Acceso'; 
      description = 'Implementación de lectores de huella y reconocimiento facial para accesos.'; 
      break;
    case 5: 
      name = 'Mantenimiento Preventivo Anual'; 
      description = 'Paquete de revisión y ajuste anual para todos los equipos de seguridad.'; 
      break;
    default:
      name = 'Servicio Genérico';
      description = 'Descripción de servicio genérico.';
  }
    
  return {
    id: 100 + i + 1,
    name: name,
    description: description,
    basePrice: 500 + i * 150,
    type: type,
    status: status,
    dateLaunched: format(baseDate, 'yyyy-MM-dd'),
    lastReviewed: format(addDays(baseDate, 300), 'yyyy-MM-dd'),
  };
});

// ----------------------------------------------------------------------
// 2. Componente de la Página de Servicios
// ----------------------------------------------------------------------

const ITEMS_PER_PAGE = 10;

const Servicios: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<ServiceStatus | 'Todos'>('Todos');
  const [filterType, setFilterType] = useState<ServiceType | 'Todos'>('Todos');
  const [sortBy, setSortBy] = useState<'name' | 'basePrice' | 'dateLaunched'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc'); 

  // Funciones de Iconos y Estilos para el estado (Usando el color CRM/Servicios: Verde Esmeralda)
  const getStatusDisplay = (status: ServiceStatus) => {
    switch (status) {
      case 'Activo': return { icon: Check, color: 'text-emerald-700', bg: 'bg-emerald-100' };
      case 'Descontinuado': return { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' };
      case 'Mantenimiento': return { icon: Wrench, color: 'text-blue-600', bg: 'bg-blue-100' };
      case 'Requiere Revisión': return { icon: AlertTriangle, color: 'text-amber-700', bg: 'bg-amber-100' };
      default: return { icon: Settings, color: 'text-gray-500', bg: 'bg-gray-100' };
    }
  };

  // Lógica de filtrado y ordenamiento (Memoizada para optimizar)
  const filteredAndSortedServices = useMemo(() => {
    let result = MOCK_SERVICES;

    // 1. Filtrado por término de búsqueda (nombre o descripción)
    if (searchTerm) {
      result = result.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 2. Filtrado por estado rápido
    if (filterStatus !== 'Todos') {
      result = result.filter(s => s.status === filterStatus);
    }

    // 3. Filtrado por tipo
    if (filterType !== 'Todos') {
      result = result.filter(s => s.type === filterType);
    }

    // 4. Ordenamiento
    result.sort((a, b) => {
      let comparison = 0;
      let aValue: string | number = a[sortBy];
      let bValue: string | number = b[sortBy];

      if (sortBy === 'basePrice') {
          aValue = a.basePrice;
          bValue = b.basePrice;
      }
      
      if (aValue > bValue) comparison = 1;
      if (aValue < bValue) comparison = -1;

      return sortOrder === 'asc' ? comparison : comparison * -1;
    });

    return result;
  }, [searchTerm, filterStatus, filterType, sortBy, sortOrder]);

  // Lógica de paginación
  const totalPages = Math.ceil(filteredAndSortedServices.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentServices = filteredAndSortedServices.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSort = (column: 'name' | 'basePrice' | 'dateLaunched') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder(column === 'basePrice' ? 'desc' : 'asc'); // Precio por defecto descendente
    }
  };

  const SortIndicator = ({ column }: { column: 'name' | 'basePrice' | 'dateLaunched' }) => {
    if (sortBy !== column) return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
    return sortOrder === 'asc' 
      ? <SortAsc className="w-3 h-3 text-blue-600" />
      : <SortDesc className="w-3 h-3 text-blue-600" />;
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-[#1A2C42] flex items-center">
          <Wrench className="w-8 h-8 mr-3 text-emerald-700" />
          Catálogo y Gestión de Servicios
        </h1>
        {/* Botón para crear nuevo servicio */}
        <button className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 px-4 rounded-xl shadow-md transition duration-150">
          + Crear Nuevo Servicio
        </button>
      </div>

      {/* Área de Control y Filtros */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 mb-6">
        
        {/* Filtros Rápidos (Botones de Estado) */}
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-600 mb-2">Filtros Rápidos (Estado):</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Todos', status: 'Todos' as const, color: 'bg-emerald-700' },
              { label: 'Activos (Venta)', status: 'Activo' as const, color: 'bg-emerald-600' },
              { label: 'En Mantenimiento', status: 'Mantenimiento' as const, color: 'bg-blue-600' },
              { label: 'Revisión Necesaria', status: 'Requiere Revisión' as const, color: 'bg-amber-600' },
            ].map(f => (
              <button
                key={f.status}
                onClick={() => setFilterStatus(f.status as ServiceStatus | 'Todos')}
                className={`flex items-center text-sm font-medium py-1.5 px-3 rounded-full transition-all duration-200 
                  ${filterStatus === f.status 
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
          
          {/* Búsqueda General */}
          <div className="col-span-1 md:col-span-2">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Buscar por Nombre o Descripción</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="search"
                type="text"
                placeholder="Cercos, CCTV, Mantenimiento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Filtro por Tipo */}
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">Tipo de Servicio</label>
            <select
              id="type"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as ServiceType | 'Todos')}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Todos">Todos los Tipos</option>
              {SERVICE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          
          {/* Espacio extra para filtros, como Rango de Precio */}

        </div>
      </div>

      {/* Tabla de Servicios */}
      <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              
              {/* Columna Nombre con Ordenamiento */}
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center">
                  Nombre
                  <SortIndicator column="name" />
                </div>
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
              
              {/* Columna Precio con Ordenamiento */}
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('basePrice')}
              >
                <div className="flex items-center">
                  Precio Base
                  <SortIndicator column="basePrice" />
                </div>
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Última Revisión</th>
              
              <th className="relative px-6 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentServices.map((service) => {
              const status = getStatusDisplay(service.status);
              return (
                <tr key={service.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{service.id}</td>
                  
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{service.name}</div>
                    <div className="text-xs text-gray-500 max-w-sm truncate">{service.description}</div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    <div className="flex items-center">
                        <Briefcase className="w-4 h-4 mr-1 text-gray-400" />
                        {service.type}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-emerald-700">
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      {service.basePrice.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${status.color} ${status.bg}`}>
                      <status.icon className={`w-3 h-3 mr-1.5 ${status.color}`} />
                      {service.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      {format(parseISO(service.lastReviewed), 'dd/MM/yyyy')}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 transition-colors">Editar</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Paginación */}
        <div className="flex justify-between items-center p-4 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            Mostrando {startIndex + 1} a {Math.min(startIndex + ITEMS_PER_PAGE, filteredAndSortedServices.length)} de {filteredAndSortedServices.length} servicios.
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
      
      {/* Mensaje de No Resultados */}
      {currentServices.length === 0 && (
        <div className="text-center p-12 bg-white rounded-xl shadow-lg mt-6">
          <Filter className="w-10 h-10 mx-auto text-gray-400 mb-4" />
          <p className="text-xl text-gray-600">No se encontraron servicios con los filtros aplicados.</p>
          <button 
            onClick={() => {
              setSearchTerm(''); setFilterStatus('Todos'); setFilterType('Todos');
            }}
            className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
          >
            Limpiar filtros
          </button>
        </div>
      )}

    </div>
  );
};

export default Servicios;
