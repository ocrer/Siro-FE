
export interface DocumentForm {
    id: number,
    document_form: string
}

export interface RentalRequest {
    folio: number,
    created_at: Date,
    correlative: number,
    status: string,
    status_anterior: string,
    document_form: DocumentForm,
    historial_status: string
}

export interface Solicitant {
    solicitant_type: number
    folio: number,
    first_name: string,
    last_name: string,
    id_type: number,
    dpi_number: number,
    country_birth: number,
    passport_number: number,
    confirm_passport_number: number,
    confirm_dpi_number: number,
    day_of_birth: string,
    nationality: string,
    nit_number: number,
    gender: string,
    email: string,
    department_of_birth_id: number,
    municipality_of_birth_id: number,
    telephone: number,      
    company_name: string,
    trade_name: string,
    company_nit: number,    
    confirm_company_nit: number,
    address_avenue: string,
    no_apto: string,
    zone: number,
    colonia: string,
    finca: string,
    department_residence: number,
    residence_municipality: number
}