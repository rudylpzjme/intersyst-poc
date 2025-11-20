// src/components/Layout/Header.tsx

import { Menu, Bell, User } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { toggleSidebar } from '../../store/slices/uiSlice';

const Header: React.FC = () => {
  const dispatch = useDispatch();

  return (
    <header className="flex items-center justify-between h-16 px-4 md:px-6 bg-white border-b border-gray-200 shadow-sm">
      
      {/* 1. Botón para Toggle Sidebar (Visible en móviles, o para colapsar en desktop) */}
      <button
        onClick={() => dispatch(toggleSidebar())}
        className="text-[#1A2C42] p-2 rounded-lg md:hidden hover:bg-gray-100 transition-colors"
        aria-label="Toggle Menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* 2. Título de la Sección (Placeholder) */}
      <h1 className="text-xl font-semibold text-[#1A2C42] hidden md:block">
        Dashboard General
      </h1>
      
      {/* 3. Iconos y Perfil de Usuario */}
      <div className="flex items-center space-x-4">
        
        {/* Notificaciones */}
        <button 
          className="p-2 rounded-full text-gray-600 hover:bg-gray-100 relative"
          aria-label="Notificaciones"
        >
          <Bell className="w-5 h-5" />
          {/* Indicador de notificación (ejemplo de color SCM para alerta) */}
          <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-amber-700 ring-2 ring-white"></span>
        </button>
        
        {/* Perfil de Usuario */}
        <div className="flex items-center space-x-2 cursor-pointer">
          <User className="w-6 h-6 text-gray-500" />
          <span className="text-sm font-medium text-gray-700 hidden sm:block">
            Usuario Admin
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
