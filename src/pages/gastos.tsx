import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { gastosService } from '../services/gastos.service';
import { exportarExcel, exportarPDF } from '../utils/exportarReportes';
import type { Gasto } from '../types/models';
import { TrendingDown } from 'lucide-react';

export const Gastos = () => {
    const navigate = useNavigate();

    const [todosLosGastos, setTodosLosGastos] = useState<Gasto[]>([]);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [search, setSearch] = useState('');
    const [estado, setEstado] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchGastos = async () => {
            setLoading(true);
            try {
                const res = await gastosService.getAll({ page: 1, limit: 1000 });
                const ordenados = [...(res.data || [])].sort(
                    (a, b) => a.id_gasto - b.id_gasto
                );
                setTodosLosGastos(ordenados);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchGastos();
    }, []);

    const term = search.trim().toLowerCase();
    const esNumero = /^\d+$/.test(term);

    const gastosFiltrados = todosLosGastos.filter((item) => {
        if (estado && item.estado.toLowerCase() !== estado.toLowerCase()) {
            return false;
        }
        if (!term) {
            return true;
        }
        if (esNumero) {
            return String(item.id_gasto) === term;
        }
        const categoria = (item.categoria ?? '').toLowerCase();
        const descripcion = (item.descripcion ?? '').toLowerCase();
        return categoria.includes(term) || descripcion.includes(term);
    });

    const total = gastosFiltrados.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const gastos = gastosFiltrados.slice((safePage - 1) * limit, safePage * limit);

    const prepararDatosReporte = async () => {
    const res = await gastosService.getAll({ page: 1, limit: 1000, search, estado });
    const fechaHoy = new Date().toISOString().slice(0, 10);

    return {
        titulo: 'Reporte de Gastos',
        nombreArchivo: `gastos_${fechaHoy}`,
        columnas: ['ID', 'Categoría', 'Descripción', 'Monto', 'Fecha', 'Camión', 'Viaje', 'Estado'],
        filas: res.data.map((g) => [
        g.id_gasto,
        g.categoria,
        g.descripcion || '-',
        `$${Number(g.monto).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
        g.fecha.split('-').reverse().join('/'),
        g.id_camion ?? '-',
        g.id_viaje ?? '-',
        g.estado,
        ]),
    };
    };

    const handleExportarExcel = async () => {
    try {
        const datos = await prepararDatosReporte();
        exportarExcel(datos);
    } catch (error) {
        console.error('Error al exportar Excel:', error);
    }
    };

    const handleExportarPDF = async () => {
    try {
        const datos = await prepararDatosReporte();
        exportarPDF(datos);
    } catch (error) {
        console.error('Error al exportar PDF:', error);
    }
    };

    const getBadgeClass = (estadoGasto: string) => {
    const normalizado = estadoGasto.toLowerCase();
    if (normalizado === 'pagado') return 'badge badge-success';
    if (normalizado === 'pendiente') return 'badge badge-warning';
    return 'badge badge-accent';
    };

    return (
    <div className="page-container">
        <div className="page-header">
        <div className="page-title-group">
            <span className="page-breadcrumb">FINANZAS / GASTOS</span>
            <h2>Gastos</h2>
            <p>Consultá y gestioná los gastos operativos, mantenimiento y viajes.</p>
        </div>
        <div className="page-header-actions">
            <button type="button" className="btn-outline" onClick={handleExportarExcel}>
            Exportar Excel
            </button>
            <button type="button" className="btn-outline" onClick={handleExportarPDF}>
            Exportar PDF
            </button>
            <button
            type="button"
            className="btn-primary"
            onClick={() => navigate('/gastos/nuevo')}
            >
            Nuevo gasto
            </button>
        </div>
        </div>

        <div className="count-banner">
            <TrendingDown size={18} />
            <span>
            <strong>{total}</strong> gastos encontrados
            </span>
        </div>

        <div className="card">
        <div className="card-toolbar">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
            <div className="control-group">
                <label htmlFor="search-gastos">Buscar gastos</label>
                <div className="search-box">
                <span className="search-icon"></span>
                <input
                    id="search-gastos"
                    type="text"
                    className="search-input"
                    placeholder="Buscar por categoría o descripción..."
                    value={search}
                    onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                    }}
                />
                {search && (
                    <button
                    type="button"
                    className="search-clear"
                    onClick={() => {
                        setSearch('');
                        setPage(1);
                    }}
                    >
                    ✕
                    </button>
                )}
                </div>
            </div>

            <div className="control-group">
                <label htmlFor="estado-gastos">Estado</label>
                <select
                id="estado-gastos"
                className="select-field"
                value={estado}
                onChange={(e) => {
                    setEstado(e.target.value);
                    setPage(1);
                }}
                >
                <option value="">Todos</option>
                <option value="Pagado">Pagado</option>
                <option value="Pendiente">Pendiente</option>
                <option value="Vencido">Vencido</option>
                </select>
            </div>
            </div>

            <div className="control-group">
            <label htmlFor="limit-gastos">Registros por página</label>
            <select
                id="limit-gastos"
                className="select-field"
                value={limit}
                onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
                }}
            >
                <option value={5}>5 gastos</option>
                <option value={10}>10 gastos</option>
                <option value={20}>20 gastos</option>
            </select>
            </div>
        </div>

        <div className="table-scroll">
            <table className="data-table">
            <thead>
                <tr>
                <th>ID</th>
                <th>Categoría</th>
                <th>Descripción</th>
                <th>Monto</th>
                <th>Fecha</th>
                <th>Asociado a</th>
                <th>Estado</th>
                </tr>
            </thead>
            <tbody>
                {loading ? (
                <tr>
                    <td colSpan={7} className="table-empty">
                    Cargando gastos...
                    </td>
                </tr>
                ) : gastos.length === 0 ? (
                <tr>
                    <td colSpan={7} className="table-empty">
                    No se encontraron registros.
                    </td>
                </tr>
                ) : (
                gastos.map((item) => (
                    <tr
                    key={item.id_gasto}
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/gastos/${item.id_gasto}`)}
                    >
                    <td>{item.id_gasto}</td>
                    <td>
                        <Link
                        to={`/gastos/${item.id_gasto}`}
                        className="record-link"
                        onClick={(e) => e.stopPropagation()}
                        >
                        {item.categoria}
                        </Link>
                    </td>
                    <td>{item.descripcion || '-'}</td>
                    <td>
                        ${Number(item.monto).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td>{item.fecha.split('-').reverse().join('/')}</td>
                    <td>
                        Camión: {item.id_camion ?? '-'} · Viaje: {item.id_viaje ?? '-'}
                    </td>
                    <td>
                        <span className={getBadgeClass(item.estado)}>{item.estado}</span>
                    </td>
                    </tr>
                ))
                )}
            </tbody>
            </table>
        </div>

        <div className="pagination-bar">
            <span>
            {total === 0 ? 0 : (page - 1) * limit + 1}–{Math.min(page * limit, total)} de {total} gastos
            </span>
            <div className="pagination-controls">
            <button
                type="button"
                className="page-btn"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
            >
                Anterior
            </button>
            <span className="page-number">{page}</span>
            <button
                type="button"
                className="page-btn"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
            >
                Siguiente
            </button>
            </div>
        </div>
        </div>
    </div>
    );
};