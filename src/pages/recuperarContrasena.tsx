import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import type { AxiosError } from 'axios';
import { KeyRound, User, Lock, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { recuperarContrasenaRequest, isAuthenticated } from '../services/auth.service';
import type { ApiResponse } from '../types/models';
import '../styles/login.css';

export const RecuperarContrasena = () => {
    const [usuario, setUsuario] = useState('');
    const [nuevaContrasena, setNuevaContrasena] = useState('');
    const [confirmarContrasena, setConfirmarContrasena] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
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

    let submitButtonText = 'Restablecer contraseña';
    if (loading) {
        submitButtonText = 'Procesando...';
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        const usuarioTrimmed = usuario.trim();
        if (!usuarioTrimmed || !nuevaContrasena.trim() || !confirmarContrasena.trim()) {
            setError('Completá tu usuario y la nueva contraseña.');
            return;
        }

        if (nuevaContrasena.length < 4) {
            setError('La nueva contraseña debe tener al menos 4 caracteres.');
            return;
        }

        if (nuevaContrasena !== confirmarContrasena) {
            setError('Las contraseñas ingresadas no coinciden.');
            return;
        }

        try {
            setLoading(true);
            const res = await recuperarContrasenaRequest({
                usuario: usuarioTrimmed,
                nuevaContrasena,
            });

            setSuccess(
                res.msg || 'Contraseña restablecida correctamente. Ya podés volver al inicio de sesión.'
            );
            setNuevaContrasena('');
            setConfirmarContrasena('');
        } catch (err) {
            const axiosError = err as AxiosError<ApiResponse<null>>;
            if (axiosError.response?.data?.msg) {
                setError(axiosError.response.data.msg);
            } else if (err instanceof Error && err.message) {
                setError(err.message);
            } else {
                setError('No se pudo restablecer la contraseña.');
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
                <KeyRound size={26} />
            </div>
            <h2>Recuperar contraseña</h2>
            <p className="login-subtitle">Ingresá tu usuario para generar una nueva clave de acceso</p>
            </div>

            {error && (
            <div className="login-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
            </div>
            )}

            {success && (
            <div className="login-success" role="status">
                <CheckCircle2 size={18} />
                <span>{success}</span>
            </div>
            )}

            <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="login-field">
                <label htmlFor="rec-usuario">Usuario</label>
                <div className="login-input-wrapper">
                <User size={18} className="login-input-icon" />
                <input
                    id="rec-usuario"
                    type="text"
                    className="login-input"
                    placeholder="Ej: jrodriguez"
                    value={usuario}
                    onChange={(e) => setUsuario(e.target.value)}
                    autoComplete="username"
                    disabled={loading}
                />
                </div>
            </div>

            <div className="login-field">
                <label htmlFor="rec-nueva">Nueva contraseña</label>
                <div className="login-input-wrapper">
                <Lock size={18} className="login-input-icon" />
                <input
                    id="rec-nueva"
                    type={passwordInputType}
                    className="login-input"
                    placeholder="••••••••"
                    value={nuevaContrasena}
                    onChange={(e) => setNuevaContrasena(e.target.value)}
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
                <label htmlFor="rec-confirmar">Confirmar nueva contraseña</label>
                <div className="login-input-wrapper">
                <Lock size={18} className="login-input-icon" />
                <input
                    id="rec-confirmar"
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
            <Link to="/login">Volver al inicio de sesión</Link>
            </div>
        </div>
        </div>
    );
};