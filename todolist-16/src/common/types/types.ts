import { z } from 'zod/v4'

export const fieldErrorSchema = z.object({
  error: z.string(),
  field: z.string()
})

export type FieldError = z.infer<typeof fieldErrorSchema>

export const createBaseResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) => {
  return z.object({
    data: dataSchema,
    resultCode: z.number(),
    messages: z.array(z.string()),
    fieldsErrors: z.array(fieldErrorSchema)
  })
}

export type BaseResponse<T = {}> = {
  data: T
  resultCode: number
  messages: string[]
  fieldsErrors: FieldError[]
}

export type RequestStatus = "idle" | "loading" | "succeeded" | "failed"
