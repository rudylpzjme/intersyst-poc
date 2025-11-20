/* eslint-disable react-hooks/static-components */
import React, { useState, useMemo } from 'react';
import { 
  Briefcase, Search, ChevronLeft, ChevronRight, Filter, SortAsc, SortDesc, Calendar, ArrowUpDown, CheckCircle, Clock, CalendarOff, UserX, Building2, UserCircle 
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

// ----------------------------------------------------------------------
// 1. Tipado de Datos y Mock Data
// ----------------------------------------------------------------------

type EmployeeStatus = 'Activo' | 'Vacaciones' | 'Baja' | 'Prueba';
type Department = 'Ventas' | 'Logística' | 'Finanzas' | 'RRHH' | 'IT';

interface Employee {
  id: number;
  name: string;
  position: string;
  department: Department;
  hireDate: string; // Fecha de contratación
  status: EmployeeStatus;
  salary: number;
}

const DEPARTMENTS: Department[] = ['Ventas', 'Logística', 'Finanzas', 'RRHH', 'IT'];

const MOCK_EMPLOYEES: Employee[] = Array.from({ length: 20 }, (_, i) => {
  const statusIndex = i % 4;
  const status: EmployeeStatus = 
    statusIndex === 0 ? 'Activo' : 
    statusIndex === 1 ? 'Vacaciones' : 
    statusIndex === 2 ? 'Prueba' : 
    'Baja';
  
  const hireDate = new Date(2023, Math.floor(i / 5), (i % 5) * 5 + 1);
    
  return {
    id: 9000 + i + 1,
    name: `Empleado ${i + 1}, Juan P.`,
    position: i % 3 === 0 ? 'Manager' : (i % 2 === 0 ? 'Analista' : 'Ejecutivo'),
    department: DEPARTMENTS[i % DEPARTMENTS.length],
    hireDate: format(hireDate, 'yyyy-MM-dd'),
    status: status,
    salary: 25000 + i * 1500,
  };
});

// ----------------------------------------------------------------------
// 2. Componente de la Página de Empleados
// ----------------------------------------------------------------------

const ITEMS_PER_PAGE = 10;

const Empleados: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<EmployeeStatus | 'Todos'>('Todos');
  const [filterDepartment, setFilterDepartment] = useState<Department | 'Todos'>('Todos');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [sortBy, setSortBy] = useState<'name' | 'hireDate'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc'); 

  // Funciones de Iconos y Estilos para el estado (Usando el color ERP: Azul Medio)
  const getStatusDisplay = (status: EmployeeStatus) => {
    switch (status) {
      case 'Activo': return { icon: CheckCircle, color: 'text-emerald-700', bg: 'bg-emerald-100' };
      case 'Vacaciones': return { icon: CalendarOff, color: 'text-amber-700', bg: 'bg-amber-100' };
      case 'Prueba': return { icon: Clock, color: 'text-indigo-600', bg: 'bg-indigo-100' };
      case 'Baja': return { icon: UserX, color: 'text-red-600', bg: 'bg-red-100' };
      default: return { icon: UserCircle, color: 'text-gray-500', bg: 'bg-gray-100' };
    }
  };

  // Lógica de filtrado y ordenamiento (Memoizada para optimizar)
  const filteredAndSortedEmployees = useMemo(() => {
    let result = MOCK_EMPLOYEES;

    // 1. Filtrado por término de búsqueda (nombre o posición)
    if (searchTerm) {
      result = result.filter(e => 
        e.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        e.position.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 2. Filtrado por estado rápido
    if (filterStatus !== 'Todos') {
      result = result.filter(e => e.status === filterStatus);
    }

    // 3. Filtrado por departamento
    if (filterDepartment !== 'Todos') {
      result = result.filter(e => e.department === filterDepartment);
    }

    // 4. Filtrado por rango de fecha (Hire Date)
    if (dateRange.start && dateRange.end) {
      const start = parseISO(dateRange.start);
      const end = parseISO(dateRange.end);
      
      result = result.filter(e => {
        const hireDate = parseISO(e.hireDate);
        return hireDate >= start && hireDate <= end;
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
  }, [searchTerm, filterStatus, filterDepartment, dateRange, sortBy, sortOrder]);

  // Lógica de paginación
  const totalPages = Math.ceil(filteredAndSortedEmployees.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentEmployees = filteredAndSortedEmployees.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSort = (column: 'name' | 'hireDate') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder(column === 'name' ? 'asc' : 'desc'); // Nombre ascendente, Fecha descendente
    }
  };

  const SortIndicator = ({ column }: { column: 'name' | 'hireDate' }) => {
    if (sortBy !== column) return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
    return sortOrder === 'asc' 
      ? <SortAsc className="w-3 h-3 text-blue-600" />
      : <SortDesc className="w-3 h-3 text-blue-600" />;
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-[#1A2C42] flex items-center">
          <Briefcase className="w-8 h-8 mr-3 text-blue-600" />
          Gestión de Empleados (ERP / RRHH)
        </h1>
        {/* Botón para agregar nuevo empleado */}
        <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-xl shadow-md transition duration-150">
          + Contratar Nuevo Empleado
        </button>
      </div>

      {/* Área de Control y Filtros */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 mb-6">
        
        {/* Filtros Rápidos (Botones de Estado) */}
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-600 mb-2">Filtros Rápidos (Estado y Tipo):</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Todos', status: 'Todos' as const, color: 'bg-blue-600' },
              { label: 'Activos', status: 'Activo' as const, color: 'bg-emerald-600' },
              { label: 'Vacaciones', status: 'Vacaciones' as const, color: 'bg-amber-600' },
              { label: 'En Período de Prueba', status: 'Prueba' as const, color: 'bg-indigo-600' },
            ].map(f => (
              <button
                key={f.status}
                onClick={() => setFilterStatus(f.status as EmployeeStatus | 'Todos')}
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
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Buscar por Nombre o Puesto</label>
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

          {/* Filtro por Departamento */}
          <div>
            <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">Departamento</label>
            <select
              id="department"
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value as Department | 'Todos')}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Todos">Todos los Departamentos</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          
          {/* Filtrar por Rango de Fecha de Contratación */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contratado Desde</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contratado Hasta</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="w-full py-2 px-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

        </div>
      </div>

      {/* Tabla de Empleados */}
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
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Puesto</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Departamento</th>
              
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('hireDate')}
              >
                <div className="flex items-center">
                  Fecha Contratación
                  <SortIndicator column="hireDate" />
                </div>
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              
              <th className="relative px-6 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentEmployees.map((employee) => {
              const status = getStatusDisplay(employee.status);
              return (
                <tr key={employee.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{employee.id}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{employee.name}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{employee.position}</td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-blue-600">
                      <Building2 className="w-3 h-3 mr-1.5" />
                      {employee.department}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      {format(parseISO(employee.hireDate), 'dd/MM/yyyy')}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${status.color} ${status.bg}`}>
                      <status.icon className={`w-3 h-3 mr-1.5 ${status.color}`} />
                      {employee.status}
                    </span>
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
            Mostrando {startIndex + 1} a {Math.min(startIndex + ITEMS_PER_PAGE, filteredAndSortedEmployees.length)} de {filteredAndSortedEmployees.length} empleados.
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
      {currentEmployees.length === 0 && (
        <div className="text-center p-12 bg-white rounded-xl shadow-lg mt-6">
          <Filter className="w-10 h-10 mx-auto text-gray-400 mb-4" />
          <p className="text-xl text-gray-600">No se encontraron empleados con los filtros aplicados.</p>
          <button 
            onClick={() => {
              setSearchTerm(''); setFilterStatus('Todos'); setFilterDepartment('Todos'); setDateRange({ start: '', end: '' });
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

export default Empleados;
