import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
import {
    getReparacionById,
    createReparacion,
    updateReparacion,
    deleteReparacion,
    ESTADOS_REPARACION,
    type ReparacionPayload,
} from '../services/reparacion.service';
import { getCamiones } from '../services/camion.service';
import { getAcoplados } from '../services/acoplado.service';
import type { Reparacion, Camion, Acoplado } from '../types/models';
import { obtenerMensajeError } from '../utils/errores';
import '../styles/ui.css';
import '../styles/reparaciones.css';

export const ReparacionDetalle = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isNew = id === undefined;

    const [registro, setRegistro] = useState<Reparacion | null>(null);
    const [isEditing, setIsEditing] = useState(isNew);

    const [camiones, setCamiones] = useState<Camion[]>([]);
    const [acoplados, setAcoplados] = useState<Acoplado[]>([]);

    const [ingresoInput, setIngresoInput] = useState('');
    const [reparadoInput, setReparadoInput] = useState('');
    const [costoInput, setCostoInput] = useState('');
    const [descripcionInput, setDescripcionInput] = useState('');
    const [estadoInput, setEstadoInput] = useState('Pendiente');
    const [camionInput, setCamionInput] = useState('');
    const [acopladoInput, setAcopladoInput] = useState('');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const activeEditing = isNew || isEditing;

    const poblarFormulario = (r: Reparacion) => {
        setIngresoInput(r.fecha_ingreso.slice(0, 10));
        setReparadoInput(r.fecha_reparado ? r.fecha_reparado.slice(0, 10) : '');
        setCostoInput(r.costo !== null && r.costo !== undefined ? String(r.costo) : '');
        setDescripcionInput(r.descripcion ?? '');
        setEstadoInput(r.estado);
        setCamionInput(r.id_camion !== null ? String(r.id_camion) : '');
        setAcopladoInput(r.id_acoplado !== null ? String(r.id_acoplado) : '');
    };

    useEffect(() => {
        const cargarTodo = async () => {
            try {
                setLoading(true);
                setError('');

                const [resCamiones, resAcoplados] = await Promise.all([
                    getCamiones({ limit: 100, sortBy: 'patente', order: 'ASC' }),
                    getAcoplados({ limit: 100, sortBy: 'patente', order: 'ASC' }),
                ]);

                setCamiones(resCamiones.data || []);
                setAcoplados(resAcoplados.data || []);

                if (!isNew) {
                    const res = await getReparacionById(Number(id));
                    setRegistro(res.data);
                    poblarFormulario(res.data);
                    setIsEditing(false);
                }
            } catch (err) {
                setError(obtenerMensajeError(err, 'No se pudo cargar la información de la reparación.'));
            } finally {
                setLoading(false);
            }
        };

        void cargarTodo();
    }, [id, isNew]);

    const handleCancelEdit = () => {
        if (isNew) {
            navigate('/reparaciones');
            return;
        }

        if (registro) {
            poblarFormulario(registro);
        }
        setError('');
        setIsEditing(false);
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!ingresoInput) {
            setError('La fecha de ingreso es obligatoria.');
            return;
        }
        if (reparadoInput && reparadoInput < ingresoInput) {
            setError('La fecha de reparado no puede ser anterior a la de ingreso.');
            return;
        }
        if (!camionInput && !acopladoInput) {
            setError('Debés seleccionar un camión o un acoplado.');
            return;
        }

        let costoNum: number | null = null;
        if (costoInput !== '') {
            costoNum = Number(costoInput);
            if (Number.isNaN(costoNum) || costoNum < 0) {
                setError('El costo debe ser un número mayor o igual a 0.');
                return;
            }
        }

        if (descripcionInput.length > 255) {
            setError('La descripción no puede superar los 255 caracteres.');
            return;
        }

        const payload: ReparacionPayload = {
            fecha_ingreso: ingresoInput,
            fecha_reparado: reparadoInput || null,
            costo: costoNum,
            descripcion: descripcionInput.trim() || null,
            estado: estadoInput,
            id_camion: camionInput ? Number(camionInput) : null,
            id_acoplado: acopladoInput ? Number(acopladoInput) : null,
        };

        try {
            setSaving(true);
            if (isNew) {
                await createReparacion(payload);
                navigate('/reparaciones');
                return;
            }

            await updateReparacion(Number(id), payload);
            // Se recarga para traer camion/acoplado incluidos
            const res = await getReparacionById(Number(id));
            setRegistro(res.data);
            poblarFormulario(res.data);
            setIsEditing(false);
            setSuccess('Reparación actualizada correctamente.');
        } catch (err) {
            setError(obtenerMensajeError(err, 'Error al guardar los datos de la reparación.'));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!registro) {
            return;
        }

        const confirmado = window.confirm(
            `¿Seguro que querés eliminar la reparación #${registro.id_reparacion}?`
        );
        if (!confirmado) {
            return;
        }

        try {
            setSaving(true);
            await deleteReparacion(registro.id_reparacion);
            navigate('/reparaciones');
        } catch (err) {
            setError(
                obtenerMensajeError(
                    err,
                    'No se pudo eliminar la reparación (verificá que no tenga gastos asociados).'
                )
            );
            setSaving(false);
        }
    };

    let breadcrumbText = 'FLOTA / REPARACIONES';
    let pageTitle = 'Detalle de la reparación';
    let pageSubtitle = 'Datos del ingreso a taller, costo y unidad asignada.';
    let cardHeading = '';

    if (isNew) {
        breadcrumbText = 'REPARACIONES / NUEVA';
        pageTitle = 'Nueva reparación';
        pageSubtitle = 'Completá los datos para registrar un ingreso a taller.';
        cardHeading = 'Datos de la reparación';
    } else if (registro) {
        cardHeading = `Reparación #${registro.id_reparacion}`;
    }

    let saveButtonLabel = 'Guardar cambios';
    if (isNew) {
        saveButtonLabel = 'Crear reparación';
    }
    if (saving) {
        saveButtonLabel = 'Guardando...';
    }

    return (
        <div className="page-container">
            <Link to="/reparaciones" className="back-link">
                <ArrowLeft size={15} />
                Volver a reparaciones
            </Link>

            <div className="page-header">
                <div className="page-title-group">
                    <span className="page-breadcrumb">{breadcrumbText}</span>
                    <h2>{pageTitle}</h2>
                    <p>{pageSubtitle}</p>
                </div>

                {!isNew && !activeEditing && registro && (
                    <div className="page-header-actions">
                        <button
                            type="button"
                            className="btn-outline"
                            onClick={() => {
                                setSuccess('');
                                setIsEditing(true);
                            }}
                        >
                            Editar
                        </button>
                        <button
                            type="button"
                            className="btn-danger-outline"
                            onClick={handleDelete}
                            disabled={saving}
                        >
                            Eliminar
                        </button>
                    </div>
                )}
            </div>

            {error && (
                <div className="alert alert-error" role="alert">
                    <span>{error}</span>
                    <button type="button" className="alert-close" onClick={() => setError('')}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {success && (
                <div className="alert alert-success" role="status">
                    <span>{success}</span>
                    <button type="button" className="alert-close" onClick={() => setSuccess('')}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {loading && <p>Cargando información del registro...</p>}

            {!loading && (isNew || registro) && (
                <form className="card" onSubmit={handleSubmit} noValidate>
                    <div className="card-detail-header">
                        <h3>{cardHeading}</h3>
                    </div>

                    <div className="form-grid">
                        {!isNew && registro && (
                            <div className="form-field">
                                <label htmlFor="detail-id">ID Reparación</label>
                                <input
                                    id="detail-id"
                                    type="text"
                                    className="input-field"
                                    value={registro.id_reparacion}
                                    readOnly
                                />
                            </div>
                        )}

                        <div className="form-field">
                            <label htmlFor="detail-camion">Camión</label>
                            <select
                                id="detail-camion"
                                className="select-field"
                                value={camionInput}
                                onChange={(e) => setCamionInput(e.target.value)}
                                disabled={!activeEditing}
                            >
                                <option value="">Sin camión</option>
                                {camiones.map((c) => (
                                    <option key={c.id_camion} value={c.id_camion}>
                                        {c.patente} - {c.marca} {c.modelo}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field">
                            <label htmlFor="detail-acoplado">Acoplado</label>
                            <select
                                id="detail-acoplado"
                                className="select-field"
                                value={acopladoInput}
                                onChange={(e) => setAcopladoInput(e.target.value)}
                                disabled={!activeEditing}
                            >
                                <option value="">Sin acoplado</option>
                                {acoplados.map((a) => (
                                    <option key={a.id_acoplado} value={a.id_acoplado}>
                                        {a.patente} ({a.tipo})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field">
                            <label htmlFor="detail-estado">Estado</label>
                            <select
                                id="detail-estado"
                                className="select-field"
                                value={estadoInput}
                                onChange={(e) => setEstadoInput(e.target.value)}
                                disabled={!activeEditing}
                            >
                                {ESTADOS_REPARACION.map((est) => (
                                    <option key={est} value={est}>
                                        {est}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field">
                            <label htmlFor="detail-ingreso">Fecha de ingreso</label>
                            <input
                                id="detail-ingreso"
                                type="date"
                                className="input-field"
                                value={ingresoInput}
                                onChange={(e) => setIngresoInput(e.target.value)}
                                readOnly={!activeEditing}
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="detail-reparado">Fecha de reparado (opcional)</label>
                            <input
                                id="detail-reparado"
                                type="date"
                                className="input-field"
                                value={reparadoInput}
                                onChange={(e) => setReparadoInput(e.target.value)}
                                readOnly={!activeEditing}
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="detail-costo">Costo (opcional)</label>
                            <input
                                id="detail-costo"
                                type="number"
                                min="0"
                                step="0.01"
                                className="input-field"
                                placeholder="Ej: 120000"
                                value={costoInput}
                                onChange={(e) => setCostoInput(e.target.value)}
                                readOnly={!activeEditing}
                            />
                        </div>

                        <div className="form-field reparaciones-full">
                            <label htmlFor="detail-descripcion">Descripción (opcional)</label>
                            <textarea
                                id="detail-descripcion"
                                className="input-field"
                                rows={3}
                                maxLength={255}
                                placeholder="Ej: Cambio de embrague"
                                value={descripcionInput}
                                onChange={(e) => setDescripcionInput(e.target.value)}
                                readOnly={!activeEditing}
                            />
                        </div>
                    </div>

                    {activeEditing && (
                        <div className="card-detail-footer">
                            <button
                                type="button"
                                className="btn-outline"
                                onClick={handleCancelEdit}
                                disabled={saving}
                            >
                                Cancelar
                            </button>
                            <button type="submit" className="btn-primary" disabled={saving}>
                                {saveButtonLabel}
                            </button>
                        </div>
                    )}
                </form>
            )}
        </div>
    );
};