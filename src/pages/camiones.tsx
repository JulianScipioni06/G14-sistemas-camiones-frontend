import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, Search, X, AlertTriangle } from 'lucide-react';
import { getCamiones } from '../services/camion.service';
import type { Camion } from '../types/models';
import { obtenerMensajeError } from '../utils/errores';
import { estadoVencimiento } from '../utils/vencimientos';
import { exportarExcel, exportarPDF } from '../utils/exportarReportes';
import { VencimientoBadge } from '../components/VencimientoBadge';
import '../styles/ui.css';
import '../styles/camiones.css';

export const Camiones = () => {
    const [todosLosCamiones, setTodosLosCamiones] = useState<Camion[]>([]);

    const [search, setSearch] = useState('');
    const [pageSize, setPageSize] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                setLoading(true);
                setError('');

                const res = await getCamiones({
                    page: 1,
                    limit: 1000,
                    sortBy: 'id_camion',
                    order: 'ASC',
                });

                const ordenados = [...(res.data || [])].sort(
                    (a, b) => a.id_camion - b.id_camion
                );
                setTodosLosCamiones(ordenados);
            } catch (err) {
                setError(obtenerMensajeError(err, 'Error al cargar el listado de camiones'));
            } finally {
                setLoading(false);
            }
        };

        void cargarDatos();
    }, []);

    const term = search.trim().toLowerCase();
    const esNumero = /^\d+$/.test(term);

    const camionesFiltrados = todosLosCamiones.filter((item) => {
        if (!term) {
            return true;
        }
        if (esNumero) {
            return String(item.id_camion) === term;
        }
        const patente = (item.patente ?? '').toLowerCase();
        const marca = (item.marca ?? '').toLowerCase();
        const modelo = (item.modelo ?? '').toLowerCase();
        const estado = (item.estado ?? '').toLowerCase();

        return (
            patente.includes(term) ||
            marca.includes(term) ||
            modelo.includes(term) ||
            estado.includes(term)
        );
    });

    const total = camionesFiltrados.length;
    let totalPages = Math.ceil(total / pageSize);
    if (totalPages < 1) {
        totalPages = 1;
    }

    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const camiones = camionesFiltrados.slice(startIndex, endIndex);

    let fromRecord = 0;
    let toRecord = 0;
    if (total > 0) {
        fromRecord = startIndex + 1;
        toRecord = Math.min(endIndex, total);
    }

    const prepararDatosReporte = () => {
        const fechaHoy = new Date().toISOString().slice(0, 10);

        return {
            titulo: 'Reporte de Camiones',
            nombreArchivo: `camiones_${fechaHoy}`,
            columnas: [
                'ID',
                'Patente',
                'Marca / Modelo',
                'Capacidad (kgs)',
                'Tara (kgs)',
                'Kms',
                'Venc. VTV',
                'Venc. Seguro',
                'Estado',
            ],
            filas: camionesFiltrados.map((c) => [
                c.id_camion,
                c.patente,
                `${c.marca} ${c.modelo}`,
                c.capacidad,
                c.tara,
                `${c.kms_recorridos.toLocaleString('es-AR')} km`,
                c.vencimiento_vtv ? c.vencimiento_vtv.slice(0, 10).split('-').reverse().join('/') : '-',
                c.vencimiento_seguro
                    ? c.vencimiento_seguro.slice(0, 10).split('-').reverse().join('/')
                    : '-',
                c.estado,
            ]),
        };
    };

    const handleExportarExcel = () => {
        try {
            const datos = prepararDatosReporte();
            exportarExcel(datos);
        } catch (err) {
            setError(obtenerMensajeError(err, 'Error al exportar Excel de camiones'));
        }
    };

    const handleExportarPDF = () => {
        try {
            const datos = prepararDatosReporte();
            exportarPDF(datos);
        } catch (err) {
            setError(obtenerMensajeError(err, 'Error al exportar PDF de camiones'));
        }
    };

    const getEstadoBadgeClass = (estado: string) => {
        const normalizado = estado.toLowerCase();
        if (normalizado === 'disponible') {
            return 'badge badge-success';
        }
        if (normalizado === 'en viaje') {
            return 'badge badge-accent';
        }
        if (normalizado === 'en reparación') {
            return 'badge badge-warning';
        }
        return 'badge';
    };

    const tieneAlerta = (c: Camion) =>
        estadoVencimiento(c.vencimiento_vtv) !== 'vigente' ||
        estadoVencimiento(c.vencimiento_seguro) !== 'vigente';

    const conAlertas = camiones.filter(tieneAlerta).length;

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="page-title-group">
                    <span className="page-breadcrumb">FLOTA / CAMIONES</span>
                    <h2>Camiones</h2>
                    <p>Consultá el estado de la flota y los vencimientos de VTV y seguro.</p>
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
                    <Link to="/camiones/nuevo" className="btn-primary">
                        Nuevo camión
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
                <Truck size={18} />
                <span>
                    <strong>{total}</strong> camiones encontrados
                </span>
            </div>

            {conAlertas > 0 && (
                <div className="alert alert-error" role="status">
                    <span>
                        <AlertTriangle size={15} style={{ verticalAlign: 'text-bottom' }} />{' '}
                        {conAlertas} camión(es) de esta página con VTV o seguro vencido o por vencer.
                    </span>
                </div>
            )}

            <div className="card">
                <div className="card-toolbar">
                    <div className="control-group">
                        <label htmlFor="search-camiones">Buscar camiones</label>
                        <div className="search-box camiones-search-box">
                            <Search size={16} className="search-icon" />
                            <input
                                id="search-camiones"
                                type="text"
                                className="search-input"
                                placeholder="Buscar por patente, marca, modelo o ID..."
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
                        <label htmlFor="page-size-camiones">Registros por página</label>
                        <select
                            id="page-size-camiones"
                            className="select-field"
                            value={pageSize}
                            onChange={(e) => {
                                setPageSize(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                        >
                            <option value={5}>5 camiones</option>
                            <option value={10}>10 camiones</option>
                            <option value={25}>25 camiones</option>
                        </select>
                    </div>
                </div>

                <div className="table-scroll">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th className="camiones-id-col">ID</th>
                                <th>Patente</th>
                                <th>Marca / Modelo</th>
                                <th className="camiones-num-col">Kms</th>
                                <th>VTV</th>
                                <th>Seguro</th>
                                <th className="camiones-estado-col">Estado</th>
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

                            {!loading && camiones.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="table-empty">
                                        No se encontraron camiones.
                                    </td>
                                </tr>
                            )}

                            {!loading &&
                                camiones.map((c) => (
                                    <tr key={c.id_camion}>
                                        <td className="camiones-id-col">{c.id_camion}</td>
                                        <td>
                                            <Link to={`/camiones/${c.id_camion}`} className="record-link">
                                                {c.patente}
                                            </Link>
                                        </td>
                                        <td>
                                            {c.marca} {c.modelo}
                                        </td>
                                        <td className="camiones-num-col">
                                            {c.kms_recorridos.toLocaleString('es-AR')} km
                                        </td>
                                        <td className="camiones-num-col">
                                            <VencimientoBadge fecha={c.vencimiento_vtv} />
                                        </td>
                                        <td className="camiones-num-col">
                                            <VencimientoBadge fecha={c.vencimiento_seguro} />
                                        </td>
                                        <td className="camiones-estado-col">
                                            <span className={getEstadoBadgeClass(c.estado)}>{c.estado}</span>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>

                <div className="pagination-bar">
                    <span>
                        {fromRecord}–{toRecord} de {total} camiones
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