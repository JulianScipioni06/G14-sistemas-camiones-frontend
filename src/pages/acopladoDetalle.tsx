import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
import {
    getAcopladoById,
    createAcoplado,
    updateAcoplado,
    deleteAcoplado,
    type AcopladoPayload,
} from '../services/acoplado.service';
import type { Acoplado } from '../types/models';
import { obtenerMensajeError } from '../utils/errores';
import '../styles/ui.css';
import '../styles/acoplados.css';

const ESTADOS_BASE = ['Disponible', 'En viaje', 'En reparación'];
const TIPOS_SUGERIDOS = ['Batea', 'Semirremolque', 'Carreta', 'Tolva'];

export const AcopladoDetalle = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isNew = id === undefined;

    const [registro, setRegistro] = useState<Acoplado | null>(null);
    const [isEditing, setIsEditing] = useState(isNew);

    const [patenteInput, setPatenteInput] = useState('');
    const [tipoInput, setTipoInput] = useState('');
    const [capacidadInput, setCapacidadInput] = useState('');
    const [taraInput, setTaraInput] = useState('');
    const [estadoInput, setEstadoInput] = useState('Disponible');
    const [vtvInput, setVtvInput] = useState('');
    const [seguroInput, setSeguroInput] = useState('');

    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const activeEditing = isNew || isEditing;

    const poblarFormulario = (a: Acoplado) => {
        setPatenteInput(a.patente);
        setTipoInput(a.tipo);
        setCapacidadInput(String(a.capacidad));
        setTaraInput(String(a.tara));
        setEstadoInput(a.estado);
        setVtvInput(a.vencimiento_vtv.slice(0, 10));
        setSeguroInput(a.vencimiento_seguro.slice(0, 10));
    };

    useEffect(() => {
        if (isNew) {
            return;
        }

        const cargar = async () => {
            try {
                setLoading(true);
                setError('');
                const res = await getAcopladoById(Number(id));
                setRegistro(res.data);
                poblarFormulario(res.data);
                setIsEditing(false);
            } catch (err) {
                setError(obtenerMensajeError(err, 'No se pudo cargar la información del acoplado.'));
            } finally {
                setLoading(false);
            }
        };

        void cargar();
    }, [id, isNew]);

    const handleCancelEdit = () => {
        if (isNew) {
            navigate('/acoplados');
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

        if (!patenteInput.trim()) {
            setError('La patente es obligatoria.');
            return;
        }
        if (!tipoInput.trim()) {
            setError('El tipo es obligatorio.');
            return;
        }
        if (!vtvInput || !seguroInput) {
            setError('Los vencimientos de VTV y seguro son obligatorios.');
            return;
        }

        const capacidadNum = Number(capacidadInput);
        const taraNum = Number(taraInput);

        if (capacidadInput === '' || !Number.isInteger(capacidadNum) || capacidadNum < 0) {
            setError('La capacidad debe ser un entero mayor o igual a 0.');
            return;
        }
        if (taraInput === '' || !Number.isInteger(taraNum) || taraNum < 0) {
            setError('La tara debe ser un entero mayor o igual a 0.');
            return;
        }

        const payload: AcopladoPayload = {
            patente: patenteInput.trim().toUpperCase(),
            tipo: tipoInput.trim(),
            capacidad: capacidadNum,
            tara: taraNum,
            estado: estadoInput,
            vencimiento_vtv: vtvInput,
            vencimiento_seguro: seguroInput,
        };

        try {
            setSaving(true);
            if (isNew) {
                await createAcoplado(payload);
                navigate('/acoplados');
                return;
            }

            const res = await updateAcoplado(Number(id), payload);
            setRegistro(res.data);
            poblarFormulario(res.data);
            setIsEditing(false);
            setSuccess(res.msg || 'Acoplado actualizado correctamente.');
        } catch (err) {
            setError(obtenerMensajeError(err, 'Error al guardar los datos del acoplado.'));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!registro) {
            return;
        }

        const confirmado = window.confirm(
            `¿Seguro que querés eliminar el acoplado "${registro.patente}"?`
        );
        if (!confirmado) {
            return;
        }

        try {
            setSaving(true);
            await deleteAcoplado(registro.id_acoplado);
            navigate('/acoplados');
        } catch (err) {
            setError(
                obtenerMensajeError(
                    err,
                    'No se pudo eliminar el acoplado (verificá que no tenga viajes o reparaciones asociadas).'
                )
            );
            setSaving(false);
        }
    };

    const opcionesEstado = [...ESTADOS_BASE];
    if (estadoInput && !opcionesEstado.includes(estadoInput)) {
        opcionesEstado.push(estadoInput);
    }

    let breadcrumbText = 'FLOTA / ACOPLADOS';
    let pageTitle = 'Detalle del acoplado';
    let pageSubtitle = 'Datos del acoplado, documentación y estado.';
    let cardHeading = '';

    if (isNew) {
        breadcrumbText = 'ACOPLADOS / NUEVO';
        pageTitle = 'Nuevo acoplado';
        pageSubtitle = 'Completá los datos para registrar un acoplado.';
        cardHeading = 'Datos del acoplado';
    } else if (registro) {
        cardHeading = `Patente ${registro.patente}`;
    }

    let saveButtonLabel = 'Guardar cambios';
    if (isNew) {
        saveButtonLabel = 'Crear acoplado';
    }
    if (saving) {
        saveButtonLabel = 'Guardando...';
    }

    return (
        <div className="page-container">
            <Link to="/acoplados" className="back-link">
                <ArrowLeft size={15} />
                Volver a acoplados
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
                                <label htmlFor="detail-id">ID Acoplado</label>
                                <input
                                    id="detail-id"
                                    type="text"
                                    className="input-field"
                                    value={registro.id_acoplado}
                                    readOnly
                                />
                            </div>
                        )}

                        <div className="form-field">
                            <label htmlFor="detail-patente">Patente</label>
                            <input
                                id="detail-patente"
                                type="text"
                                className="input-field"
                                placeholder="Ej: AE123FG"
                                maxLength={10}
                                value={patenteInput}
                                onChange={(e) => setPatenteInput(e.target.value)}
                                readOnly={!activeEditing}
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="detail-tipo">Tipo</label>
                            <input
                                id="detail-tipo"
                                type="text"
                                list="tipos-acoplado"
                                className="input-field"
                                placeholder="Ej: Batea"
                                maxLength={30}
                                value={tipoInput}
                                onChange={(e) => setTipoInput(e.target.value)}
                                readOnly={!activeEditing}
                            />
                            <datalist id="tipos-acoplado">
                                {TIPOS_SUGERIDOS.map((t) => (
                                    <option key={t} value={t} />
                                ))}
                            </datalist>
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
                                {opcionesEstado.map((est) => (
                                    <option key={est} value={est}>
                                        {est}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-field">
                            <label htmlFor="detail-capacidad">Capacidad (kg)</label>
                            <input
                                id="detail-capacidad"
                                type="number"
                                min="0"
                                step="1"
                                className="input-field"
                                placeholder="Ej: 30000"
                                value={capacidadInput}
                                onChange={(e) => setCapacidadInput(e.target.value)}
                                readOnly={!activeEditing}
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="detail-tara">Tara (kg)</label>
                            <input
                                id="detail-tara"
                                type="number"
                                min="0"
                                step="1"
                                className="input-field"
                                placeholder="Ej: 7000"
                                value={taraInput}
                                onChange={(e) => setTaraInput(e.target.value)}
                                readOnly={!activeEditing}
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="detail-vtv">Vencimiento VTV</label>
                            <input
                                id="detail-vtv"
                                type="date"
                                className="input-field"
                                value={vtvInput}
                                onChange={(e) => setVtvInput(e.target.value)}
                                readOnly={!activeEditing}
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="detail-seguro">Vencimiento seguro</label>
                            <input
                                id="detail-seguro"
                                type="date"
                                className="input-field"
                                value={seguroInput}
                                onChange={(e) => setSeguroInput(e.target.value)}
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