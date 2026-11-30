import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ingresosService } from '../services/ingresos.service';
import { exportarExcel, exportarPDF } from '../utils/exportarReportes';
import type { Ingreso } from '../types/models';
import { TrendingUp } from 'lucide-react';

export const Ingresos = () => {
    const navigate = useNavigate();

    const [todosLosIngresos, setTodosLosIngresos] = useState<Ingreso[]>([]);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [search, setSearch] = useState('');
    const [estado, setEstado] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchIngresos = async () => {
            setLoading(true);
            try {
                const res = await ingresosService.getAll({ page: 1, limit: 1000 });
                const ordenados = [...(res.data || [])].sort(
                    (a, b) => a.id_ingreso - b.id_ingreso
                );
                setTodosLosIngresos(ordenados);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchIngresos();
    }, []);

    const term = search.trim().toLowerCase();
    const esNumero = /^\d+$/.test(term);

    const ingresosFiltrados = todosLosIngresos.filter((item) => {
        if (estado && item.estado.toLowerCase() !== estado.toLowerCase()) {
            return false;
        }
        if (!term) {
            return true;
        }
        if (esNumero) {
            return String(item.id_ingreso) === term;
        }
        const concepto = (item.concepto ?? '').toLowerCase();
        const metodo = (item.metodo_pago ?? '').toLowerCase();
        return concepto.includes(term) || metodo.includes(term);
    });

    const total = ingresosFiltrados.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const ingresos = ingresosFiltrados.slice((safePage - 1) * limit, safePage * limit);

    const prepararDatosReporte = () => {
        const fechaHoy = new Date().toISOString().slice(0, 10);

        return {
            titulo: 'Reporte de Ingresos',
            nombreArchivo: `ingresos_${fechaHoy}`,
            columnas: ['ID', 'Concepto', 'Monto', 'Fecha', 'Método de pago', 'Viaje', 'Cliente', 'Estado'],
            filas: ingresosFiltrados.map((i) => [
                i.id_ingreso,
                i.concepto,
                `$${Number(i.monto).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
                i.fecha.split('-').reverse().join('/'),
                i.metodo_pago || '-',
                i.id_viaje ?? '-',
                i.id_cliente ?? '-',
                i.estado,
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

    const getBadgeClass = (estadoIngreso: string) => {
    const normalizado = estadoIngreso.toLowerCase();
    if (normalizado === 'cobrado') return 'badge badge-success';
    if (normalizado === 'pendiente') return 'badge badge-warning';
    return 'badge badge-accent';
    };

    return (
    <div className="page-container">
        <div className="page-header">
        <div className="page-title-group">
            <span className="page-breadcrumb">FINANZAS / INGRESOS</span>
            <h2>Ingresos</h2>
            <p>Consultá y gestioná los ingresos por fletes y servicios.</p>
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
            onClick={() => navigate('/ingresos/nuevo')}
            >
            Nuevo ingreso
            </button>
        </div>
        </div>

        <div className="count-banner">
            <TrendingUp size={18} />
            <span>
            <strong>{total}</strong> ingresos encontrados
            </span>
        </div>

        <div className="card">
        <div className="card-toolbar">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
            <div className="control-group">
                <label htmlFor="search-ingresos">Buscar ingresos</label>
                <div className="search-box">
                <span className="search-icon"></span>
                <input
                    id="search-ingresos"
                    type="text"
                    className="search-input"
                    placeholder="Buscar por concepto..."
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
                <label htmlFor="estado-ingresos">Estado</label>
                <select
                id="estado-ingresos"
                className="select-field"
                value={estado}
                onChange={(e) => {
                    setEstado(e.target.value);
                    setPage(1);
                }}
                >
                <option value="">Todos</option>
                <option value="Cobrado">Cobrado</option>
                <option value="Pendiente">Pendiente</option>
                <option value="Vencido">Vencido</option>
                </select>
            </div>
            </div>

            <div className="control-group">
            <label htmlFor="limit-ingresos">Registros por página</label>
            <select
                id="limit-ingresos"
                className="select-field"
                value={limit}
                onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
                }}
            >
                <option value={5}>5 ingresos</option>
                <option value={10}>10 ingresos</option>
                <option value={20}>20 ingresos</option>
            </select>
            </div>
        </div>

        <div className="table-scroll">
            <table className="data-table">
            <thead>
                <tr>
                <th>ID</th>
                <th>Concepto</th>
                <th>Monto</th>
                <th>Fecha</th>
                <th>Método de pago</th>
                <th>Viaje / Cliente</th>
                <th>Estado</th>
                </tr>
            </thead>
            <tbody>
                {loading ? (
                <tr>
                    <td colSpan={7} className="table-empty">
                    Cargando ingresos...
                    </td>
                </tr>
                ) : ingresos.length === 0 ? (
                <tr>
                    <td colSpan={7} className="table-empty">
                    No se encontraron registros.
                    </td>
                </tr>
                ) : (
                ingresos.map((item) => (
                    <tr
                    key={item.id_ingreso}
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/ingresos/${item.id_ingreso}`)}
                    >
                    <td>{item.id_ingreso}</td>
                    <td>
                        <Link
                        to={`/ingresos/${item.id_ingreso}`}
                        className="record-link"
                        onClick={(e) => e.stopPropagation()}
                        >
                        {item.concepto}
                        </Link>
                    </td>
                    <td>
                        ${Number(item.monto).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td>{item.fecha.split('-').reverse().join('/')}</td>
                    <td>{item.metodo_pago || '-'}</td>
                    <td>
                        Viaje: {item.id_viaje ?? '-'} · Cliente: {item.id_cliente ?? '-'}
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
            {total === 0 ? 0 : (page - 1) * limit + 1}–{Math.min(page * limit, total)} de {total} ingresos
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