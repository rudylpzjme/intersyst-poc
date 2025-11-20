// src/App.tsx

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import Dashboard from './pages/Dashboard';
import './App.css'
import Clientes from './pages/Clientes';
import Ordenes from './pages/Ordenes';
import Compras from './pages/Compras';
import Empleados from './pages/Empleados';
import RRHHOperaciones from './pages/RRHHOperaciones';
import Proveedores from './pages/Proveedores';
import Citas from './pages/Citas';
import Tickets from './pages/Tickets';
import Servicios from './pages/Servicios';
// ... importar las demás páginas

const App: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<MainLayout />}>
        {/* Espacio para renderizar el contenido de la ruta */}
        <Route index element={<Dashboard />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="ordenes" element={<Ordenes />} />
        <Route path="compras" element={<Compras />} />
        <Route path="empleados" element={<Empleados />} />
        <Route path="rrhh" element={<RRHHOperaciones />} />
        <Route path="proveedores" element={<Proveedores />} />
        <Route path="citas" element={<Citas />} />
        <Route path="tickets" element={<Tickets />} />
        <Route path="servicios" element={<Servicios />} />
        {/* ... agregar las demás rutas aquí */}
        <Route path="*" element={<div>404 | No Encontrado</div>} />
      </Route>
    </Routes>
  </BrowserRouter>
);

export default App;
