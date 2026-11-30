import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Search, X, AlertTriangle } from 'lucide-react';
import { getAcoplados } from '../services/acoplado.service';
import type { Acoplado } from '../types/models';
import { estadoVencimiento } from '../utils/vencimientos';
import { obtenerMensajeError } from '../utils/errores';
import { exportarExcel, exportarPDF } from '../utils/exportarReportes';
import { VencimientoBadge } from '../components/VencimientoBadge';
import '../styles/ui.css';
import '../styles/camiones.css';
import '../styles/acoplados.css';

export const Acoplados = () => {
    const [todosLosAcoplados, setTodosLosAcoplados] = useState<Acoplado[]>([]);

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

                const res = await getAcoplados({
                    page: 1,
                    limit: 1000,
                    sortBy: 'id_acoplado',
                    order: 'ASC',
                });

                const ordenados = [...(res.data || [])].sort(
                    (a, b) => a.id_acoplado - b.id_acoplado
                );
                setTodosLosAcoplados(ordenados);
            } catch (err) {
                setError(obtenerMensajeError(err, 'Error al cargar el listado de acoplados.'));
            } finally {
                setLoading(false);
            }
        };

        void cargarDatos();
    }, []);

    const term = search.trim().toLowerCase();
    const esNumero = /^\d+$/.test(term);

    const acopladosFiltrados = todosLosAcoplados.filter((item) => {
        if (!term) {
            return true;
        }
        if (esNumero) {
            return String(item.id_acoplado) === term;
        }
        const patente = (item.patente ?? '').toLowerCase();
        const tipo = (item.tipo ?? '').toLowerCase();
        const estado = (item.estado ?? '').toLowerCase();

        return (
            patente.includes(term) ||
            tipo.includes(term) ||
            estado.includes(term)
        );
    });

    const total = acopladosFiltrados.length;
    let totalPages = Math.ceil(total / pageSize);
    if (totalPages < 1) {
        totalPages = 1;
    }

    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const acoplados = acopladosFiltrados.slice(startIndex, endIndex);

    let fromRecord = 0;
    let toRecord = 0;
    if (total > 0) {
        fromRecord = startIndex + 1;
        toRecord = Math.min(endIndex, total);
    }

    const prepararDatosReporte = () => {
        const fechaHoy = new Date().toISOString().slice(0, 10);

        return {
            titulo: 'Reporte de Acoplados',
            nombreArchivo: `acoplados_${fechaHoy}`,
            columnas: [
                'ID',
                'Patente',
                'Tipo',
                'Capacidad (kgs)',
                'Tara (kgs)',
                'Venc. VTV',
                'Venc. Seguro',
                'Estado',
            ],
            filas: acopladosFiltrados.map((a) => [
                a.id_acoplado,
                a.patente,
                a.tipo,
                a.capacidad,
                a.tara,
                a.vencimiento_vtv ? a.vencimiento_vtv.slice(0, 10).split('-').reverse().join('/') : '-',
                a.vencimiento_seguro
                    ? a.vencimiento_seguro.slice(0, 10).split('-').reverse().join('/')
                    : '-',
                a.estado,
            ]),
        };
    };

    const handleExportarExcel = () => {
        try {
            const datos = prepararDatosReporte();
            exportarExcel(datos);
        } catch (err) {
            setError(obtenerMensajeError(err, 'Error al exportar Excel de acoplados'));
        }
    };

    const handleExportarPDF = () => {
        try {
            const datos = prepararDatosReporte();
            exportarPDF(datos);
        } catch (err) {
            setError(obtenerMensajeError(err, 'Error al exportar PDF de acoplados'));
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

    const tieneAlerta = (a: Acoplado) =>
        estadoVencimiento(a.vencimiento_vtv) !== 'vigente' ||
        estadoVencimiento(a.vencimiento_seguro) !== 'vigente';

    const conAlertas = acoplados.filter(tieneAlerta).length;

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="page-title-group">
                    <span className="page-breadcrumb">FLOTA / ACOPLADOS</span>
                    <h2>Acoplados</h2>
                    <p>Consultá el estado de los acoplados y los vencimientos de VTV y seguro.</p>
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
                    <Link to="/acoplados/nuevo" className="btn-primary">
                        Nuevo acoplado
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
                <Container size={18} />
                <span>
                    <strong>{total}</strong> acoplados encontrados
                </span>
            </div>

            {conAlertas > 0 && (
                <div className="alert alert-error" role="status">
                    <span>
                        <AlertTriangle size={15} style={{ verticalAlign: 'text-bottom' }} />{' '}
                        {conAlertas} acoplado(s) de esta página con VTV o seguro vencido o por vencer.
                    </span>
                </div>
            )}

            <div className="card">
                <div className="card-toolbar">
                    <div className="control-group">
                        <label htmlFor="search-acoplados">Buscar acoplados</label>
                        <div className="search-box acoplados-search-box">
                            <Search size={16} className="search-icon" />
                            <input
                                id="search-acoplados"
                                type="text"
                                className="search-input"
                                placeholder="Buscar por patente, tipo o ID..."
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
                        <label htmlFor="page-size-acoplados">Registros por página</label>
                        <select
                            id="page-size-acoplados"
                            className="select-field"
                            value={pageSize}
                            onChange={(e) => {
                                setPageSize(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                        >
                            <option value={5}>5 acoplados</option>
                            <option value={10}>10 acoplados</option>
                            <option value={25}>25 acoplados</option>
                        </select>
                    </div>
                </div>

                <div className="table-scroll">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th className="acoplados-id-col">ID</th>
                                <th>Patente</th>
                                <th>Tipo</th>
                                <th className="acoplados-num-col">Capacidad</th>
                                <th>VTV</th>
                                <th>Seguro</th>
                                <th className="acoplados-estado-col">Estado</th>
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

                            {!loading && acoplados.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="table-empty">
                                        No se encontraron acoplados.
                                    </td>
                                </tr>
                            )}

                            {!loading &&
                                acoplados.map((a) => (
                                    <tr key={a.id_acoplado}>
                                        <td className="acoplados-id-col">{a.id_acoplado}</td>
                                        <td>
                                            <Link to={`/acoplados/${a.id_acoplado}`} className="record-link">
                                                {a.patente}
                                            </Link>
                                        </td>
                                        <td>{a.tipo}</td>
                                        <td className="acoplados-num-col">
                                            {a.capacidad.toLocaleString('es-AR')} kg
                                        </td>
                                        <td className="acoplados-num-col">
                                            <VencimientoBadge fecha={a.vencimiento_vtv} />
                                        </td>
                                        <td className="acoplados-num-col">
                                            <VencimientoBadge fecha={a.vencimiento_seguro} />
                                        </td>
                                        <td className="acoplados-estado-col">
                                            <span className={getEstadoBadgeClass(a.estado)}>{a.estado}</span>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>

                <div className="pagination-bar">
                    <span>
                        {fromRecord}–{toRecord} de {total} acoplados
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