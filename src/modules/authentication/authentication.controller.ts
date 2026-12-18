import { Body, Controller, HttpCode, HttpStatus, Post, UsePipes, ValidationPipe } from "@nestjs/common";
import { AuthenticationService } from "./authentication.service.js";
import { LoginDto, SignupDto } from "./Dto/authentication.dto.js";


@UsePipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: false
}))
@Controller('auth/')
export class AuthenticationController {
    constructor(private readonly AuthenticationService: AuthenticationService) { }


    @HttpCode(HttpStatus.OK)
    @Post('/login')
    async login(
        @Body() body: LoginDto
    ) {
        const data = await this.AuthenticationService.login(body)
        return { message: 'Done req ', data }
    }


    @Post('signup')
    async signup(
        @Body() body: SignupDto
    ) {
        const data = await this.AuthenticationService.signup(body)
        return { data }
    }
} 