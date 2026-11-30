import api from '../api/axios';
import type { ApiResponse, Usuario } from '../types/models';

export interface LoginPayload {
    usuario: string;
    contrasena: string;
}

export interface RegistroPayload {
    usuario: string;
    contrasena: string;
    rol: string;
}

export interface RecuperarContrasenaPayload {
    usuario: string;
    nuevaContrasena: string;
}

export interface LoginData {
    token: string;
    usuario: Usuario;
}

export const loginRequest = async (credentials: LoginPayload) => {
    const { data } = await api.post<ApiResponse<LoginData>>('/auth/login', credentials);

    if (data.data?.token) {
        localStorage.setItem('token', data.data.token);
    }

    if (data.data?.usuario) {
        localStorage.setItem('usuario', JSON.stringify(data.data.usuario));
    }

    return data;
};

export const registroRequest = async (
        payload: RegistroPayload
        ): Promise<ApiResponse<Usuario>> => {
        const { data } = await api.post<ApiResponse<Usuario>>('/usuarios', payload);
        return data;
    };

    export const recuperarContrasenaRequest = async (
    payload: RecuperarContrasenaPayload
    ): Promise<ApiResponse<null>> => {
    const resUsuarios = await api.get<ApiResponse<Usuario[]>>('/usuarios', {
        params: {
        search: payload.usuario.trim(),
        limit: 50,
        },
    });
    const listaUsuarios = resUsuarios.data.data || [];

    const usuarioBuscado = payload.usuario.trim().toLowerCase();
    const usuarioEncontrado = listaUsuarios.find(
        (u) => u.usuario.trim().toLowerCase() === usuarioBuscado
    );

    if (!usuarioEncontrado) {
        throw new Error('El nombre de usuario ingresado no existe en el sistema.');
    }

    await api.put<ApiResponse<Usuario>>(`/usuarios/${usuarioEncontrado.id_usuario}`, {
        contrasena: payload.nuevaContrasena,
    });

    return {
        msg: `Contraseña restablecida para "${usuarioEncontrado.usuario}". Ya podés iniciar sesión.`,
        code: 200,
        data: null,
    };
};

export const logoutRequest = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
};

export const isAuthenticated = (): boolean => {
    return Boolean(localStorage.getItem('token'));
};

export const getStoredUser = (): Usuario | null => {
    const raw = localStorage.getItem('usuario');
    if (!raw) {
        return null;
    }

    try {
        return JSON.parse(raw) as Usuario;
    } catch {
        return null;
    }
};