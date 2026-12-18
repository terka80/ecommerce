import { Module } from "@nestjs/common";
import { AuthenticationController } from "./authentication.controller.js";
import { AuthenticationService } from "./authentication.service.js";
import { UserModel } from "../../model/user.model.js";
import { UserRepository } from "../../common/repository/user.repository.js";
import { SecurityService } from "../../common/module/security.service.js";
import { securityModule } from "../../common/module/security.module.js";



@Module({
    controllers: [AuthenticationController],
    providers: [AuthenticationService, UserRepository, ],
    exports: [AuthenticationService],
    imports: [UserModel , securityModule]
})

export class AuthenticationModule { }  