import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { gastosService } from '../services/gastos.service';

interface ViajeOption {
    id_viaje: number;
    remito: string | null;
    destino: string;
    id_camion?: number | null;
}

interface IncidenciaOption {
    id_incidencia: number;
    descripcion: string;
    id_viaje: number | null;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export const GastoDetalle = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const esEdicion = Boolean(id && id !== 'nuevo');

    const [modoEditar, setModoEditar] = useState(!esEdicion);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [viajes, setViajes] = useState<ViajeOption[]>([]);
    const [incidencias, setIncidencias] = useState<IncidenciaOption[]>([]);
    const [incidenciaSeleccionada, setIncidenciaSeleccionada] = useState('');

    const [form, setForm] = useState({
        categoria: '',
        descripcion: '',
        monto: '',
        fecha: new Date().toISOString().slice(0, 10),
        estado: 'Pendiente',
        id_camion: '',
        id_viaje: '',
        id_acoplado: '',
        id_reparacion: '',
    });

    // Cargar viajes e incidencias para los desplegables
    useEffect(() => {
    fetch(`${API_URL}/viajes?limit=100`)
        .then((res) => res.json())
        .then((json) => {
        if (Array.isArray(json.data)) setViajes(json.data);
        })
        .catch((err) => console.error('Error al cargar viajes:', err));

    fetch(`${API_URL}/incidencias?limit=100`)
        .then((res) => res.json())
        .then((json) => {
        if (Array.isArray(json.data)) setIncidencias(json.data);
        })
        .catch((err) => console.error('Error al cargar incidencias:', err));
    }, []);

    // Cargar datos del gasto si es edición real
    useEffect(() => {
    if (!esEdicion) return;

    gastosService
        .getById(Number(id))
        .then((data) => {
        setForm({
            categoria: data.categoria,
            descripcion: data.descripcion ?? '',
            monto: String(data.monto),
            fecha: data.fecha,
            estado: data.estado,
            id_camion: data.id_camion ? String(data.id_camion) : '',
            id_viaje: data.id_viaje ? String(data.id_viaje) : '',
            id_acoplado: data.id_acoplado ? String(data.id_acoplado) : '',
            id_reparacion: data.id_reparacion ? String(data.id_reparacion) : '',
        });
        })
        .catch(() => setError('No se pudo cargar el gasto'));
    }, [id, esEdicion]);

    // Al elegir un viaje, autocompleta id_viaje (y id_camion si el viaje lo trae)
    const handleSeleccionarViaje = (idViajeStr: string) => {
    const viaje = viajes.find((v) => String(v.id_viaje) === idViajeStr);
    if (!viaje) {
        setForm((prev) => ({ ...prev, id_viaje: '' }));
        return;
    }

    setForm((prev) => ({
        ...prev,
        id_viaje: String(viaje.id_viaje),
        id_camion: viaje.id_camion ? String(viaje.id_camion) : prev.id_camion,
    }));
    };

    // Al elegir una incidencia, vincula su viaje y autocompleta descripción/categoría
    const handleSeleccionarIncidencia = (idIncStr: string) => {
    setIncidenciaSeleccionada(idIncStr);
    const inc = incidencias.find((i) => String(i.id_incidencia) === idIncStr);
    if (!inc) return;

    const viajeDeIncidencia = viajes.find((v) => v.id_viaje === inc.id_viaje);

    setForm((prev) => ({
        ...prev,
        categoria: prev.categoria.trim() === '' ? 'Incidencia / Auxilio' : prev.categoria,
        descripcion:
        prev.descripcion.trim() === ''
            ? `Incidencia #${inc.id_incidencia}: ${inc.descripcion}`
            : prev.descripcion,
        id_viaje: inc.id_viaje ? String(inc.id_viaje) : prev.id_viaje,
        id_camion: viajeDeIncidencia?.id_camion
        ? String(viajeDeIncidencia.id_camion)
        : prev.id_camion,
    }));
    };

