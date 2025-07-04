
export interface Usuario {
    id?: number;
    username?: string;
    email: string;
    first_name?: string;
    last_name?: string;
    permisos?: string[];
    groups?: number[];
    denominacion: string,
    nombre_representante: string,
    dpi: number,
    nit: number,
    direccion: string, //(residencia)

    telefono_fijo: number,
    telefono_movil: number
}
export interface User {
    first_name: string,
    last_name: string,
    email: string,
    username: string,
    password: string,
    profile: UserProfile
}

export interface UserProfile {
    document_type: number,
    dpi_number: string,
    passport_number: string,
    nationality: string,
    nit_number: string,
    phone_number: number,
    company_name: string,
    trade_name: string,
    company_nit: string,
    agreement: number,
    user_type: number
}
export interface Solicitud {//Solicitud o form
    id_solicitud: number, //PK
    tipo_persona: number,
    tipo_solicitud: number,
    id_usuario: number, //FK a usuario
    nombre_encargado: string,
    puesto_encargado: string,
    email: string,
    telefono_fijo: number,  //son duplicadas pero tienen que estar
    telefono_movil: number
    fecha: string
    usuario?: Usuario
}

export interface SolicitudForm {//Solicitud o form
    id_solicitud?: number, //PK
    tipo_persona?: number,
    tipo_solicitud?: number,
    id_usuario?: number, //FK a usuario
    nombre_encargado?: string,
    puesto_encargado?: string,
    email?: string,
    telefono_fijo?: number,  //son duplicadas pero tienen que estar
    telefono_movil?: number
    fecha?: string
}

export interface SolicitudJoin {//interfaz para request que devuelve todos los datos basicos de un tramite
    id_solicitud: number,
    tipo_persona: number,
    tipo_solicitud: number,
    id_usuario: number,
    nombre_encargado: string,
    puesto_encargado: string,
    email: string,
    telefono_fijo: number,
    telefono_movil: number
    fecha: string,

    estado: Estado,
    seguimientos: Seguimiento[],
    servicios: Servicio[],
    documentos: Documento[],
    usuario?: Usuario,
    estados?: Estado[]
}

export interface Servicio {
    id_servicio?: number, //PK
    id_solicitud?: number,//FK a solicitud
    nombre: string,
    descripcion: string,
    id_cobertura: number,//FK
}

export interface CoberturaServicio {
    id_cobertura: number, //PK
    nombre: string
}

export interface Documento {
    id_documento: number,//PK
    id_solicitud: number,//FK a solicitud o usuario, ya no sé como quedo
    id_tipo: number //FK a tipos_documento
    ruta: string,
    content_type: string
}

export interface DocumentoForm {
    id_solicitud: number,//FK a solicitud o usuario, ya no sé como quedo
    id_tipo: number //FK a tipos_documento
    ruta: File,
    content_type: string
}

export interface DocumentType {
    id: number, //PK
    document_type: string
}

export interface Estado {
    id_estado: number,
    tipo: number,
    fecha: string,
    actual: boolean,
    id_solicitud: number,
    id_usuario: number
}

export interface TipoEstado {
    id_tipo: number,
    nombre: string,
    nombre_devolucion: string
}

export interface EstadoForm {
    id_estado?: number,
    tipo?: number,
    fecha?: string,
    actual?: boolean,
    id_solicitud?: number,
    id_usuario?: number
}

export interface SolicitudArrendamiento {
    id: number;
    id_usuario: number | null;
    tipo_tramite: number | null;
    fecha_solicitud: string | null;
    estado: number | null;
    estado_anterior: number | null;
    eliminado: boolean;
    historial_estados: ElementoHistorialEstado[];
    notas: ElementoNota[];
}

export interface SolicitudArrendamientoForm {
    id?: number;
    id_usuario?: number | null;
    tipo_tramite?: number | null;
    fecha_solicitud?: string | null;
    estado?: number | null;
    estado_anterior?: number | null;
    eliminado?: boolean;
    historial_estados?: ElementoHistorialEstado[];
    notas?: ElementoNota[];
}

export interface ElementoHistorialEstado {
    fecha: string,
    id_usuario: number,
    estado: number
}

export interface ElementoNota {
    fecha: string,
    id_usuario: number,
    contenido: string
}

export interface Folio {
    id: string;
    user_id: number;
    ethnic_id: number;
    created_at: string; // ISO 8601 format
    updated_at: string; // ISO 8601 format
    correlative: string;
    status: string;
    status_siguiente?: TipoStatus
    status_alternativo?: TipoStatus

