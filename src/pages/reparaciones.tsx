import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Search, X } from 'lucide-react';
import { getReparaciones, ESTADOS_REPARACION } from '../services/reparacion.service';
import type { Reparacion, Camion, Acoplado } from '../types/models';
import { getCamiones } from '../services/camion.service';
import { getAcoplados } from '../services/acoplado.service';
import { obtenerMensajeError } from '../utils/errores';
import { exportarExcel, exportarPDF } from '../utils/exportarReportes';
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
    const [todasLasReparaciones, setTodasLasReparaciones] = useState<Reparacion[]>([]);
    const [camiones, setCamiones] = useState<Camion[]>([]);
    const [acoplados, setAcoplados] = useState<Acoplado[]>([]);

    const [idInput, setIdInput] = useState('');
    const [patenteInput, setPatenteInput] = useState('');
    const [camionFiltro, setCamionFiltro] = useState('');
    const [acopladoFiltro, setAcopladoFiltro] = useState('');
    const [search, setSearch] = useState('');
    const [estadoFiltro, setEstadoFiltro] = useState('');
    const [pageSize, setPageSize] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                setLoading(true);
                setError('');

                const res = await getReparaciones({
                    page: 1,
                    limit: 1000,
                    sortBy: 'id_reparacion',
                    order: 'ASC',
                });

                const ordenadas = [...(res.data || [])].sort(
                    (a, b) => a.id_reparacion - b.id_reparacion
                );
                setTodasLasReparaciones(ordenadas);
            } catch (err) {
                setError(obtenerMensajeError(err, 'Error al cargar el listado de reparaciones.'));
            } finally {
                setLoading(false);
            }
        };

        void cargarDatos();
    }, []);

    useEffect(() => {
        const cargarOpciones = async () => {
            try {
                const [resCamiones, resAcoplados] = await Promise.all([
                    getCamiones({ limit: 1000, sortBy: 'patente', order: 'ASC' }),
                    getAcoplados({ limit: 1000, sortBy: 'patente', order: 'ASC' }),
                ]);
                setCamiones(resCamiones.data || []);
                setAcoplados(resAcoplados.data || []);
            } catch (err) {
                setError(obtenerMensajeError(err, 'No se pudieron cargar los filtros de unidades.'));
            }
        };

        void cargarOpciones();
    }, []);

    const term = search.trim().toLowerCase();
    const esNumero = /^\d+$/.test(term);
    const idTrim = idInput.trim();
    const patenteTrim = patenteInput.trim().toLowerCase();

    const reparacionesFiltradas = todasLasReparaciones.filter((r) => {
        if (estadoFiltro && r.estado.toLowerCase() !== estadoFiltro.toLowerCase()) {
            return false;
        }
        if (idTrim && String(r.id_reparacion) !== idTrim) {
            return false;
        }
        if (camionFiltro && r.id_camion !== Number(camionFiltro)) {
            return false;
        }
        if (acopladoFiltro && r.id_acoplado !== Number(acopladoFiltro)) {
            return false;
        }
        if (patenteTrim) {
            const patCamion = (r.camion?.patente ?? '').toLowerCase();
            const patAcoplado = (r.acoplado?.patente ?? '').toLowerCase();
            if (!patCamion.includes(patenteTrim) && !patAcoplado.includes(patenteTrim)) {
                return false;
            }
        }
        if (!term) {
            return true;
        }
        if (esNumero) {
            return String(r.id_reparacion) === term;
        }

        const descripcion = (r.descripcion ?? '').toLowerCase();
        const unidad = getUnidad(r).toLowerCase();
        return descripcion.includes(term) || unidad.includes(term);
    });

    const total = reparacionesFiltradas.length;
    let totalPages = Math.ceil(total / pageSize);
    if (totalPages < 1) {
        totalPages = 1;
    }

    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const reparaciones = reparacionesFiltradas.slice(startIndex, endIndex);

    let fromRecord = 0;
    let toRecord = 0;
    if (total > 0) {
        fromRecord = startIndex + 1;
        toRecord = Math.min(endIndex, total);
    }

    const prepararDatosReporte = () => {
        const fechaHoy = new Date().toISOString().slice(0, 10);

        return {
            titulo: 'Reporte de Reparaciones',
            nombreArchivo: `reparaciones_${fechaHoy}`,
            columnas: ['ID', 'Unidad', 'Descripción', 'Fecha Ingreso', 'Fecha Reparado', 'Costo', 'Estado'],
            filas: reparacionesFiltradas.map((r) => [
                r.id_reparacion,
                getUnidad(r),
                r.descripcion || '-',
                r.fecha_ingreso ? r.fecha_ingreso.slice(0, 10).split('-').reverse().join('/') : '-',
                r.fecha_reparado ? r.fecha_reparado.slice(0, 10).split('-').reverse().join('/') : '-',
                formatCosto(r.costo),
                r.estado,
            ]),
        };
    };

    const handleExportarExcel = () => {
        try {
            const datos = prepararDatosReporte();
            exportarExcel(datos);
        } catch (err) {
            setError(obtenerMensajeError(err, 'Error al exportar Excel de reparaciones'));
        }
    };

    const handleExportarPDF = () => {
        try {
            const datos = prepararDatosReporte();
            exportarPDF(datos);
        } catch (err) {
            setError(obtenerMensajeError(err, 'Error al exportar PDF de reparaciones'));
        }
    };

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

    const hayFiltros =
        search !== '' ||
        estadoFiltro !== '' ||
        idInput !== '' ||
        patenteInput !== '' ||
        camionFiltro !== '' ||
        acopladoFiltro !== '';

    const limpiarFiltros = () => {
        setSearch('');
        setEstadoFiltro('');
        setIdInput('');
        setPatenteInput('');
        setCamionFiltro('');
        setAcopladoFiltro('');
        setCurrentPage(1);
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="page-title-group">
                    <span className="page-breadcrumb">FLOTA / REPARACIONES</span>
                    <h2>Reparaciones</h2>
                    <p>Consultá el historial de mantenimiento de camiones y acoplados.</p>
                </div>

                <div className="page-header-actions">
                    <button
                        type="button"
                        className="btn-outline"
                        disabled={loading || total === 0}
                        onClick={handleExportarExcel}
                    >
                        Exportar Excel
                    </button>
                    <button
                        type="button"
                        className="btn-outline"
                        disabled={loading || total === 0}
                        onClick={handleExportarPDF}
                    >
                        Exportar PDF
                    </button>
                    <Link to="/reparaciones/nuevo" className="btn-primary">
                        Nueva reparación
                    </Link>
                </div>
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
                                placeholder="Buscar por descripción, unidad o ID..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                            {search && (
                                <button
                                    type="button"
                                    className="search-clear"
                                    aria-label="Limpiar búsqueda"
                                    onClick={() => {
                                        setSearch('');
                                        setCurrentPage(1);
                                    }}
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
                <div className="card-toolbar">
                    <div className="control-group">
                        <label htmlFor="filtro-id">ID de reparación</label>
                        <input
                            id="filtro-id"
                            type="number"
                            min="1"
                            className="input-field"
                            placeholder="Ej: 12"
                            value={idInput}
                            onChange={(e) => {
                                setIdInput(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                    </div>

                    <div className="control-group">
                        <label htmlFor="filtro-patente">Patente de la unidad</label>
                        <input
                            id="filtro-patente"
                            type="text"
                            className="input-field"
                            placeholder="Ej: AB123"
                            value={patenteInput}
                            onChange={(e) => {
                                setPatenteInput(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                    </div>

                    <div className="control-group">
                        <label htmlFor="filtro-camion">Camión</label>
                        <select
                            id="filtro-camion"
                            className="select-field"
                            value={camionFiltro}
                            onChange={(e) => {
                                setCamionFiltro(e.target.value);
                                setCurrentPage(1);
                            }}
                        >
                            <option value="">Todos</option>
                            {camiones.map((c) => (
                                <option key={c.id_camion} value={c.id_camion}>
                                    {c.patente} - {c.marca} {c.modelo}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="control-group">
                        <label htmlFor="filtro-acoplado">Acoplado</label>
                        <select
                            id="filtro-acoplado"
                            className="select-field"
                            value={acopladoFiltro}
                            onChange={(e) => {
                                setAcopladoFiltro(e.target.value);
                                setCurrentPage(1);
                            }}
                        >
                            <option value="">Todos</option>
                            {acoplados.map((a) => (
                                <option key={a.id_acoplado} value={a.id_acoplado}>
                                    {a.patente} ({a.tipo})
                                </option>
                            ))}
                        </select>
                    </div>

                    {hayFiltros && (
                        <button type="button" className="btn-outline" onClick={limpiarFiltros}>
                            Limpiar filtros
                        </button>
                    )}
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
                            disabled={safePage <= 1}
                            onClick={() => setCurrentPage(safePage - 1)}
                        >
                            Anterior
                        </button>
                        <span className="page-number">{safePage}</span>
                        <button
                            type="button"
                            className="page-btn"
                            disabled={safePage >= totalPages}
                            onClick={() => setCurrentPage(safePage + 1)}
                        >
                            Siguiente
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};