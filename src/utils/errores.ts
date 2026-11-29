import type { AxiosError } from 'axios';
import type { ApiResponse } from '../types/models';

type ErrorApi = ApiResponse<null> & { errores?: string[] };

export const obtenerMensajeError = (err: unknown, porDefecto: string): string => {
    const data = (err as AxiosError<ErrorApi>).response?.data;
    if (data?.errores && data.errores.length > 0) {
        return data.errores.join('. ');
    }
    if (data?.msg) {
        return data.msg;
    }
    return porDefecto;
};