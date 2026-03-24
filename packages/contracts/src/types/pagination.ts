import { z } from 'zod'

// ── Query params ──────────────────────────────────────────────────────────────
// z.coerce.number() handles the query-string → number coercion that Zod pipes
// perform via ZodValidationPipe before the handler runs.

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export type PaginationQuery = z.infer<typeof PaginationQuerySchema>

// ── Response shape ────────────────────────────────────────────────────────────
// Factory function — call with item schema to get a fully typed paginated body.

export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(
  itemSchema: T,
): z.ZodObject<{
  data: z.ZodArray<T>
  meta: z.ZodObject<{
    total: z.ZodNumber
    page: z.ZodNumber
    limit: z.ZodNumber
    totalPages: z.ZodNumber
  }>
}> =>
  z.object({
    data: z.array(itemSchema),
    meta: z.object({
      total: z.number().int().nonnegative(),
      page: z.number().int().positive(),
      limit: z.number().int().positive(),
      totalPages: z.number().int().nonnegative(),
    }),
  })

// Static TS type — use when the item type is already known as a TypeScript type.
export type PaginatedResponse<T> = {
  data: T[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}