    status_anterior: string;
    historial_status: ElementoHistorial[];
    etnia?: string;
    status_detalle?: TipoStatus;
    solicitante?: Solicitante;
    solicitantes?: Solicitante[];
    solicitantsBucket?: Solicitante[]
    referencias?: Referencia[];
    observaciones?: Observacion[];
    seguimientos?: Seguimiento[];
    files?: FileStorage[];
    rates: (RateAmount | undefined)[];
    residencia?: Residencia;
    departamento?: string;
    usuarios_asignados?: number[];
    cuenta?: CuentaBancaria;
    movimientos?: Pago[];
    saldo_inicial?: number;
    solicitante_address?: Residencia;
    sede_asignada?: number

    tipo_tramite?: string;
}

export interface FolioReporte {
  id: string;
  user_id: number;
  ethnic_id: number;
  created_at: string; // ISO 8601 format
  updated_at: string; // ISO 8601 format
  correlative: string;
  status: string;
  status_siguiente?: TipoStatus
  status_alternativo?: TipoStatus

  status_anterior: string;
  historial_status: ElementoHistorial[];
  etnia?: string;
  status_detalle?: TipoStatus;
  solicitante?: Solicitante;
  solicitantes?: Solicitante[];
  usuario_asignado?: UsuarioAsignado;
  solicitantsBucket?: Solicitante[]
  referencias?: Referencia[];
  observaciones?: Observacion[];
  seguimientos?: Seguimiento[];
  files?: FileStorage[];
  rates: (RateAmount | undefined)[];
  residencia?: Residencia;
  departamento?: string;
  usuarios_asignados?: number[];
  cuenta?: CuentaBancaria;
  movimientos?: Pago[];
  saldo_inicial?: number;
  solicitante_address?: Residencia;
  sede_asignada?: number

  tipo_tramite?: string;
}

export interface  UsuarioAsignado{
  id?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}

export interface FolioForm {
    id?: string,
    user_id?: number,
    ethnic_id?: number,
    created_at?: string,
    updated_at?: string,
    correlative?: string,
    status?: string,
    status_anterior?: string,
    historial_status?: ElementoHistorial[],
    status_detalle?: TipoStatus
    sede_asignada?: number
}

export interface FolioTipoTramite {
    folio: string; // This matches the `id` in Folio
    tipo_tramite: string;
  }

export interface TipoStatus {
    id: string;
    visible_departamento: number;
    visible_rol: number;
    status_siguiente: string;
    descripcion?: string;
    es_status_padre: boolean;
    es_estado_fin: boolean;
    status_alternativo?: string;
    descripcion_decision?: string;
    fue_asignado?: boolean;
    usuarios?: UsuarioGroups[];
}

export interface UsuarioGroups {
    id: number;
    last_login?: string | null;
    is_superuser: boolean;
    email: string;
    dpi?: string | null;
    is_staff: boolean;
    is_active: boolean;
    date_joined: string;
    nit?: string | null;
    passport?: string | null;
    renglon_id: number;
    direccion_id?: number;
    tipo_cuenta: string;
    status: string;
    approval_date?: string | null;
    deactivation_date?: string | null;
    primer_nombre?: string | null;
    segundo_nombre?: string | null;
    otros_nombres?: string | null;
    primer_apellido?: string | null;
    segundo_apellido?: string | null;
    apellido_casada?: string | null;
    group_ids?: number[] | null;
}

export interface Solicitante {
    id: number;
    solicitant_type: number;
    first_name: string;
    last_name: string;
    birth_country?: string;
    nacionality?: string;
    nit: string;
    date_of_birth: string; // ISO 8601 format
    telephone: string;
    gender: string;
    email: string;
    department_of_birth_id: number;
    folio_id: string; // UUID
    municipality_of_birth_id: number;
    address?: Residencia
}

export interface Referencia {
    id: number;
    full_name: string;
    telephone: string;
    folio: string;
    eliminado: boolean;
    type: string;
}

export interface ReferenciaForm {
    id?: number;
    full_name?: string;
    telephone?: string;
    folio?: string;
    eliminado?: boolean
    type?: string;
}



export interface RateAmount {
    id: number;
    date_rate: string; // ISO 8601 format
    address: number;
    rate_amount: number;
    folio: string; // UUID
    residencia?: Residencia;
    rate?: Rate;
    eliminado: boolean;
    amount?: number;
}

