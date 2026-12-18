import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import crypto from "node:crypto";

import bcrypt from 'bcrypt'





@Injectable()
export class SecurityService {
    private IV_LENGTH!: number
    private ENC_KEY!: string
    constructor(private configService: ConfigService) {
        this.ENC_KEY = this.configService.get<string>('ENC_KEY') as string
        this.IV_LENGTH = Number(this.configService.get<string>('IV_LENGTH') as string)
    }

    async encryption(plaintext: string): Promise<string> {
        const iv = crypto.randomBytes(this.IV_LENGTH);
        const cipher = crypto.createCipheriv("aes-256-cbc", this.ENC_KEY, iv);
        let encryptedData = cipher.update(plaintext, "utf-8", "hex");
        encryptedData += cipher.final("hex");
        return `${iv}::${encryptedData}`;
    };

    async decryption(encryptedData: string): Promise<string> {
        const [iv, encryptedText] = encryptedData.split("::") as [string | Buffer, string];
        const binaryLikeIv = Buffer.from(iv as string, "hex");
        const decipher = crypto.createDecipheriv('aes-256-cbc', this.ENC_KEY, binaryLikeIv);

        let decryptedData = decipher.update(encryptedText, 'hex', 'utf8');
        decryptedData += decipher.final('utf-8');

        return decryptedData;
    }

    async hash(plainText: string, salt_round: number = 12, minor: 'a' | 'b' = 'b'): Promise<string> {
        const saltSignature = await bcrypt.genSalt(salt_round, minor)
        const cipherText = await bcrypt.hash(plainText, saltSignature)
        return cipherText
    }

    async compare(plainText: string, cipherText: string): Promise<boolean> {
        const match = await bcrypt.compare(plainText, cipherText)
        return match
    }
}