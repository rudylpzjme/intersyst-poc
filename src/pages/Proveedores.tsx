/* eslint-disable react-hooks/static-components */
import React, { useState, useMemo } from 'react';
import { 
  Truck, Search, ChevronLeft, ChevronRight, Filter, SortAsc, SortDesc, Calendar, ArrowUpDown, DollarSign, Lock, CheckCircle, Clock 
} from 'lucide-react';
import { format, parseISO, addDays } from 'date-fns';

// ----------------------------------------------------------------------
// 1. Tipado de Datos y Mock Data
// ----------------------------------------------------------------------

type SupplierStatus = 'Activo' | 'Bloqueado' | 'Pendiente de Contrato' | 'En Negociación';
type Category = 'Materia Prima' | 'Servicios' | 'Logística' | 'Tecnología';

interface Supplier {
  id: number;
  name: string;
  contactEmail: string;
  category: Category;
  status: SupplierStatus;
  contractDate: string; // Fecha de inicio de contrato
  lastOrderDate: string;
  pendingBalance: number; // Adeudo por pagar al proveedor
}

const CATEGORIES: Category[] = ['Materia Prima', 'Servicios', 'Logística', 'Tecnología'];

const MOCK_SUPPLIERS: Supplier[] = Array.from({ length: 20 }, (_, i) => {
  const statusIndex = i % 4;
  const status: SupplierStatus = 
    statusIndex === 0 ? 'Activo' : 
    statusIndex === 1 ? 'Bloqueado' : 
    statusIndex === 2 ? 'Pendiente de Contrato' : 
    'En Negociación';
  
  const contractDate = new Date(2023, Math.floor(i / 5), (i % 5) * 5 + 1);
  const lastOrderDate = addDays(contractDate, 30 + i * 5);
    
  return {
    id: 7000 + i + 1,
    name: `Proveedor Global S.A. ${i + 1}`,
    contactEmail: `contacto${i + 1}@global.com`,
    category: CATEGORIES[i % CATEGORIES.length],
    status: status,
    contractDate: format(contractDate, 'yyyy-MM-dd'),
    lastOrderDate: format(lastOrderDate, 'yyyy-MM-dd'),
    pendingBalance: i % 3 === 0 ? (i + 1) * 500 : 0,
  };
});

// ----------------------------------------------------------------------
// 2. Componente de la Página de Proveedores
// ----------------------------------------------------------------------

const ITEMS_PER_PAGE = 10;

