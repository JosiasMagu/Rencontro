// models/UserModel.ts
export default class UserModel {
  name: string;
  phone: string;
  email: string;
  password: string;

  constructor({ name, phone, email, password }: { name: string; phone: string; email: string; password: string }) {
    this.name = name;
    this.phone = phone;
    this.email = email;
    this.password = password;
  }
}
