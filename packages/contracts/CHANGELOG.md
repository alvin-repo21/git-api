# @payezy/contracts — Changelog

All notable changes to `@payezy/contracts` are recorded here.
This package is the type contract between `payezy-backend` and `payezy-frontend`.

**Version bump policy**

| Change type                                 | Version segment |
| ------------------------------------------- | --------------- |
| New export added (backwards-compatible)     | `patch`         |
| Existing field made optional                | `patch`         |
| New required field added to existing schema | `minor`         |
| Field removed, renamed, or type narrowed    | 🔴 **major**    |
| Enum value removed                          | 🔴 **major**    |

> 🔴 **BREAKING** flags below signal to the frontend team that a type update is required before upgrading.

---

## [0.0.1] — 2026-03-09

### Added

**Types** (`@payezy/contracts` root)

- `UuidSchema` — branded UUID string
- `TenantContextSchema` / `TenantContext` — JWT context shape for request decorators
- `ApiSuccessSchema<T>` — generic success envelope factory
- `ApiErrorSchema` / `ApiError` — structured error response matching `PayEzyExceptionFilter` output
- `PaginationQuerySchema` / `PaginationQuery` — page + limit query params with coercion
- `PaginatedResponseSchema<T>` / `PaginatedResponse<T>` — paginated list wrapper

**Recruit schemas** (`@payezy/contracts/schemas/recruit`)

Enums: `JobStatus`, `JobType`, `ApplicationStatus`, `CandidateSource`, `InterviewType`, `InterviewStatus`, `OfferStatus`

Schema pairs (Create / Update / Response):

- `JobPosting` — salary stored as `string` to prevent IEEE 754 float errors
- `Candidate` — includes `cvS3Key` (S3 reference, never raw URL)
- `Application` — joins candidate ↔ job posting
- `InterviewSchedule` — typed by `InterviewType`, carries `interviewerIds[]`
- `OfferLetter` — salary as `string`, triggers `recruit.offer.accepted` on acceptance

**Permissions** (`@payezy/contracts/permissions`)

- `RECRUIT_PERMISSIONS` — 22-key `as const` object covering job postings, candidates, applications, interviews, and offer letters
- `RecruitPermission` — union type of all permission string values

**Events** (`@payezy/contracts/events`)

- `BaseEventSchema` / `BaseEvent` — `{ eventId, tenantId, branchId, occurredAt, version }` required on every event
- `JobPostingCreatedEvent`, `JobPostingPublishedEvent`, `JobPostingClosedEvent`
- `ApplicationReceivedEvent`, `ApplicationStatusChangedEvent`
- `InterviewScheduledEvent`
- `OfferAcceptedEvent` — consumed by `onboard-service` to create onboarding cases
- `RecruitEventSchema` — `z.discriminatedUnion` on `type`; exhaustive switch narrows to exact event shape

**Entry points**

| Import                              | Contents                                    |
| ----------------------------------- | ------------------------------------------- |
| `@payezy/contracts`                 | Everything                                  |
| `@payezy/contracts/events`          | Base + all recruit events                   |
| `@payezy/contracts/schemas/recruit` | Enums + domain schema pairs                 |
| `@payezy/contracts/permissions`     | `RECRUIT_PERMISSIONS` + `RecruitPermission` |

### Breaking changes

None — initial release.
