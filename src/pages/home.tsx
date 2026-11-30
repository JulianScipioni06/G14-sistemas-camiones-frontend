import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Truck,
    AlertTriangle,
    Users,
    Building2,
    ArrowRight,
    Plus,
} from 'lucide-react';
import api from '../api/axios';
import { getStoredUser } from '../services/auth.service';
import type { ApiResponse, Viaje, Incidencia } from '../types/models';
import '../styles/ui.css';
import '../styles/home.css';

interface DashboardMetrics {
    totalViajes: number;
    viajesEnCurso: number;
    totalIncidencias: number;
    totalCamiones: number;
    totalClientes: number;
}

export const Home = () => {
    const currentUser = getStoredUser();

    const [metrics, setMetrics] = useState<DashboardMetrics>({
        totalViajes: 0,
        viajesEnCurso: 0,
        totalIncidencias: 0,
        totalCamiones: 0,
        totalClientes: 0,
    });
    const [ultimosViajes, setUltimosViajes] = useState<Viaje[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const cargarResumen = async () => {
        try {
            setLoading(true);
            const [resViajes, resIncidencias, resCamiones, resClientes] =
            await Promise.allSettled([
                api.get<ApiResponse<Viaje[]>>('/viajes'),
                api.get<ApiResponse<Incidencia[]>>('/incidencias'),
                api.get<ApiResponse<unknown[]>>('/camiones'),
                api.get<ApiResponse<unknown[]>>('/clientes'),
            ]);

            let listaViajes: Viaje[] = [];
            if (resViajes.status === 'fulfilled' && Array.isArray(resViajes.value.data.data)) {
            listaViajes = resViajes.value.data.data;
            }

            let totalIncidencias = 0;
            if (
            resIncidencias.status === 'fulfilled' &&
            Array.isArray(resIncidencias.value.data.data)
            ) {
            totalIncidencias = resIncidencias.value.data.data.length;
            }

            let totalCamiones = 0;
            if (
            resCamiones.status === 'fulfilled' &&
            Array.isArray(resCamiones.value.data.data)
            ) {
            totalCamiones = resCamiones.value.data.data.length;
            }

            let totalClientes = 0;
            if (
            resClientes.status === 'fulfilled' &&
            Array.isArray(resClientes.value.data.data)
            ) {
            totalClientes = resClientes.value.data.data.length;
            }

            const enCurso = listaViajes.filter(
            (v) => v.estado.toLowerCase() === 'en_curso'
            ).length;

            setMetrics({
            totalViajes: listaViajes.length,
            viajesEnCurso: enCurso,
            totalIncidencias,
            totalCamiones,
            totalClientes,
            });

            setUltimosViajes(listaViajes.slice(0, 5));
        } finally {
            setLoading(false);
        }
        };

        void cargarResumen();
    }, []);

    const getEstadoBadgeClass = (estado: string) => {
        const normalizado = estado.toLowerCase();
        if (normalizado === 'finalizado' || normalizado === 'completado') {
        return 'badge badge-success';
        }
        if (normalizado === 'en_curso' || normalizado === 'en curso') {
        return 'badge badge-accent';
        }
        if (normalizado === 'pendiente') {
        return 'badge badge-warning';
        }
        return 'badge';
    };

    let saludoUsuario = 'Bienvenido al panel operativo';
    if (currentUser) {
        saludoUsuario = `Bienvenido, ${currentUser.usuario}`;
    }

    let textoEnCurso = `${metrics.viajesEnCurso} en curso actualmente`;
    if (loading) {
        textoEnCurso = 'Actualizando datos...';
    }

    return (
        <div className="page-container">
        <div className="page-header">
            <div className="page-title-group">
            <span className="page-breadcrumb">INICIO / DASHBOARD</span>
            <h2>{saludoUsuario}</h2>
            <p>Resumen general de operaciones, flota y novedades del sistema.</p>
            </div>

            <div className="page-header-actions">
            <Link to="/viajes/nuevo" className="btn-primary">
                <Plus size={16} />
                Registrar viaje
            </Link>
            </div>
        </div>

        <div className="dashboard-stats-grid">
            <div className="stat-card">
            <div className="stat-info">
                <span className="stat-label">Viajes registrados</span>
                <span className="stat-value">{metrics.totalViajes}</span>
                <span className="stat-sub">{textoEnCurso}</span>
            </div>
            <div className="stat-icon-box">
                <Truck size={20} />
            </div>
            </div>

            <div className="stat-card">
            <div className="stat-info">
                <span className="stat-label">Incidencias</span>
                <span className="stat-value">{metrics.totalIncidencias}</span>
                <span className="stat-sub">Novedades reportadas en ruta</span>
            </div>
            <div className="stat-icon-box">
                <AlertTriangle size={20} />
            </div>
            </div>

            <div className="stat-card">
            <div className="stat-info">
                <span className="stat-label">Flota de camiones</span>
                <span className="stat-value">{metrics.totalCamiones}</span>
                <span className="stat-sub">Unidades dadas de alta</span>
            </div>
            <div className="stat-icon-box">
                <Users size={20} />
            </div>
            </div>

            <div className="stat-card">
            <div className="stat-info">
                <span className="stat-label">Clientes activos</span>
                <span className="stat-value">{metrics.totalClientes}</span>
                <span className="stat-sub">Empresas y dadores de carga</span>
            </div>
            <div className="stat-icon-box">
                <Building2 size={20} />
            </div>
            </div>
        </div>

        <div className="dashboard-main-grid">
            <div className="card">
            <div className="card-detail-header">
                <h3>Últimos viajes</h3>
                <Link to="/viajes" className="btn-outline">
                Ver todos
                </Link>
            </div>

            <div className="table-scroll">
                <table className="data-table">
                <thead>
                    <tr>
                    <th>Remito</th>
                    <th>Fecha</th>
                    <th>Destino</th>
                    <th>Carga</th>
                    <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
                    {loading && (
                    <tr>
                        <td colSpan={5} className="table-empty">
                        Cargando movimientos recientes...
                        </td>
                    </tr>
                    )}

                    {!loading && ultimosViajes.length === 0 && (
                    <tr>
                        <td colSpan={5} className="table-empty">
                        Todavía no hay viajes registrados.
                        </td>
                    </tr>
                    )}

                    {!loading &&
                    ultimosViajes.map((v) => {
                        let labelRemito = v.remito;
                        if (!labelRemito) {
                        labelRemito = `Viaje #${v.id_viaje}`;
                        }
                        return (
                        <tr key={v.id_viaje}>
                            <td>
                            <Link to={`/viajes/${v.id_viaje}`} className="record-link">
                                {labelRemito}
                            </Link>
                            </td>
                            <td>{v.fecha_carga.slice(0, 10)}</td>
                            <td>{v.destino}</td>
                            <td>{v.kgs} kg</td>
                            <td>
                            <span className={getEstadoBadgeClass(v.estado)}>{v.estado}</span>
                            </td>
                        </tr>
                        );
                    })}
                </tbody>
                </table>
            </div>
            </div>

            <div className="card">
            <div className="card-detail-header">
                <h3>Accesos rápidos</h3>
            </div>

            <div className="quick-actions-list">
                <Link to="/viajes" className="quick-action-item">
                <div className="quick-action-text">
                    <strong>Gestión de Viajes</strong>
                    <span>Consultar recorridos, remitos y estados</span>
                </div>
                <ArrowRight size={16} />
                </Link>

                <Link to="/incidencias/nuevo" className="quick-action-item">
                <div className="quick-action-text">
                    <strong>Reportar Incidencia</strong>
                    <span>Registrar un inconveniente en un traslado</span>
                </div>
                <ArrowRight size={16} />
                </Link>

                <Link to="/camiones" className="quick-action-item">
                <div className="quick-action-text">
                    <strong>Flota y Acoplados</strong>
                    <span>Ver disponibilidad y estado de unidades</span>
                </div>
                <ArrowRight size={16} />
                </Link>

                <Link to="/usuarios" className="quick-action-item">
                <div className="quick-action-text">
                    <strong>Usuarios y Roles</strong>
                    <span>Administrar cuentas de acceso al sistema</span>
                </div>
                <ArrowRight size={16} />
                </Link>
            </div>
            </div>
        </div>
        </div>
    );
};