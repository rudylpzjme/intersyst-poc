// src/components/Layout/Sidebar.tsx

import { LayoutDashboard, Users, Package, ShoppingCart, Briefcase, ShieldHalf, Truck, Calendar, Ticket, Wrench } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { name: 'Clientes', icon: Users, path: '/clientes' },
  { name: 'Ordenes', icon: Package, path: '/ordenes' },
  { name: 'Compras', icon: ShoppingCart, path: '/compras' },
  { name: 'Empleados', icon: Briefcase, path: '/empleados' },
  { name: 'Recursos Humanos', icon: ShieldHalf, path: '/rrhh' },
  { name: 'Proveedores', icon: Truck, path: '/proveedores' },
  { name: 'Citas', icon: Calendar, path: '/citas' },
  { name: 'Tickets', icon: Ticket, path: '/tickets' },
  { name: 'Servicios', icon: Wrench, path: '/servicios' },
];

const Sidebar: React.FC = () => {
  // Nota: Implementar lógica de Redux/Tailwind para el toggle responsivo aquí
  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    `flex items-center p-3 text-sm font-medium transition-colors duration-200 
    ${isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`;

  return (
    <aside className="fixed inset-y-0 left-0 z-30 w-64 bg-[#1A2C42] text-white overflow-y-auto 
      transition-transform duration-300 transform -translate-x-full md:translate-x-0">
      
      {/* Logo/Título */}
      <div className="flex items-center justify-center h-16 border-b border-gray-700">
        <span className="text-xl font-bold">INTERSYST 360</span>
      </div>

      {/* Menú de Navegación */}
      <nav className="mt-6">
        <ul>
          {navItems.map((item) => (
            <li key={item.name}>
              <NavLink to={item.path} className={linkClasses}>
                <item.icon className="w-5 h-5 mr-3" />
                <span>{item.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
