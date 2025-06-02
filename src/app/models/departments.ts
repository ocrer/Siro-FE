export interface Department {
    id: number
    departamento_name: string,
    code: string
}

export interface Municipality {
    id: number
    nombre_municipio: string,
    codigo: string,
    departamento: number
}

export interface EthnicGroup {
    id: number,
    ethnic: string
}

export interface ReferencePerson {
    full_name: string,
    telephone_reference: string
    type: 'F' | 'P'; 
    //QA Siro 16. 
}

export interface Rate {
    id: number,
    type_rate: number,
    rate: string,
    limit_rate: string
}

export enum RateType {
    "Océanos",
    "Lagos y Ríos"
}