const Proveedores: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<SupplierStatus | 'Todos'>('Todos');
  const [filterCategory, setFilterCategory] = useState<Category | 'Todas'>('Todas');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [sortBy, setSortBy] = useState<'name' | 'contractDate'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc'); 

  // Funciones de Iconos y Estilos para el estado (Usando el color SCM: Naranja/Amber)
  const getStatusDisplay = (status: SupplierStatus) => {
    switch (status) {
      case 'Activo': return { icon: CheckCircle, color: 'text-emerald-700', bg: 'bg-emerald-100' };
      case 'Bloqueado': return { icon: Lock, color: 'text-red-600', bg: 'bg-red-100' };
      case 'Pendiente de Contrato': return { icon: Clock, color: 'text-amber-700', bg: 'bg-amber-100' };
      case 'En Negociación': return { icon: DollarSign, color: 'text-indigo-600', bg: 'bg-indigo-100' };
      default: return { icon: Truck, color: 'text-gray-500', bg: 'bg-gray-100' };
    }
  };

  // Lógica de filtrado y ordenamiento (Memoizada para optimizar)
  const filteredAndSortedSuppliers = useMemo(() => {
    let result = MOCK_SUPPLIERS;

    // 1. Filtrado por término de búsqueda (nombre o email)
    if (searchTerm) {
      result = result.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.contactEmail.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 2. Filtrado por estado rápido
    if (filterStatus !== 'Todos') {
      result = result.filter(s => s.status === filterStatus);
    }

    // 3. Filtrado por categoría
    if (filterCategory !== 'Todas') {
      result = result.filter(s => s.category === filterCategory);
    }

    // 4. Filtrado por rango de fecha (Contract Date)
    if (dateRange.start && dateRange.end) {
      const start = parseISO(dateRange.start);
      const end = parseISO(dateRange.end);
      
      result = result.filter(s => {
        const contractDate = parseISO(s.contractDate);
        return contractDate >= start && contractDate <= end;
      });
    }

    // 5. Ordenamiento
    result.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      
      let comparison = 0;
      if (aValue > bValue) comparison = 1;
      if (aValue < bValue) comparison = -1;

      return sortOrder === 'asc' ? comparison : comparison * -1;
    });

    return result;
  }, [searchTerm, filterStatus, filterCategory, dateRange, sortBy, sortOrder]);

  // Lógica de paginación
  const totalPages = Math.ceil(filteredAndSortedSuppliers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentSuppliers = filteredAndSortedSuppliers.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSort = (column: 'name' | 'contractDate') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc'); 
    }
  };

  const SortIndicator = ({ column }: { column: 'name' | 'contractDate' }) => {
    if (sortBy !== column) return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
    return sortOrder === 'asc' 
      ? <SortAsc className="w-3 h-3 text-blue-600" />
      : <SortDesc className="w-3 h-3 text-blue-600" />;
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-[#1A2C42] flex items-center">
          <Truck className="w-8 h-8 mr-3 text-amber-700" />
          Gestión de Proveedores (SCM)
        </h1>
        {/* Botón para agregar nuevo proveedor */}
        <button className="bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2 px-4 rounded-xl shadow-md transition duration-150">
          + Registrar Nuevo Proveedor
        </button>
      </div>

      {/* Área de Control y Filtros */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 mb-6">
        
        {/* Filtros Rápidos (Botones de Estado) */}
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-600 mb-2">Filtros Rápidos (Estado):</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Todos', status: 'Todos' as const, color: 'bg-amber-700' },
              { label: 'Activos', status: 'Activo' as const, color: 'bg-emerald-600' },
              { label: 'Bloqueados', status: 'Bloqueado' as const, color: 'bg-red-600' },
              { label: 'Pendientes Contrato', status: 'Pendiente de Contrato' as const, color: 'bg-indigo-600' },
            ].map(f => (
              <button
                key={f.status}
                onClick={() => setFilterStatus(f.status as SupplierStatus | 'Todos')}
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
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end border-t pt-4">
          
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

          {/* Filtro por Categoría */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
            <select
              id="category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as Category | 'Todas')}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Todas">Todas las Categorías</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          
          {/* Filtrar por Rango de Fecha de Contrato */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contrato Desde</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contrato Hasta</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

        </div>
      </div>

      {/* Tabla de Proveedores */}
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
                  Nombre / Contacto
                  <SortIndicator column="name" />
                </div>
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Categoría</th>
              
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('contractDate')}
              >
                <div className="flex items-center">
                  Fecha Contrato
                  <SortIndicator column="contractDate" />
                </div>
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Última Orden</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deuda Pendiente</th>
              
              <th className="relative px-6 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentSuppliers.map((supplier) => {
              const status = getStatusDisplay(supplier.status);
              return (
                <tr key={supplier.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{supplier.id}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{supplier.name}</div>
                    <div className="text-sm text-gray-500">{supplier.contactEmail}</div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{supplier.category}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      {format(parseISO(supplier.contractDate), 'dd/MM/yyyy')}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {format(parseISO(supplier.lastOrderDate), 'dd/MM/yyyy')}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${status.color} ${status.bg}`}>
                      <status.icon className={`w-3 h-3 mr-1.5 ${status.color}`} />
                      {supplier.status}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                    {supplier.pendingBalance > 0 
                      ? <span className="text-red-600">${supplier.pendingBalance.toLocaleString('es-MX')}</span>
                      : <span className="text-gray-500">$0</span>
                    }
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 transition-colors">Ver Perfil</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Paginación */}
        <div className="flex justify-between items-center p-4 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            Mostrando {startIndex + 1} a {Math.min(startIndex + ITEMS_PER_PAGE, filteredAndSortedSuppliers.length)} de {filteredAndSortedSuppliers.length} proveedores.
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
      {currentSuppliers.length === 0 && (
        <div className="text-center p-12 bg-white rounded-xl shadow-lg mt-6">
          <Filter className="w-10 h-10 mx-auto text-gray-400 mb-4" />
          <p className="text-xl text-gray-600">No se encontraron proveedores con los filtros aplicados.</p>
          <button 
            onClick={() => {
              setSearchTerm(''); setFilterStatus('Todos'); setFilterCategory('Todas'); setDateRange({ start: '', end: '' });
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

export default Proveedores;
