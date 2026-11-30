import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import type { AxiosError } from 'axios';
import { UserPlus, User, Lock, Shield, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { registroRequest, isAuthenticated } from '../services/auth.service';
import type { ApiResponse } from '../types/models';
import '../styles/login.css';

const ROLES_REGISTRO = ['operador', 'chofer', 'admin'];

export const Registro = () => {
    const navigate = useNavigate();

    const [usuario, setUsuario] = useState('');
    const [rol, setRol] = useState('operador');
    const [contrasena, setContrasena] = useState('');
    const [confirmarContrasena, setConfirmarContrasena] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (isAuthenticated()) {
        return <Navigate to="/" replace />;
    }

    let passwordInputType = 'password';
    if (showPassword) {
        passwordInputType = 'text';
    }

    let PasswordToggleIcon = Eye;
    if (showPassword) {
        PasswordToggleIcon = EyeOff;
    }

    let submitButtonText = 'Crear cuenta';
    if (loading) {
        submitButtonText = 'Registrando...';
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');

        const usuarioTrimmed = usuario.trim();
        if (!usuarioTrimmed || !contrasena.trim() || !confirmarContrasena.trim()) {
            setError('Completá todos los campos para registrar la cuenta.');
            return;
        }

        if (contrasena.length < 4) {
            setError('La contraseña debe tener al menos 4 caracteres.');
            return;
        }

        if (contrasena !== confirmarContrasena) {
            setError('Las contraseñas ingresadas no coinciden.');
            return;
        }

        try {
            setLoading(true);
            const res = await registroRequest({
                usuario: usuarioTrimmed,
                contrasena,
                rol,
            });

            navigate('/login', {
                replace: true,
                state: {
                infoMessage: res.msg || 'Cuenta creada correctamente. Iniciá sesión para continuar.',
                },
            });
        } catch (err) {
            const axiosError = err as AxiosError<ApiResponse<null>>;
            if (axiosError.response?.data?.msg) {
                setError(axiosError.response.data.msg);
            } else {
                setError('No se pudo completar el registro. Intentá nuevamente.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
        <div className="login-card">
            <div className="login-header">
            <div className="login-icon-badge">
                <UserPlus size={26} />
            </div>
            <h2>Crear cuenta</h2>
            <p className="login-subtitle">Registrate para acceder al Sistema de Logística</p>
            </div>

            {error && (
            <div className="login-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
            </div>
            )}

            <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="login-field">
                <label htmlFor="reg-usuario">Usuario</label>
                <div className="login-input-wrapper">
                <User size={18} className="login-input-icon" />
                <input
                    id="reg-usuario"
                    type="text"
                    className="login-input"
                    placeholder="Ej: mfernandez"
                    value={usuario}
                    onChange={(e) => setUsuario(e.target.value)}
                    autoComplete="username"
                    disabled={loading}
                />
                </div>
            </div>

            <div className="login-field">
                <label htmlFor="reg-rol">Rol solicitado</label>
                <div className="login-input-wrapper">
                <Shield size={18} className="login-input-icon" />
                <select
                    id="reg-rol"
                    className="login-select"
                    value={rol}
                    onChange={(e) => setRol(e.target.value)}
                    disabled={loading}
                >
                    {ROLES_REGISTRO.map((r) => (
                    <option key={r} value={r}>
                        {r}
                    </option>
                    ))}
                </select>
                </div>
            </div>

            <div className="login-field">
                <label htmlFor="reg-contrasena">Contraseña</label>
                <div className="login-input-wrapper">
                <Lock size={18} className="login-input-icon" />
                <input
                    id="reg-contrasena"
                    type={passwordInputType}
                    className="login-input"
                    placeholder="••••••••"
                    value={contrasena}
                    onChange={(e) => setContrasena(e.target.value)}
                    autoComplete="new-password"
                    disabled={loading}
                />
                <button
                    type="button"
                    className="login-toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Mostrar u ocultar contraseña"
                    tabIndex={-1}
                >
                    <PasswordToggleIcon size={18} />
                </button>
                </div>
            </div>

            <div className="login-field">
                <label htmlFor="reg-confirmar">Confirmar contraseña</label>
                <div className="login-input-wrapper">
                <Lock size={18} className="login-input-icon" />
                <input
                    id="reg-confirmar"
                    type={passwordInputType}
                    className="login-input"
                    placeholder="••••••••"
                    value={confirmarContrasena}
                    onChange={(e) => setConfirmarContrasena(e.target.value)}
                    autoComplete="new-password"
                    disabled={loading}
                />
                </div>
            </div>

            <button type="submit" className="login-submit" disabled={loading}>
                {submitButtonText}
            </button>
            </form>

            <div className="login-footer-links">
            <span>¿Ya tenés cuenta? </span>
            <Link to="/login">Iniciá sesión</Link>
            </div>
        </div>
        </div>
    );
};