    const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
        categoria: form.categoria,
        descripcion: form.descripcion || null,
        monto: Number(form.monto),
        fecha: form.fecha,
        estado: form.estado,
        id_camion: form.id_camion ? Number(form.id_camion) : null,
        id_viaje: form.id_viaje ? Number(form.id_viaje) : null,
        id_acoplado: form.id_acoplado ? Number(form.id_acoplado) : null,
        id_reparacion: form.id_reparacion ? Number(form.id_reparacion) : null,
    };

    try {
        if (esEdicion && id) {
        await gastosService.update(Number(id), payload);
        setModoEditar(false);
        setSuccess('Gasto actualizado correctamente.');
        } else {
        await gastosService.create(payload);
        navigate('/gastos');
        }
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Ocurrió un error');
    }
    };

    const handleEliminar = async () => {
    if (!esEdicion || !window.confirm('¿Seguro que querés eliminar este gasto?')) return;
    try {
        await gastosService.remove(Number(id));
        navigate('/gastos');
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al eliminar');
    }
    };

    return (
    <div className="page-container">
        <Link to="/gastos" className="back-link">
        ← Volver a gastos
        </Link>

        <div className="page-header">
        <div className="page-title-group">
            <span className="page-breadcrumb">FINANZAS / GASTOS</span>
            <h2>{esEdicion ? 'Detalle del gasto' : 'Nuevo gasto'}</h2>
            <p>
            {esEdicion
                ? 'Visualizá o editá los datos del egreso operativo.'
                : 'Completá los datos para registrar un nuevo gasto.'}
            </p>  
        </div>

        {esEdicion && (
            <div className="page-header-actions">
            {!modoEditar && (
                <button type="button" className="btn-outline" onClick={() => setModoEditar(true)}>
                Editar
                </button>
            )}
            <button type="button" className="btn-danger-outline" onClick={handleEliminar}>
                Eliminar
            </button>
            </div>
        )}
        </div>

        {error && (
        <div className="alert alert-error">
            <span>{error}</span>
            <button type="button" className="alert-close" onClick={() => setError('')}>
            ✕
            </button>
        </div>
        )}

        {success && (
        <div className="alert alert-success">
            <span>{success}</span>
            <button type="button" className="alert-close" onClick={() => setSuccess('')}>
            ✕
            </button>
        </div>
        )}

        <form className="card" onSubmit={handleSubmit}>
        <div className="card-detail-header">
            <h3>{esEdicion ? `Gasto #${id}` : 'Datos del gasto'}</h3>
        </div>

        <div className="form-grid">
            {esEdicion && (
            <div className="form-field">
                <label>ID</label>
                <input type="text" className="input-field" value={id} readOnly />
            </div>
            )}

            {!esEdicion && (
            <div className="form-field">
                <label>Incidencia asociada (opcional)</label>
                <select
                className="select-field"
                value={incidenciaSeleccionada}
                onChange={(e) => handleSeleccionarIncidencia(e.target.value)}
                >
                <option value="">Ninguna (gasto general)</option>
                {incidencias.map((inc) => (
                    <option key={inc.id_incidencia} value={inc.id_incidencia}>
                    #{inc.id_incidencia} · {inc.descripcion.slice(0, 45)}
                    {inc.descripcion.length > 45 ? '...' : ''}
                    </option>
                ))}
                </select>
            </div>
            )}

            <div className="form-field">
            <label>Viaje asociado (opcional)</label>
            <select
                className="select-field"
                disabled={!modoEditar}
                value={form.id_viaje}
                onChange={(e) => handleSeleccionarViaje(e.target.value)}
            >
                <option value="">Sin viaje asociado</option>
                {viajes.map((v) => (
                <option key={v.id_viaje} value={v.id_viaje}>
                    #{v.id_viaje} · {v.remito ? `Remito ${v.remito}` : 'Sin remito'} ({v.destino})
                </option>
                ))}
            </select>
            </div>

            <div className="form-field">
            <label>Categoría *</label>
            <input
                type="text"
                className="input-field"
                placeholder="Ej: Combustible, Peajes, Auxilio..."
                required
                readOnly={!modoEditar}
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
            />
            </div>

            <div className="form-field">
            <label>Descripción</label>
            <input
                type="text"
                className="input-field"
                readOnly={!modoEditar}
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            />
            </div>

            <div className="form-field">
            <label>Monto *</label>
            <input
                type="number"
                step="0.01"
                className="input-field"
                required
                readOnly={!modoEditar}
                value={form.monto}
                onChange={(e) => setForm({ ...form, monto: e.target.value })}
            />
            </div>

            <div className="form-field">
            <label>Fecha *</label>
            <input
                type="date"
                className="input-field"
                required
                readOnly={!modoEditar}
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
            />
            </div>

            <div className="form-field">
            <label>Estado *</label>
            <select
                className="select-field"
                required
                disabled={!modoEditar}
                value={form.estado}
                onChange={(e) => setForm({ ...form, estado: e.target.value })}
            >
                <option value="Pendiente">Pendiente</option>
                <option value="Pagado">Pagado</option>
                <option value="Vencido">Vencido</option>
            </select>
            </div>

            <div className="form-field">
            <label>ID Camión (opcional)</label>
            <input
                type="number"
                className="input-field"
                readOnly={!modoEditar}
                value={form.id_camion}
                onChange={(e) => setForm({ ...form, id_camion: e.target.value })}
            />
            </div>

            <div className="form-field">
            <label>ID Acoplado (opcional)</label>
            <input
                type="number"
                className="input-field"
                readOnly={!modoEditar}
                value={form.id_acoplado}
                onChange={(e) => setForm({ ...form, id_acoplado: e.target.value })}
            />
            </div>

            <div className="form-field">
            <label>ID Reparación (opcional)</label>
            <input
                type="number"
                className="input-field"
                readOnly={!modoEditar}
                value={form.id_reparacion}
                onChange={(e) => setForm({ ...form, id_reparacion: e.target.value })}
            />
            </div>
        </div>

        {modoEditar && (
            <div className="card-detail-footer">
            {esEdicion && (
                <button type="button" className="btn-outline" onClick={() => setModoEditar(false)}>
                Cancelar
                </button>
            )}
            <button type="submit" className="btn-primary">
                {esEdicion ? 'Guardar cambios' : 'Crear gasto'}
            </button>
            </div>
        )}
        </form>
    </div>
    );
};