export interface ApiResponse<T> {
    msg: string;
    code: number;
    data: T;
    total?: number;
    page?: number;
    limit?: number;
}

export interface Usuario {
    id_usuario: number;
    usuario: string;
    contrasena?: string;
    rol: string;
}

export interface Viaje {
    id_viaje: number;
    fecha_carga: string;
    remito: string;
    kgs: number;
    kms_recorridos: number;
    destino: string;
    estado: string;
    id_camion: number;
    id_acoplado: number | null;
    id_chofer: number;
    id_cliente: number;
}

export interface Incidencia {
    id_incidencia: number;
    descripcion: string;
    fecha_hora: string;
    id_viaje: number;
}

export interface Acoplado{
    id_acoplado: number;
    patente: string;
    tipo: string;
    capacidad: number;
    tara: number;
    estado: string;
    vencimiento_vtv: string;
    vencimiento_seguro: string;
}

export interface ChoferOption {
    id_chofer: number;
    nombre_completo: string;
    dni: string;
}

export interface ClienteOption {
    id_cliente: number;
    razon_social: string;
    cuit: string;
}

export interface Ingreso {
    id_ingreso: number;
    id_viaje: number | null;
    id_cliente: number | null;
    concepto: string;
    monto: number | string;
    fecha: string;
    metodo_pago: string | null;
    estado: string;
}

export interface Gasto {
    id_gasto: number;
    categoria: string;
    descripcion: string | null;
    monto: number | string;
    fecha: string;
    estado: string;
    id_camion: number | null;
    id_viaje: number | null;
    id_acoplado: number | null;
    id_reparacion: number | null;
}

export interface PaginatedResponse<T> {
    msg: string;
    code: number;
    total: number;
    page: number;
    limit: number;
    data: T[];
}
export interface Camion {
    id_camion: number;
    patente: string;
    marca: string;
    modelo: string;
    capacidad: number;
    tara: number;
    estado: string;
    kms_recorridos: number;
    vencimiento_vtv: string;
    vencimiento_seguro: string;
}  

export interface Chofer {
    id_chofer: number;
    dni: string;
    nombre_completo: string;
    telefono: string;
    domicilio: string;
    email: string;
    vencimiento_carnet: string;
    id_usuario: number;
}

export interface Cliente {
    id_cliente: number;
    razon_social: string;
    cuit: string;
    direccion?: string | null;
    telefono: string;
    email?: string | null;
}

export interface Reparacion {
    id_reparacion: number;
    fecha_ingreso: string;
    fecha_reparado: string | null;
    costo: string | number | null; 
    descripcion: string | null;
    estado: string;
    id_camion: number | null;
    id_acoplado: number | null;
    camion?: Camion | null;
    acoplado?: Acoplado | null;
}