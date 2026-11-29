import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Search, X } from 'lucide-react';
import { getReparaciones, ESTADOS_REPARACION } from '../services/reparacion.service';
import type { Reparacion } from '../types/models';
import { obtenerMensajeError } from '../utils/errores';
import '../styles/ui.css';
import '../styles/reparaciones.css';

const formatFecha = (fecha: string | null) => {
    if (!fecha) {
        return '-';
    }
    return fecha.slice(0, 10);
};

const formatCosto = (costo: string | number | null) => {
    if (costo === null || costo === undefined || costo === '') {
        return '-';
    }
    return Number(costo).toLocaleString('es-AR', { style: 'currency', currency: 'ARS' });
};

const getUnidad = (r: Reparacion) => {
    const partes: string[] = [];
    if (r.camion) {
        partes.push(`Camión ${r.camion.patente}`);
    }
    if (r.acoplado) {
        partes.push(`Acoplado ${r.acoplado.patente}`);
    }
    if (partes.length === 0) {
        return '-';
    }
    return partes.join(' + ');
};

export const Reparaciones = () => {
    const [reparaciones, setReparaciones] = useState<Reparacion[]>([]);
    const [total, setTotal] = useState(0);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [estadoFiltro, setEstadoFiltro] = useState('');
    const [pageSize, setPageSize] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setCurrentPage(1);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                setLoading(true);
                setError('');

                const res = await getReparaciones({
                    page: currentPage,
                    limit: pageSize,
                    search: debouncedSearch || undefined,
                    estado: estadoFiltro || undefined,
                    sortBy: 'id_reparacion',
                    order: 'DESC',
                });

                setReparaciones(res.data || []);
                setTotal(res.total ?? 0);
            } catch (err) {
                setError(obtenerMensajeError(err, 'Error al cargar el listado de reparaciones.'));
            } finally {
                setLoading(false);
            }
        };

        void cargarDatos();
    }, [currentPage, pageSize, debouncedSearch, estadoFiltro]);

    const getEstadoBadgeClass = (estado: string) => {
        const normalizado = estado.toLowerCase();
        if (normalizado === 'finalizada') {
            return 'badge badge-success';
        }
        if (normalizado === 'en proceso') {
            return 'badge badge-accent';
        }
        if (normalizado === 'pendiente') {
            return 'badge badge-warning';
        }
        return 'badge';
    };

    const activas = reparaciones.filter((r) => r.estado !== 'Finalizada').length;

    let totalPages = Math.ceil(total / pageSize);
    if (totalPages < 1) {
        totalPages = 1;
    }

    let fromRecord = 0;
    let toRecord = 0;
    if (total > 0) {
        fromRecord = (currentPage - 1) * pageSize + 1;
        toRecord = Math.min(currentPage * pageSize, total);
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="page-title-group">
                    <span className="page-breadcrumb">FLOTA / REPARACIONES</span>
                    <h2>Reparaciones</h2>
                    <p>Consultá el historial de mantenimiento de camiones y acoplados.</p>
                </div>

                <Link to="/reparaciones/nuevo" className="btn-outline">
                    Nueva reparación
                </Link>
            </div>

            {error && (
                <div className="alert alert-error" role="alert">
                    <span>{error}</span>
                    <button type="button" className="alert-close" onClick={() => setError('')}>
                        <X size={16} />
                    </button>
                </div>
            )}

            <div className="count-banner">
                <Wrench size={18} />
                <span>
                    <strong>{total}</strong> reparaciones encontradas
                    {activas > 0 && ` · ${activas} activa(s) en esta página`}
                </span>
            </div>

            <div className="card">
                <div className="card-toolbar">
                    <div className="control-group">
                        <label htmlFor="search-reparaciones">Buscar reparaciones</label>
                        <div className="search-box reparaciones-search-box">
                            <Search size={16} className="search-icon" />
                            <input
                                id="search-reparaciones"
                                type="text"
                                className="search-input"
                                placeholder="Buscar por descripción..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            {search && (
                                <button
                                    type="button"
                                    className="search-clear"
                                    aria-label="Limpiar búsqueda"
                                    onClick={() => setSearch('')}
                                >
                                    <X size={15} />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="control-group">
                        <label htmlFor="estado-reparaciones">Estado</label>
                        <select
                            id="estado-reparaciones"
                            className="select-field"
                            value={estadoFiltro}
                            onChange={(e) => {
                                setEstadoFiltro(e.target.value);
                                setCurrentPage(1);
                            }}
                        >
                            <option value="">Todos</option>
                            {ESTADOS_REPARACION.map((est) => (
                                <option key={est} value={est}>
                                    {est}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="control-group">
                        <label htmlFor="page-size-reparaciones">Registros por página</label>
                        <select
                            id="page-size-reparaciones"
                            className="select-field"
                            value={pageSize}
                            onChange={(e) => {
                                setPageSize(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                        >
                            <option value={5}>5 reparaciones</option>
                            <option value={10}>10 reparaciones</option>
                            <option value={25}>25 reparaciones</option>
                        </select>
                    </div>
                </div>

                <div className="table-scroll">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th className="reparaciones-id-col">ID</th>
                                <th>Unidad</th>
                                <th>Descripción</th>
                                <th>Ingreso</th>
                                <th>Reparado</th>
                                <th className="reparaciones-num-col">Costo</th>
                                <th className="reparaciones-estado-col">Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr>
                                    <td colSpan={7} className="table-empty">
                                        Cargando registros...
                                    </td>
                                </tr>
                            )}

                            {!loading && reparaciones.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="table-empty">
                                        No se encontraron reparaciones.
                                    </td>
                                </tr>
                            )}

                            {!loading &&
                                reparaciones.map((r) => (
                                    <tr key={r.id_reparacion}>
                                        <td className="reparaciones-id-col">{r.id_reparacion}</td>
                                        <td>
                                            <Link
                                                to={`/reparaciones/${r.id_reparacion}`}
                                                className="record-link"
                                            >
                                                {getUnidad(r)}
                                            </Link>
                                        </td>
                                        <td className="reparaciones-desc-col" title={r.descripcion ?? ''}>
                                            {r.descripcion || '-'}
                                        </td>
                                        <td className="reparaciones-num-col">{formatFecha(r.fecha_ingreso)}</td>
                                        <td className="reparaciones-num-col">{formatFecha(r.fecha_reparado)}</td>
                                        <td className="reparaciones-num-col">{formatCosto(r.costo)}</td>
                                        <td className="reparaciones-estado-col">
                                            <span className={getEstadoBadgeClass(r.estado)}>{r.estado}</span>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>

                <div className="pagination-bar">
                    <span>
                        {fromRecord}–{toRecord} de {total} reparaciones
                    </span>

                    <div className="pagination-controls">
                        <button
                            type="button"
                            className="page-btn"
                            disabled={currentPage <= 1}
                            onClick={() => setCurrentPage(currentPage - 1)}
                        >
                            Anterior
                        </button>
                        <span className="page-number">{currentPage}</span>
                        <button
                            type="button"
                            className="page-btn"
                            disabled={currentPage >= totalPages}
                            onClick={() => setCurrentPage(currentPage + 1)}
                        >
                            Siguiente
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};