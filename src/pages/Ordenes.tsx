/* eslint-disable react-hooks/static-components */
import React, { useState, useMemo } from 'react';
import { 
  Package, Search, ChevronLeft, ChevronRight, Filter, SortAsc, SortDesc, Truck, CheckCircle, Clock, XCircle, ArrowUpDown, Calendar, DollarSign
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

// ----------------------------------------------------------------------
// 1. Tipado de Datos y Mock Data
// ----------------------------------------------------------------------

type OrderStatus = 'Pendiente' | 'Procesando' | 'Enviada' | 'Entregada' | 'Cancelada';

interface Order {
  id: number;
  customerName: string;
  total: number;
  orderDate: string; // ISO Date string
  shippingStatus: OrderStatus;
  trackingNumber: string;
}

const MOCK_ORDERS: Order[] = Array.from({ length: 20 }, (_, i) => {
  const statusIndex = i % 5;
  const status: OrderStatus = 
    statusIndex === 0 ? 'Pendiente' : 
    statusIndex === 1 ? 'Procesando' : 
    statusIndex === 2 ? 'Enviada' : 
    statusIndex === 3 ? 'Entregada' : 
    'Cancelada';
    
  return {
    id: 1000 + i + 1,
    customerName: `Cliente ${i + 1}`,
    total: 50 + (i + 1) * 20.5,
    orderDate: format(new Date(2024, 8, i + 1), 'yyyy-MM-dd'),
    shippingStatus: status,
    trackingNumber: `TRACK-${1000 + i + 1}`,
  };
});

// ----------------------------------------------------------------------
// 2. Componente de la Página de Órdenes
// ----------------------------------------------------------------------

const ITEMS_PER_PAGE = 10;

const Ordenes: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'Todas'>('Todas');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [sortBy, setSortBy] = useState<'orderDate' | 'total'>('orderDate');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc'); // Por defecto, mostrar las más recientes primero

  // Funciones de Iconos y Estilos para el estado
  const getStatusDisplay = (status: OrderStatus) => {
    switch (status) {
      case 'Pendiente': return { icon: Clock, color: 'text-amber-700', bg: 'bg-amber-100' }; // SCM Alert Color
      case 'Procesando': return { icon: Truck, color: 'text-blue-600', bg: 'bg-blue-100' }; // ERP Color
      case 'Enviada': return { icon: Truck, color: 'text-indigo-600', bg: 'bg-indigo-100' };
      case 'Entregada': return { icon: CheckCircle, color: 'text-emerald-700', bg: 'bg-emerald-100' }; // CRM Success Color
      case 'Cancelada': return { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' }; // Error Color
      default: return { icon: Package, color: 'text-gray-500', bg: 'bg-gray-100' };
    }
  };

  // Lógica de filtrado y ordenamiento (Memoizada para optimizar)
  const filteredAndSortedOrders = useMemo(() => {
    let result = MOCK_ORDERS;

    // 1. Filtrado por término de búsqueda (nombre del cliente o tracking)
    if (searchTerm) {
      result = result.filter(o => 
        o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        o.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 2. Filtrado por estado rápido
    if (filterStatus !== 'Todas') {
      result = result.filter(o => o.shippingStatus === filterStatus);
    }

    // 3. Filtrado por rango de fecha (Order Date)
    if (dateRange.start && dateRange.end) {
      const start = parseISO(dateRange.start);
      const end = parseISO(dateRange.end);
      
      result = result.filter(o => {
        const orderDate = parseISO(o.orderDate);
        return orderDate >= start && orderDate <= end;
      });
    }

    // 4. Ordenamiento
    result.sort((a, b) => {
      let aValue: string | number = a[sortBy];
      let bValue: string | number = b[sortBy];

      if (sortBy === 'total') {
          // Ordenamiento numérico
          aValue = a.total;
          bValue = b.total;
      }
      
      let comparison = 0;
      if (aValue > bValue) comparison = 1;
      if (aValue < bValue) comparison = -1;

      return sortOrder === 'asc' ? comparison : comparison * -1;
    });

    return result;
  }, [searchTerm, filterStatus, dateRange, sortBy, sortOrder]);

  // Lógica de paginación
  const totalPages = Math.ceil(filteredAndSortedOrders.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentOrders = filteredAndSortedOrders.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSort = (column: 'orderDate' | 'total') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder(column === 'orderDate' ? 'desc' : 'asc'); // Fechas por defecto descendente, Total ascendente
    }
  };

  const SortIndicator = ({ column }: { column: 'orderDate' | 'total' }) => {
    if (sortBy !== column) return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
    return sortOrder === 'asc' 
      ? <SortAsc className="w-3 h-3 text-blue-600" />
      : <SortDesc className="w-3 h-3 text-blue-600" />;
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-[#1A2C42] flex items-center">
          <Package className="w-8 h-8 mr-3 text-emerald-700" />
          Gestión de Órdenes de Venta
        </h1>
        {/* Botón para crear nueva orden */}
        <button className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 px-4 rounded-xl shadow-md transition duration-150">
          + Crear Nueva Orden
        </button>
      </div>

      {/* Área de Control y Filtros */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 mb-6">
        
        {/* Filtros Rápidos (Botones de Estado) */}
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-600 mb-2">Filtros Rápidos (Estado de Envío):</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Todas', status: 'Todas' },
              { label: 'Pendientes', status: 'Pendiente', color: 'bg-amber-500' }, // SCM Alert Color
              { label: 'Enviadas', status: 'Enviada', color: 'bg-indigo-500' },
              { label: 'Canceladas', status: 'Cancelada', color: 'bg-red-500' },
            ].map(f => (
              <button
                key={f.status}
                onClick={() => setFilterStatus(f.status as OrderStatus | 'Todas')}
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
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Buscar Cliente o Tracking</label>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Desde</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Hasta</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

        </div>
      </div>

      {/* Tabla de Órdenes */}
      <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
              
              {/* Columna Total con Ordenamiento */}
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('total')}
              >
                <div className="flex items-center">
                  Total
                  <SortIndicator column="total" />
                </div>
              </th>
              
              {/* Columna Fecha con Ordenamiento */}
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('orderDate')}
              >
                <div className="flex items-center">
                  Fecha de Orden
                  <SortIndicator column="orderDate" />
                </div>
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado de Envío</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tracking</th>
              <th className="relative px-6 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentOrders.map((order) => {
              const status = getStatusDisplay(order.shippingStatus);
              return (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.id}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.customerName}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-emerald-700">
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      {order.total.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      {format(parseISO(order.orderDate), 'dd/MM/yyyy')}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${status.color} ${status.bg}`}>
                      <status.icon className={`w-3 h-3 mr-1.5 ${status.color}`} />
                      {order.shippingStatus}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-mono">{order.trackingNumber}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 transition-colors">Detalles</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Paginación */}
        <div className="flex justify-between items-center p-4 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            Mostrando {startIndex + 1} a {Math.min(startIndex + ITEMS_PER_PAGE, filteredAndSortedOrders.length)} de {filteredAndSortedOrders.length} órdenes.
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
      {currentOrders.length === 0 && (
        <div className="text-center p-12 bg-white rounded-xl shadow-lg mt-6">
          <Filter className="w-10 h-10 mx-auto text-gray-400 mb-4" />
          <p className="text-xl text-gray-600">No se encontraron órdenes con los filtros aplicados.</p>
          <button 
            onClick={() => {
              setSearchTerm(''); setFilterStatus('Todas'); setDateRange({ start: '', end: '' });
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

export default Ordenes;
