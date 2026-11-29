import api from '../api/axios';
import type { ApiResponse, Reparacion } from '../types/models';

export const ESTADOS_REPARACION = ['Pendiente', 'En proceso', 'Finalizada'];

export interface ReparacionPayload {
    fecha_ingreso: string;
    fecha_reparado: string | null;
    costo: number | null;
    descripcion: string | null;
    estado: string;
    id_camion: number | null;
    id_acoplado: number | null;
}

export interface ReparacionesQuery {
    page?: number;
    limit?: number;
    search?: string;
    estado?: string;
    id_reparacion?: number;
    id_camion?: number;
    id_acoplado?: number;
    patente?: string;
    sortBy?: string;
    order?: 'ASC' | 'DESC';
}

export const getReparaciones = async (params: ReparacionesQuery = {}) => {
    const { data } = await api.get<ApiResponse<Reparacion[]>>('/reparaciones', { params });
    return data;
};

export const getReparacionById = async (id: number) => {
    const { data } = await api.get<ApiResponse<Reparacion>>(`/reparaciones/${id}`);
    return data;
};

export const createReparacion = async (payload: ReparacionPayload) => {
    const { data } = await api.post<ApiResponse<Reparacion>>('/reparaciones', payload);
    return data;
};

export const updateReparacion = async (id: number, payload: ReparacionPayload) => {
    const { data } = await api.put<ApiResponse<Reparacion>>(`/reparaciones/${id}`, payload);
    return data;
};

export const deleteReparacion = async (id: number) => {
    const { data } = await api.delete<ApiResponse<null>>(`/reparaciones/${id}`);
    return data;
};