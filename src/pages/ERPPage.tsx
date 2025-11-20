/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
// Componente para una tabla de datos genérica
const ReportTable = ({ title, data, columns }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-lg">
    <h3 className="text-xl font-semibold mb-4 text-gray-800">{title}</h3>
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col: any, index: any) => (
              <th
                key={index}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row: any, rowIndex: any) => (
            <tr key={rowIndex}>
              {/* Aquí se asume que los datos coinciden con las columnas */}
              {Object.values(row).map((value: any, colIndex) => (
                <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

// Componente para una tarjeta de métrica financiera destacada
const FinancialMetricCard = ({ title, value, status }: any) => (
  <div className="bg-white p-5 rounded-xl shadow-md border-l-4 border-blue-500">
    <p className="text-sm font-medium text-gray-500">{title}</p>
    <h3 className="text-2xl font-bold mt-1 text-gray-900">{value}</h3>
    <span className={`text-xs ${status === 'Good' ? 'text-green-600' : 'text-red-600'}`}>
      {status === 'Good' ? '↑ 5% vs. Mes Anterior' : '↓ 3% vs. Presupuesto'}
    </span>
  </div>
);


const ERPPage = () => {
  // Datos simulados para la tabla
  const revenueData = [
    { period: '2025-Q1', amount: '$320,000', margin: '25%', status: 'Completado' },
    { period: '2025-Q2', amount: '$350,000', margin: '28%', status: 'En Curso' },
    { period: '2025-Q3', amount: '$300,000', margin: '22%', status: 'Pendiente' },
  ];
  const revenueColumns = ['Período', 'Monto', 'Margen Bruto', 'Estado'];

  return (
    <div>
      <h1 className="text-3xl font-semibold mb-6 text-gray-800">
        💰 Módulo ERP: Finanzas y Recursos
      </h1>

      {/* --- Indicadores Financieros Clave (Cards) --- */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <FinancialMetricCard title="Ingresos Netos" value="$850K" status="Good" />
        <FinancialMetricCard title="Costo de Bienes (COGS)" value="$420K" status="Good" />
        <FinancialMetricCard title="Margen Operativo" value="38%" status="Good" />
        <FinancialMetricCard title="Gastos Fijos Pendientes" value="$50K" status="Bad" />
      </div>

      {/* --- Pestañas de Navegación Secundaria (Finanzas vs. Recursos) --- */}
      <div className="flex border-b border-gray-300 mb-6 space-x-4">
        <button className="py-2 px-4 text-blue-600 border-b-2 border-blue-600 font-medium">
          Reportes Financieros
        </button>
        <button className="py-2 px-4 text-gray-500 hover:text-gray-700">
          Gestión de Personal
        </button>
        <button className="py-2 px-4 text-gray-500 hover:text-gray-700">
          Activos Fijos
        </button>
      </div>

      {/* --- Contenido Principal: Gráficos y Tablas --- */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Columna Principal para Gráficos (Ocupa 2/3) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-lg h-96">
            <h3 className="text-xl font-semibold mb-3">Tendencia de Ingresos vs. Gastos</h3>
            <p className="text-gray-500">
              [Placeholder de Gráfico de Barras: Comparativa Mensual]
            </p>
          </div>
          
          <ReportTable 
            title="Detalle de Ingresos por Período" 
            data={revenueData} 
            columns={revenueColumns}
          />
        </div>

        {/* Columna Lateral para Resúmenes (Ocupa 1/3) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Resumen de Cuentas por Cobrar */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold mb-3">Cuentas por Cobrar (CxC)</h3>
            <ul className="space-y-3 mt-4 text-sm">
                <li className="flex justify-between"><span>A 30 días:</span> <span className="font-bold text-green-600">$120K</span></li>
                <li className="flex justify-between"><span>A 60 días:</span> <span className="font-bold text-yellow-600">$35K</span></li>
                <li className="flex justify-between"><span>Vencidas (+90 días):</span> <span className="font-bold text-red-600">$10K</span></li>
            </ul>
            <button className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
                Ver Detalles
            </button>
          </div>

          {/* Resumen de Utilización de Recursos */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold mb-3">Utilización de Personal</h3>
            <p className="text-2xl font-bold text-gray-800">85%</p>
            <p className="text-sm text-gray-500">15 empleados sobre-asignados.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ERPPage;
