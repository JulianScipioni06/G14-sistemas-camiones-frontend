// src/services/gastos.service.ts
import type { Gasto, PaginatedResponse } from '../types/models';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export interface GetGastosParams {
    page?: number;
    limit?: number;
    sortBy?: string;
    order?: 'ASC' | 'DESC';
    search?: string;
    estado?: string;
}

export const gastosService = {
    async getAll(params: GetGastosParams = {}): Promise<PaginatedResponse<Gasto>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.sortBy) query.set('sortBy', params.sortBy);
    if (params.order) query.set('order', params.order);
    if (params.search) query.set('search', params.search);
    if (params.estado) query.set('estado', params.estado);

    const res = await fetch(`${API_URL}/gastos?${query.toString()}`);
    if (!res.ok) throw new Error('Error al obtener gastos');
    return res.json();
    },

    async getById(id: number): Promise<Gasto> {
    const res = await fetch(`${API_URL}/gastos/${id}`);
    if (!res.ok) throw new Error('Gasto no encontrado');
    const json = await res.json();
    return json.data;
    },

    async create(data: Omit<Gasto, 'id_gasto'>): Promise<Gasto> {
    const payload = {
        ...data,
        monto: Number(data.monto),
    };

    const res = await fetch(`${API_URL}/gastos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) throw new Error(json.msg || 'Error al crear gasto');
    return json.data;
    },

    async update(id: number, data: Partial<Gasto>): Promise<Gasto> {
    const payload = { ...data };
    if (payload.monto !== undefined) payload.monto = Number(payload.monto);

    const res = await fetch(`${API_URL}/gastos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok) throw new Error(json.msg || 'Error al actualizar gasto');
    return json.data;
    },

    async remove(id: number): Promise<void> {
    const res = await fetch(`${API_URL}/gastos/${id}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Error al eliminar gasto');
    },
};