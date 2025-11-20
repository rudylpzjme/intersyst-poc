/* eslint-disable react-hooks/static-components */
import React, { useState, useMemo } from 'react';
import { 
  Users, Search, ChevronLeft, ChevronRight, Filter, SortAsc, SortDesc, DollarSign, Crown, Zap, Calendar, User, ArrowUpDown 
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

// ----------------------------------------------------------------------
// 1. Tipado de Datos y Mock Data
// ----------------------------------------------------------------------

type CustomerStatus = 'Prospecto' | 'VIP' | 'Normal' | 'Con Adeudo';

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: CustomerStatus;
  balanceDue: number;
  lastContact: string; // ISO Date string
}

const MOCK_CUSTOMERS: Customer[] = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  name: `Cliente Ejemplo ${i + 1}`,
  email: `cliente${i + 1}@ejemplo.com`,
  phone: `+52 55 ${3000 + i}`,
  status: i % 5 === 0 ? 'Con Adeudo' : (i % 3 === 0 ? 'VIP' : (i % 7 === 0 ? 'Prospecto' : 'Normal')),
  balanceDue: i % 5 === 0 ? (i + 1) * 100 : 0,
  lastContact: format(new Date(2024, Math.floor(i / 5), (i % 5) * 5 + 1), 'yyyy-MM-dd'),
}));

// ----------------------------------------------------------------------
// 2. Componente de la Página de Clientes
// ----------------------------------------------------------------------

const ITEMS_PER_PAGE = 10;

const Clientes: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<CustomerStatus | 'Todos'>('Todos');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [sortBy, setSortBy] = useState<'name' | 'lastContact'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Funciones de Iconos para el estado
  const getStatusIcon = (status: CustomerStatus) => {
    switch (status) {
      case 'Con Adeudo': return { icon: DollarSign, color: 'text-red-600' };
      case 'VIP': return { icon: Crown, color: 'text-yellow-500' };
      case 'Prospecto': return { icon: Zap, color: 'text-indigo-500' };
      default: return { icon: User, color: 'text-emerald-700' }; // Normal
    }
  };

  // Lógica de filtrado y ordenamiento (Memoizada para optimizar)
  const filteredAndSortedCustomers = useMemo(() => {
    let result = MOCK_CUSTOMERS;

    // 1. Filtrado por término de búsqueda (nombre o email)
    if (searchTerm) {
      result = result.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 2. Filtrado por estado rápido
    if (filterStatus !== 'Todos') {
      result = result.filter(c => c.status === filterStatus);
    }

    // 3. Filtrado por rango de fecha (Last Contact)
    if (dateRange.start && dateRange.end) {
      const start = parseISO(dateRange.start);
      const end = parseISO(dateRange.end);
      
      result = result.filter(c => {
        const contactDate = parseISO(c.lastContact);
        return contactDate >= start && contactDate <= end;
      });
    }

    // 4. Ordenamiento
    result.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];

      let comparison = 0;
      if (aValue > bValue) comparison = 1;
      if (aValue < bValue) comparison = -1;

      return sortOrder === 'asc' ? comparison : comparison * -1;
    });

    return result;
  }, [searchTerm, filterStatus, dateRange, sortBy, sortOrder]);

  // Lógica de paginación
  const totalPages = Math.ceil(filteredAndSortedCustomers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentCustomers = filteredAndSortedCustomers.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSort = (column: 'name' | 'lastContact') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const SortIndicator = ({ column }: { column: 'name' | 'lastContact' }) => {
    if (sortBy !== column) return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
    return sortOrder === 'asc' 
      ? <SortAsc className="w-3 h-3 text-blue-600" />
      : <SortDesc className="w-3 h-3 text-blue-600" />;
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-[#1A2C42] flex items-center">
          <Users className="w-8 h-8 mr-3 text-emerald-700" />
          Gestión de Clientes
        </h1>
        {/* Aquí iría un botón de "Agregar Cliente" */}
        <button className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 px-4 rounded-xl shadow-md transition duration-150">
          + Agregar Cliente
        </button>
      </div>

      {/* Área de Control y Filtros */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 mb-6">
        
        {/* Filtros Rápidos (Botones de Estado) */}
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-600 mb-2">Filtros Rápidos:</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Todos', status: 'Todos' },
              { label: 'Con Adeudo', status: 'Con Adeudo', color: 'bg-red-500' },
              { label: 'Clientes VIP', status: 'VIP', color: 'bg-yellow-500' },
              { label: 'Clientes Prospectos', status: 'Prospecto', color: 'bg-indigo-500' },
            ].map(f => (
              <button
                key={f.status}
                onClick={() => setFilterStatus(f.status as CustomerStatus | 'Todos')}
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

        {/* Búsqueda y Filtros Detallados */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end border-t pt-4">
          
          {/* Búsqueda General */}
          <div className="col-span-1 md:col-span-2">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Buscar por Nombre o Email</label>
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
          
          {/* Filtrar por Rango de Fecha */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contacto Desde</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contacto Hasta</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

        </div>
      </div>

      {/* Tabla de Clientes */}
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
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contacto</th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('lastContact')}
              >
                <div className="flex items-center">
                  Último Contacto
                  <SortIndicator column="lastContact" />
                </div>
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Adeudo</th>
              
              <th className="relative px-6 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentCustomers.map((customer) => {
              const status = getStatusIcon(customer.status);
              return (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{customer.id}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                    <div className="text-sm text-gray-500">{customer.email}</div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.phone}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${status.color} bg-opacity-10`} style={{ backgroundColor: status.color.replace('text-', 'bg-').replace('-600', '-100').replace('-700', '-100') }}>
                      <status.icon className={`w-3 h-3 mr-1.5 ${status.color}`} />
                      {customer.status}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      {format(parseISO(customer.lastContact), 'dd/MM/yyyy')}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                    {customer.balanceDue > 0 
                      ? <span className="text-red-600">${customer.balanceDue.toLocaleString('es-MX')}</span>
                      : <span className="text-gray-500">$0</span>
                    }
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 transition-colors">Ver</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Paginación */}
        <div className="flex justify-between items-center p-4 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            Mostrando {startIndex + 1} a {Math.min(startIndex + ITEMS_PER_PAGE, filteredAndSortedCustomers.length)} de {filteredAndSortedCustomers.length} clientes.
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
      {currentCustomers.length === 0 && (
        <div className="text-center p-12 bg-white rounded-xl shadow-lg mt-6">
          <Filter className="w-10 h-10 mx-auto text-gray-400 mb-4" />
          <p className="text-xl text-gray-600">No se encontraron clientes con los filtros aplicados.</p>
          <button 
            onClick={() => {
              setSearchTerm(''); setFilterStatus('Todos'); setDateRange({ start: '', end: '' });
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

export default Clientes;
