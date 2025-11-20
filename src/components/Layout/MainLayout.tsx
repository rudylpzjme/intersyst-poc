// src/components/Layout/MainLayout.tsx

import Header from './Header';
import Sidebar from './Sidebar';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

const MainLayout: React.FC = () => {
  // Estado para el sidebar (ej. manejado por Redux)
  const isSidebarOpen = useSelector((state: RootState) => state.ui.isSidebarOpen);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* 1. Sidebar */}
      <Sidebar />

      {/* 2. Área de Contenido Principal */}
      <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-300
        ${isSidebarOpen ? 'md:ml-64' : 'md:ml-20'}`} // Ajuste para desktop
      >
        <Header />

        {/* Espacio para renderizar el contenido de la ruta */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8">
          <Outlet /> {/* Renderiza el contenido de la ruta actual */}
        </main>
      </div>
    </div>
  );
};
export default MainLayout;
