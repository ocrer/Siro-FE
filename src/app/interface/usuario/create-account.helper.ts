interface ICreateAccount {
  
  middleName: string;
  otherNames: string;
  SecondlastName: string;
  marriedName: string;
  nationality: string;
  nit: string;
  idExpirationDate: Date;
  phoneNumber: number;
  address: string;
  zone: string;
  municipality: string;
  department: string;
  mailingAddress: string;
  college: string;
  profession: string;
  collegeNumber: string;

  name: string;
  lastname: string;
  dpi: string;
  email: string;
  password: string;

  accountType: string;
}

const inits: ICreateAccount = {
  middleName: '',
  otherNames: '',
  SecondlastName: '',
  marriedName: '',
  nationality: '',
  nit: '',
  idExpirationDate: new Date(),
  phoneNumber: 0,
  address: '',
  zone: '',
  municipality: '',
  department: '',
  mailingAddress: '',
  college: '',
  profession: '',
  collegeNumber: '',

  name: '',
  lastname: '',
  dpi: '',
  email: '',
  password: '',

  accountType: '',
};

export { ICreateAccount, inits };

