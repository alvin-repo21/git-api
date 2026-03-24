import { z } from 'zod'

// Every event in the system must extend this shape.
// @payezy/contracts validation rejects events missing tenantId or branchId.
export const BaseEventSchema = z.object({
  eventId: z.string().uuid(),
  tenantId: z.string().uuid(),
  branchId: z.string().uuid(),
  occurredAt: z.string().datetime(),
  version: z.string().default('1.0'),
})

export type BaseEvent = z.infer<typeof BaseEventSchema>
