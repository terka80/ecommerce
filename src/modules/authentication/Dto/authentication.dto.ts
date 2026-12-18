import { IsEmail, IsNotEmpty, IsNumber, IsOptional, IsPhoneNumber, IsStrongPassword, Length, Max, Min, ValidateIf } from "class-validator";
import { IsMatch } from "../../../common/decorator/match.decorator.js";
import { BadRequestException } from "@nestjs/common";



export class LoginDto {

  @IsEmail()
  email: string

  @IsStrongPassword({ minUppercase: 2 }, { message: 'password not strong enough!' })
  password: string


}

export class SignupDto extends LoginDto {
  @Length(5, 52, { message: 'length must be between 5 and 52 char' })
  @IsNotEmpty()
  username: string

  @IsPhoneNumber()
  phone?: string
  @ValidateIf((value) => {
    if (value.password != value.confirmPassword) {
      throw new BadRequestException('invalid')
    }
    return value.password
  })
  @IsMatch('password')
  confirmPassword: string
}


