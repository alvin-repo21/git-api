import { z } from 'zod'

// ── Primitives ────────────────────────────────────────────────────────────────

export const UuidSchema = z.string().uuid()

// ── Tenant context ────────────────────────────────────────────────────────────
// Mirrors the JWT payload subset extracted by JwtGuard in @payezy/auth.
// Used as the shape of the @Tenant() param decorator value.

export const TenantContextSchema = z.object({
  tenantId: z.string().uuid(),
  branchId: z.string().uuid(),
  userId: z.string().uuid(),
  role: z.string(),
  isCompanyAdmin: z.boolean(),
})

export type TenantContext = z.infer<typeof TenantContextSchema>

// ── API response shapes ───────────────────────────────────────────────────────
// Factory functions — call with a Zod schema to get a typed success wrapper.

export const ApiSuccessSchema = <T extends z.ZodTypeAny>(
  dataSchema: T,
): z.ZodObject<{ success: z.ZodLiteral<true>; data: T }> =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
  })

// Standard structured error — matches PayEzyExceptionFilter output.
export const ApiErrorSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
  meta: z.object({
    correlationId: z.string(),
    tenantId: z.string(),
    timestamp: z.string().datetime(),
    path: z.string(),
  }),
})

export type ApiError = z.infer<typeof ApiErrorSchema>
