import api from '../api/axios';
import type { ApiResponse, Acoplado } from '../types/models';

export interface AcopladoPayload {
    patente: string;
    tipo: string;
    capacidad: number;
    tara: number;
    estado: string;
    vencimiento_vtv: string;
    vencimiento_seguro: string;
}

export interface AcopladosQuery {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    order?: 'ASC' | 'DESC';
}

export const getAcoplados = async (params: AcopladosQuery = {}) => {
    const { data } = await api.get<ApiResponse<Acoplado[]>>('/acoplados', { params });
    return data;
};

export const getAcopladoById = async (id: number) => {
    const { data } = await api.get<ApiResponse<Acoplado>>(`/acoplados/${id}`);
    return data;
};

export const createAcoplado = async (payload: AcopladoPayload) => {
    const { data } = await api.post<ApiResponse<Acoplado>>('/acoplados', payload);
    return data;
};

export const updateAcoplado = async (id: number, payload: AcopladoPayload) => {
    const { data } = await api.put<ApiResponse<Acoplado>>(`/acoplados/${id}`, payload);
    return data;
};

export const deleteAcoplado = async (id: number) => {
    const { data } = await api.delete<ApiResponse<null>>(`/acoplados/${id}`);
    return data;
};