import { z } from 'zod/v4'

export const loginSchema = z.object({
   email: z.email({ error: 'Incorrect email address' }),
   password: z.string().min(1, { error: 'Password is required' }),
   rememberMe: z.boolean(),
})

export type LoginInputs = z.infer<typeof loginSchema>