export interface RateAmountForm {
    id?: number;
    date_rate?: string; // ISO 8601 format
    address?: number;
    rate_amount?: number;
    folio?: string; // UUID
    residencia?: Residencia;
    rate?: Rate;
    eliminado?: boolean;
    amount?: number;
}

export interface Residencia {
    id: number;
    avenue: string;
    no_apto: string;
    zone: number;
    colonia: string;
    finca: string;
    solicitant: number;
    department_residence: number;
    residence_municipality: number;
    departamento: string;
    municipio: string;
}

export interface Rate {
    id: number;
    type_rate: number;
    rate: string;
    limit_rate: string;
}

export interface ElementoHistorial {
    id_usuario: number,
    fecha: string,
    status: string
}

export interface Seguimiento {
    id: number;
    folio_id: string; // UUID
    id_usuario: number;
    asunto: string;
    contenido?: string;
    fecha?: string;
    fecha_editado?: string;
    documentos: FileStorage[]
}

export interface SeguimientoForm {
    id?: number;
    folio_id?: string; // UUID
    id_usuario?: number;
    asunto?: string;
    contenido?: string;
    fecha?: string;
    fecha_editado?: string;
}

export interface Observacion {
    id: number;
    folio_id?: string; // UUID
    id_usuario?: number;
    contenido?: string;
    fecha?: string; // ISO 8601 format
}

export interface TipoStatus {
    id: string;
    visible_direccion: number;
    visible_rol: number;
    status_siguiente: string;
    descripcion?: string;
    es_status_abierto: boolean;
    es_estado_fin: boolean;
    status_alternativo?: string;
    descripcion_decision?: string;
}

export interface UserDepartamento {
    direccion_id: number;
    descripcion: string;
}

export interface AuthGroup {
    id: number;
    name: string;
}

export interface CuentaBancaria {
    id_cuenta_bancaria: number;
    id_solicitante: number;
    id_solicitud: string;
    fecha_creacion: Date;
    estado: string;
    saldo_actual: number;
    correlativo?: string;
    anio?: number;
    correlativo_anio?: number;
}

export interface CuentaBancariaForm {
    id_cuenta_bancaria?: number;
    id_solicitante: number;
    id_solicitud: string;
    fecha_creacion?: Date;
    estado?: string;
    saldo_actual?: number;
    correlativo?: string;
    anio?: number;
    correlativo_anio?: number;
}

export interface Pago {
    id_pago: number;
    id_cuenta_bancaria: number;
    monto: number;
    fecha_pago: string;
    estado: string;
    aprobado_por?: number;
    aprobado_fecha?: string;
    id_tipo_pago?: number;
    id_usuario_creado: number;
    tipo?: TipoDetallePago;
    historial_deuda?: HistorialDeuda;
    documento?: FileStorage;
}

export interface PagoForm {
    id_pago?: number;
    cuenta_bancaria: number;
    monto: number;
    fecha_pago?: string;
    estado?: string;
    aprobado_por?: number;
    aprobado_fecha?: string;
    id_tipo_pago: number;
    id_usuario_creado: number;
    tipo?: TipoDetallePago;
}

export interface TipoDetallePago {
    id_tipo_detalle_pago: number;
    descripcion: string;
    tipo_movimiento?: number;
}

export interface HistorialDeuda {
    id_historial_deuda: number;
    cuenta_bancaria: number;
    fecha: string;
    saldo_inicial?: string;
    saldo_actual: string;
    descripcion?: string;
    id_pago?: number;
}

export interface HistorialDeudaForm {
    id_historial_deuda?: number;
    cuenta_bancaria: number;
    fecha?: string;
    saldo_inicial?: string;
    saldo_actual?: string;
    descripcion?: string;
    id_pago?: number;
}

export interface FileStorage {
    id: number;
    file_name: string;
    content_type: string;
    file_length: number;
    file_path: string;
    created_at: string; // ISO 8601 date string
    updated_at: string; // ISO 8601 date string
    user: number;
    folio: string; // assuming UUID is represented as a string
    file: string;
    id_foranea?: number;
    eliminado: boolean;
}

export interface FileStorageForm {
    id?: number;
    file_name?: string;
    content_type?: string;
    file_length?: number;
    file_path?: string;
    created_at?: string; // ISO 8601 date string
    updated_at?: string; // ISO 8601 date string
    user_id?: number;
    folio_id?: string; // assuming UUID is represented as a string
    file?: string;
    id_foranea?: number;
    eliminado?: boolean;
}
