import { MongooseModule, Prop, Schema, SchemaFactory, Virtual } from "@nestjs/mongoose";
import { IUser } from "../common/interface/user.interface.js";
import { AccountStatusEnum, GenderEnum, ProviderEnum, RoleEnum } from "../common/enum/user.enum.js";
import { HydratedDocument } from "mongoose";
import { securityModule } from "../common/module/security.module.js";
import { SecurityService } from "../common/module/security.service.js";


@Schema({
    strict: true,
    strictQuery: true,
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    autoIndex: true,
})

export class User implements IUser {
    @Prop({
        type: String,
        required: true,
        maxLength: 25,
        minLength: 2,
    })
    firstName: string;

    @Prop({
        type: String,
        required: true,
        maxLength: 25,
        minLength: 2,
    })
    lastName: string;

    @Prop({
        type: String,
        required: true,
        unique: true,
    })
    email: string;

    @Prop({
        type: String,
        required: function (this: IUser) {
            return this.provider === ProviderEnum.SYSTEM;
        },
    })
    password: string;

    @Prop({
        type: Number,
        enum: GenderEnum,
        default: GenderEnum.MALE,
    })
    gender: GenderEnum;

    @Prop({ type: String })
    phone?: string | undefined;

    @Prop({ type: Date })
    DOB?: Date | undefined;

    @Prop({ type: String })
    confirmEmail?: string | undefined;

    @Prop({ type: String })
    image?: string;


    @Prop({ type: Number, enum: AccountStatusEnum, default: AccountStatusEnum.ACTIVE })
    status: AccountStatusEnum;

    @Prop({ type: Date })
    changeStatusAt: Date;

    @Prop({
        type: Number,
        enum: RoleEnum,
        default: RoleEnum.USER,
    })
    role: RoleEnum;

    @Prop({
        type: Number,
        enum: ProviderEnum,
        default: ProviderEnum.SYSTEM,
    })
    provider: ProviderEnum;

    @Prop({ type: Date })
    changeCredentialsTime: Date;

    @Virtual({
        set: function (this: IUser, value: string) {
            const [firstName, lastName] = value?.split(' ') || []
            this.firstName = firstName
            this.lastName = lastName
        },
        get: function (this: IUser) {
            return `${this.firstName} ${this.lastName}`
        }
    })
    username?: string | undefined;
}

const userSchema = SchemaFactory.createForClass(User)
export type HUser = HydratedDocument<IUser>
// export const UserModel = MongooseModule.forFeature([{ name: User.name, schema: userSchema }])
export const UserModel = MongooseModule.forFeatureAsync([
    {
        name: User.name,
        imports: [securityModule],
        inject: [securityModule],
        useFactory: (securityService: SecurityService) => {
            const schema = userSchema;


            userSchema.pre('save', async function () {
                console.log('pre_l/ine');
                if (this.isModified('password')) {
                    this.password = await securityService.hash(this.password)

                }
                if (this.isModified('phone')) {
                    this.phone = await securityService.encryption(this.phone as string)

                }


            })
            userSchema.post('save', function (doc) {
                console.log({ doc });

            })
            userSchema.pre('validate', function () {
                if (this.provider == ProviderEnum.GOOGLE && this.password) {
                    throw new Error('google ac cannot hold pass')
                }
            })


            userSchema.pre(['findOne', 'find', 'countDocuments'], function () {
                const query = this.getFilter()
                if (query.paranoid != false) this.setQuery({ ...query, status: { $ne: AccountStatusEnum.ARCHIVE } })

            })
            userSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate'], function () {
                const query = this.getFilter()
                const update = this.getUpdate() as HUser
                if (update.status == AccountStatusEnum.ACTIVE) {
                    this.setQuery({ ...query, status: { $eq: AccountStatusEnum.ARCHIVE } })
                } else if (update.status == AccountStatusEnum.ARCHIVE) {
                    this.setQuery({ ...query, status: { $ne: AccountStatusEnum.ARCHIVE } })
                }

                if (!update.status && query.paranoid != false) {
                    this.setQuery({ ...query, status: { $ne: AccountStatusEnum.ARCHIVE } })
                }

                this.setUpdate({
                    ...this.getUpdate(),
                    ...(update.status ? { changeStatusAt: new Date } : {})
                })

            })
            userSchema.pre(['deleteOne', 'deleteMany', 'findOneAndDelete'], function () {
                const query = this.getFilter()


                if (!query.force) {
                    this.setQuery({ ...query, status: { $eq: AccountStatusEnum.ARCHIVE } })
                }



            })

            userSchema.pre('insertMany', function (docs: HUser) {

            })

            return schema
        },
    }
])