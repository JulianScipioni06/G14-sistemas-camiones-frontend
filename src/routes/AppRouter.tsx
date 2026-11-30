import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '../components/layout/layout';
import { Home } from '../pages/home';
import { Login } from '../pages/login';
import { Usuarios } from '../pages/usuarios';
import { UsuarioDetalle } from '../pages/usuarioDetalle';
import { ProtectedRoute } from './ProtectedRoute';
import { Viajes } from '../pages/viajes';
import { ViajeDetalle } from '../pages/viajeDetalle';
import { Incidencias } from '../pages/incidencias';
import { IncidenciaDetalle } from '../pages/incidenciaDetalle';
import { Ingresos } from '../pages/ingresos';
import { IngresoDetalle } from '../pages/ingresosDetalle';
import { Gastos } from '../pages/gastos';
import { GastoDetalle } from '../pages/gastosDetalle';
import { Camiones } from '../pages/camiones';
import { CamionDetalle } from '../pages/camionDetalle';
import { Choferes } from '../pages/choferes';
import { ChoferDetalle } from '../pages/choferDetalle';
import { Clientes } from '../pages/clientes';
import { ClienteDetalle } from '../pages/clienteDetalle';
import { Acoplados } from '../pages/acoplados';
import { AcopladoDetalle } from '../pages/acopladoDetalle';
import { Reparaciones } from '../pages/reparaciones';
import { ReparacionDetalle } from '../pages/reparacionDetalle';
import { Perfil } from '../pages/perfil';
import { Registro } from '../pages/registro';
import { RecuperarContrasena } from '../pages/recuperarContrasena';


export const AppRouter = () => {
    return (
        <BrowserRouter>
        <Routes>
            {/* Rutas públicas (sin sidebar) */}
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/recuperar-contrasena" element={<RecuperarContrasena />} />

            {/* Rutas privadas (con Layout: Sidebar + Header + Footer) */}
            <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="usuarios" element={<Usuarios />} />
                <Route path="usuarios/nuevo" element={<UsuarioDetalle />} />
                <Route path="usuarios/:id" element={<UsuarioDetalle />} />
                <Route path="viajes" element={<Viajes />} />
                <Route path="viajes/nuevo" element={<ViajeDetalle />} />
                <Route path="viajes/:id" element={<ViajeDetalle />} />
                <Route path="incidencias" element={<Incidencias />} />
                <Route path="incidencias/nuevo" element={<IncidenciaDetalle />} />
                <Route path="incidencias/:id" element={<IncidenciaDetalle />} />
                <Route path="ingresos" element={<Ingresos />} />
                <Route path="ingresos/nuevo" element={<IngresoDetalle />} />
                <Route path="ingresos/:id" element={<IngresoDetalle />} />
                <Route path="gastos" element={<Gastos />} />
                <Route path="gastos/nuevo" element={<GastoDetalle />} />
                <Route path="gastos/:id" element={<GastoDetalle />} />
                <Route path="camiones" element={<Camiones />} />
                <Route path="camiones/nuevo" element={<CamionDetalle />} />
                <Route path="camiones/:id" element={<CamionDetalle />} />
                <Route path="acoplados" element={<Acoplados />} />
                <Route path="acoplados/nuevo" element={<AcopladoDetalle />} />
                <Route path="acoplados/:id" element={<AcopladoDetalle />} />
                <Route path="reparaciones" element={<Reparaciones />} />
                <Route path="reparaciones/nuevo" element={<ReparacionDetalle />} />
                <Route path="reparaciones/:id" element={<ReparacionDetalle />} />
                <Route path="choferes" element={<Choferes />} />
                <Route path="choferes/nuevo" element={<ChoferDetalle />} />
                <Route path="/choferes/:id" element={<ChoferDetalle />} />
                <Route path="/clientes" element={<Clientes />} />
                <Route path="/clientes/nuevo" element={<ClienteDetalle />} />
                <Route path="/clientes/:id" element={<ClienteDetalle />} />
                <Route path="/perfil" element={<Perfil />} />
            </Route>
            </Route>
        </Routes>
        </BrowserRouter>
    );
};