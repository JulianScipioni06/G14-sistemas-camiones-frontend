import { useEffect, useState, type FormEvent } from 'react';
import { User, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';

interface UsuarioLogueado {
    id_usuario: number;
    usuario: string;
    rol: string;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

const obtenerUsuarioLocal = (): UsuarioLogueado | null => {
    const raw = localStorage.getItem('usuario');
        if (!raw) return null;
    try {
    return JSON.parse(raw) as UsuarioLogueado;
    } catch {
    return null;
    }
};

export const Perfil = () => {
    const [userLocal, setUserLocal] = useState<UsuarioLogueado | null>(() => obtenerUsuarioLocal());
    const [usuarioInput, setUsuarioInput] = useState(userLocal?.usuario ?? '');
    const [editandoPerfil, setEditandoPerfil] = useState(false);

    const [nuevaContrasena, setNuevaContrasena] = useState('');
    const [confirmarContrasena, setConfirmarContrasena] = useState('');
    const [showPass, setShowPass] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Trae datos actualizados del backend enviando el token JWT
    useEffect(() => {
    if (!userLocal?.id_usuario) return;
    const token = localStorage.getItem('token');

    fetch(`${API_URL}/usuarios/${userLocal.id_usuario}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((json) => {
        const data = json.data ?? json;
        if (data?.id_usuario && data?.usuario) {
            setUserLocal(data);
            setUsuarioInput(data.usuario);
            localStorage.setItem('usuario', JSON.stringify(data));
        }
        })
        .catch(() => {
        // Mantiene los datos de localStorage si la ruta requiere otro permiso
        });
    }, [userLocal?.id_usuario]);

    // Muestra 'Chofer' o 'Cliente'; si es 'usuario' genérico no muestra nada
    const obtenerEtiquetaRol = (rol?: string): string | null => {
    if (!rol) return null;
    const normalizado = rol.trim().toLowerCase();

    if (normalizado === 'usuario') return null;
    if (normalizado === 'chofer') return 'Chofer';
    if (normalizado === 'cliente') return 'Cliente';
    return rol;
    };

    const handleGuardarDatos = async (e: FormEvent) => {
    e.preventDefault();
    if (!userLocal) return;

    setError('');
    setSuccess('');

    const token = localStorage.getItem('token');

    try {
        const res = await fetch(`${API_URL}/usuarios/${userLocal.id_usuario}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
            usuario: usuarioInput.trim(),
            rol: userLocal.rol,
        }),
        });

        const json = await res.json();
        if (!res.ok) throw new Error(json.msg || 'Error al actualizar el perfil');

        const actualizado: UsuarioLogueado = {
        ...userLocal,
        usuario: usuarioInput.trim(),
        };

        setUserLocal(actualizado);
        localStorage.setItem('usuario', JSON.stringify(actualizado));
        setEditandoPerfil(false);
        setSuccess('Nombre de usuario actualizado correctamente.');
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Ocurrió un error al guardar');
    }
    };

    const handleCambiarContrasena = async (e: FormEvent) => {
    e.preventDefault();
    if (!userLocal) return;

    setError('');
    setSuccess('');

    if (nuevaContrasena.length < 4) {
        setError('La nueva contraseña debe tener al menos 4 caracteres.');
        return;
    }

    if (nuevaContrasena !== confirmarContrasena) {
        setError('Las contraseñas no coinciden.');
        return;
    }

    const token = localStorage.getItem('token');

    try {
        const res = await fetch(`${API_URL}/usuarios/${userLocal.id_usuario}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
            usuario: userLocal.usuario,
            contrasena: nuevaContrasena,
            rol: userLocal.rol,
        }),
        });

        const json = await res.json();
        if (!res.ok) throw new Error(json.msg || 'Error al actualizar la contraseña');

        setNuevaContrasena('');
        setConfirmarContrasena('');
        setSuccess('Contraseña actualizada correctamente.');
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Ocurrió un error al cambiar contraseña');
    }
    };

    if (!userLocal) {
    return (
        <div className="page-container">
        <div className="alert alert-error">
            <span>No hay ningún usuario conectado en este momento.</span>
        </div>
        </div>
    );
    }

    const etiquetaRol = obtenerEtiquetaRol(userLocal.rol);

    return (
    <div className="page-container">
        <div className="page-header">
        <div className="page-title-group">
            <span className="page-breadcrumb">CUENTA / MI PERFIL</span>
            <h2>Mi Perfil</h2>
            <p>Visualizá y administrá los datos de tu cuenta conectada.</p>
        </div>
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

      {/* Tarjeta 1: Datos de la cuenta */}
        <form className="card" onSubmit={handleGuardarDatos}>
        <div className="card-detail-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <User size={18} />
            <h3>Datos de la cuenta</h3>
            {etiquetaRol && <span className="badge badge-accent">{etiquetaRol}</span>}
            </div>

            {!editandoPerfil && (
            <button
                type="button"
                className="btn-outline"
                onClick={() => setEditandoPerfil(true)}
            >
                Editar usuario
            </button>
            )}
        </div>

        <div className="form-grid">
            <div className="form-field">
            <label>ID de usuario</label>
            <input type="text" className="input-field" value={userLocal.id_usuario} readOnly />
            </div>

            <div className="form-field">
            <label>Nombre de usuario *</label>
            <input
                type="text"
                className="input-field"
                required
                readOnly={!editandoPerfil}
                value={usuarioInput}
                onChange={(e) => setUsuarioInput(e.target.value)}
            />
            </div>

            {etiquetaRol && (
            <div className="form-field">
                <label>Rol</label>
                <input type="text" className="input-field" value={etiquetaRol} readOnly />
            </div>
            )}
        </div>

        {editandoPerfil && (
            <div className="card-detail-footer">
            <button
                type="button"
                className="btn-outline"
                onClick={() => {
                setUsuarioInput(userLocal.usuario);
                setEditandoPerfil(false);
                }}
            >
                Cancelar
            </button>
            <button type="submit" className="btn-primary">
                Guardar cambios
            </button>
            </div>
        )}
        </form>

      {/* Tarjeta 2: Seguridad / Cambio de contraseña */}
        <form className="card" onSubmit={handleCambiarContrasena}>
        <div className="card-detail-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={18} />
            <h3>Cambiar contraseña</h3>
            </div>
            <button
            type="button"
            className="btn-outline"
            onClick={() => setShowPass((prev) => !prev)}
            >
            {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            {showPass ? 'Ocultar' : 'Mostrar'}
            </button>
        </div>

        <div className="form-grid">
            <div className="form-field">
            <label>
                <Lock size={13} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
              Nueva contraseña *
            </label>
            <input
                type={showPass ? 'text' : 'password'}
                className="input-field"
                placeholder="Ingresá tu nueva contraseña"
                required
                value={nuevaContrasena}
                onChange={(e) => setNuevaContrasena(e.target.value)}
            />
            </div>

            <div className="form-field">
            <label>
                <Lock size={13} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
              Confirmar nueva contraseña *
            </label>
            <input
                type={showPass ? 'text' : 'password'}
                className="input-field"
                placeholder="Repetí la nueva contraseña"
                required
                value={confirmarContrasena}
                onChange={(e) => setConfirmarContrasena(e.target.value)}
            />
            </div>
        </div>

        <div className="card-detail-footer">
            <button type="submit" className="btn-primary">
            Actualizar contraseña
            </button>
        </div>
        </form>
    </div>
    );
};