export interface User {
    first_name : string,
    last_name : string,
    email : string,
    username : string,
    password : string,
    profile: UserProfile    
}

export interface UserProfile {
    document_type : number,
    dpi_number : string,
    passport_number : string,
    nationality : string,
    nit_number : string,
    phone_number : number,
    company_name : string,
    trade_name : string,
    company_nit : string,
    agreement : number,
    user_type : number
}