
import { z } from 'zod'


export const login = z.strictObject({
    email: z.email(),
    password: z.coerce.number().min(6),
    FCM: z.string().optional()
})