import { Link, NavLink, Outlet } from 'react-router-dom';
import { getStoredUser, logoutRequest } from '../../services/auth.service';
import './Layout.css';

export const Layout = () => {
  const currentUser = getStoredUser();

  let headerTitle = 'Panel de Gestión';
  if (currentUser) {
    headerTitle = `Panel de Gestión · ${currentUser.usuario} (${currentUser.rol})`;
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h2 className="sidebar-title">Sistema Camiones</h2>
        </div>

        <nav className="sidebar-nav">
          <ul>
            <li><NavLink to="/" end>Inicio / Dashboard</NavLink></li>
            <li><NavLink to="/perfil">Mi Perfil</NavLink></li>
            <li><NavLink to="/usuarios">Usuarios</NavLink></li>
            <li><NavLink to="/viajes">Viajes</NavLink></li>
            <li><NavLink to="/incidencias">Incidencias</NavLink></li>
            <li><NavLink to="/ingresos">Ingresos</NavLink></li>
            <li><NavLink to="/gastos">Gastos</NavLink></li>
            <li><NavLink to="/camiones">Camiones</NavLink></li>
            <li><NavLink to="/acoplados">Acoplados</NavLink></li>
            <li><NavLink to="/reparaciones">Reparaciones</NavLink></li>
            <li><NavLink to="/choferes">Choferes</NavLink></li>
            <li><NavLink to="/clientes">Clientes</NavLink></li>
          </ul>
        </nav>
      </aside>

      <div className="main-container">
        <header className="header">
          <span className="header-title">{headerTitle}</span>
          <Link to="/login" className="header-logout" onClick={logoutRequest}>
            Cerrar sesión
          </Link>
        </header>

        <main className="content">
          <Outlet />
        </main>

        <footer className="footer">
          <p>G14 - Sistema de Gestión de Camiones © 2026</p>
        </footer>
      </div>
    </div>
  );
};