import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";

import { IUser } from "../../common/interface/user.interface.js";
import { LoginDto, SignupDto } from "./Dto/authentication.dto.js";
import { UserRepository } from "../../common/repository/user.repository.js";
import { ProviderEnum } from "../../common/enum/user.enum.js";
import { SecurityService } from "../../common/module/security.service.js";


@Injectable()
export class AuthenticationService {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly securityService: SecurityService
    ) { }

    async signup({ email, password, username, phone }: SignupDto): Promise<IUser> {
        const exist = await this.userRepository.findOne({ filter: { email } })
        if (exist) {
            throw new ConflictException('Email Already Exist')
        }
        const user = await this.userRepository.create({
            data:
            {
                email,
                password,
                username,
                phone
            }
        })
        return user.toJSON()
    }

    async login({ email, password }: LoginDto, issuer?: string): Promise<IUser> {
        const account = await this.userRepository.findOne({
            filter: {
                email,
                provider: ProviderEnum.SYSTEM,
                //   confirmEmail: { $exists: true },
            },
        });
        if (!account) throw new NotFoundException("Not Exist");



          const match = await this.securityService.compare(password, account.password);
          if (!match) throw new NotFoundException("Not Exist");
          return account.toJSON()
        //   await this.notificationService.sendNotifications({
        //     tokens :await this.notificationService.getFCMs({userId :account._id}),
        //     notification:{
        //       title:'login Session',
        //       body:'new login'
        //     }
        //   })
        //   if (FCM) {
        //     await this.notificationService.AddFCM({
        //       userId:account._id,
        //       FCM
        //     })
        //   }

        //   return await this.tokenService.createLoginCredentials({ user: account, issuer });
    };

}