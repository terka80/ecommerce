import { GenderEnum, RoleEnum, ProviderEnum, AccountStatusEnum } from "../enum/user.enum.js";
export interface IUser {
  firstName: string;
  lastName: string;
  username?: string;
  email: string;
  password: string;
  phone?: string;
  DOB?: Date;
  confirmEmail?: string;
  image?: string;
  gender: GenderEnum;
  role: RoleEnum;
  provider: ProviderEnum;
  changeCredentialsTime?: Date;
  createdAt?: string;
  updatedAt?: string;
  status:AccountStatusEnum;
  changeStatusAt?:Date
}
