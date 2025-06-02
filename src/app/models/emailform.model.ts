export interface GetEmailsForm {
    groups: number[],
    direccion_id: number
}

export interface CustomEmailForm {
    emails: string[],
    sistema: string,
    subject: string,
    mensaje: string
}