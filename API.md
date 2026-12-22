# Wedding-Invitation API

Endpoint inventory generated from the route registrations in the Go backend
(`meta/scripts/gen_api_md.py`). Request/response schemas are documented per endpoint as they are reviewed;
see the handler named in each row for the authoritative contract.

## Authentication
Authenticated endpoints require `Authorization: Bearer <token>`.

## Endpoints

| Method | Path | Auth | Rate limit | Handler |
|---|---|---|---|---|
| GET | `/api/v1/admin/auth/me` | yes | limited (see middleware) | `handlers.MeHandler` |
| POST | `/api/v1/admin/auth/reset-password` | yes | limited (see middleware) | `handlers.ResetPasswordHandler` |
| GET | `/api/v1/admin/couples` | yes | limited (see middleware) | `handlers.AdminListCouplesHandler` |
| PUT | `/api/v1/admin/couples/:coupleSlug` | yes | limited (see middleware) | `handlers.UpdateCoupleHandler` |
| DELETE | `/api/v1/admin/couples/:coupleSlug` | yes | limited (see middleware) | `handlers.AdminDeleteCoupleHandler` |
| GET | `/api/v1/admin/couples/:coupleSlug/analytics` | yes | limited (see middleware) | `handlers.AnalyticsHandler` |
| POST | `/api/v1/admin/couples/:coupleSlug/gallery` | yes | limited (see middleware) | `handlers.AdminCreateGalleryHandler` |
| PUT | `/api/v1/admin/couples/:coupleSlug/gallery/:id` | yes | limited (see middleware) | `handlers.AdminUpdateGalleryHandler` |
| DELETE | `/api/v1/admin/couples/:coupleSlug/gallery/:id` | yes | limited (see middleware) | `handlers.AdminDeleteGalleryHandler` |
| PUT | `/api/v1/admin/couples/:coupleSlug/gallery/reorder` | yes | limited (see middleware) | `handlers.AdminReorderGalleryHandler` |
| POST | `/api/v1/admin/couples/:coupleSlug/gift` | yes | limited (see middleware) | `handlers.CreateGiftInfoHandler` |
| PUT | `/api/v1/admin/couples/:coupleSlug/gift/:id` | yes | limited (see middleware) | `handlers.UpdateGiftInfoHandler` |
| DELETE | `/api/v1/admin/couples/:coupleSlug/gift/:id` | yes | limited (see middleware) | `handlers.DeleteGiftInfoHandler` |
| GET | `/api/v1/admin/couples/:coupleSlug/guests` | yes | limited (see middleware) | `handlers.AdminListGuestsHandler` |
| POST | `/api/v1/admin/couples/:coupleSlug/guests` | yes | limited (see middleware) | `handlers.AdminCreateGuestHandler` |
| PUT | `/api/v1/admin/couples/:coupleSlug/guests/:id` | yes | limited (see middleware) | `handlers.AdminUpdateGuestHandler` |
| DELETE | `/api/v1/admin/couples/:coupleSlug/guests/:id` | yes | limited (see middleware) | `handlers.AdminDeleteGuestHandler` |
| GET | `/api/v1/admin/couples/:coupleSlug/guests/export` | yes | limited (see middleware) | `handlers.AdminExportGuestsHandler` |
| POST | `/api/v1/admin/couples/:coupleSlug/guests/import` | yes | limited (see middleware) | `handlers.AdminImportGuestsHandler` |
| POST | `/api/v1/admin/couples/:coupleSlug/love-story` | yes | limited (see middleware) | `handlers.CreateLoveStoryEventHandler` |
| PUT | `/api/v1/admin/couples/:coupleSlug/love-story/:id` | yes | limited (see middleware) | `handlers.UpdateLoveStoryEventHandler` |
| DELETE | `/api/v1/admin/couples/:coupleSlug/love-story/:id` | yes | limited (see middleware) | `handlers.DeleteLoveStoryEventHandler` |
| POST | `/api/v1/admin/couples/:coupleSlug/music` | yes | limited (see middleware) | `handlers.AdminCreateMusicHandler` |
| DELETE | `/api/v1/admin/couples/:coupleSlug/music/:id` | yes | limited (see middleware) | `handlers.AdminDeleteMusicHandler` |
| PUT | `/api/v1/admin/couples/:coupleSlug/music/:id/activate` | yes | limited (see middleware) | `handlers.AdminActivateMusicHandler` |
| GET | `/api/v1/admin/couples/:coupleSlug/rsvps` | yes | limited (see middleware) | `handlers.AdminListRSVPsHandler` |
| POST | `/api/v1/admin/couples/:coupleSlug/schedule` | yes | limited (see middleware) | `handlers.CreateScheduleEventHandler` |
| PUT | `/api/v1/admin/couples/:coupleSlug/schedule/:id` | yes | limited (see middleware) | `handlers.UpdateScheduleEventHandler` |
| DELETE | `/api/v1/admin/couples/:coupleSlug/schedule/:id` | yes | limited (see middleware) | `handlers.DeleteScheduleEventHandler` |
| POST | `/api/v1/admin/couples/:coupleSlug/upload` | yes | limited (see middleware) | `handlers.BatchUploadHandler` |
| GET | `/api/v1/admin/couples/:coupleSlug/wishes` | yes | limited (see middleware) | `handlers.AdminListWishesHandler` |
| PUT | `/api/v1/admin/couples/:coupleSlug/wishes/:id` | yes | limited (see middleware) | `handlers.AdminUpdateWishHandler` |
| DELETE | `/api/v1/admin/couples/:coupleSlug/wishes/:id` | yes | limited (see middleware) | `handlers.AdminDeleteWishHandler` |
| GET | `/api/v1/auth/csrf-token` | no | limited (see middleware) | `handlers.CSRFTokenHandler` |
| POST | `/api/v1/auth/login` | no | limited (see middleware) | `handlers.LoginHandler` |
| POST | `/api/v1/auth/logout` | no | limited (see middleware) | `handlers.LogoutHandler` |
| POST | `/api/v1/auth/refresh` | no | limited (see middleware) | `handlers.RefreshHandler` |
| POST | `/api/v1/couples` | no | limited (see middleware) | `handlers.CreateCoupleHandler` |
| GET | `/api/v1/couples/:coupleSlug` | no | limited (see middleware) | `handlers.GetCoupleHandler` |
| GET | `/api/v1/couples/:coupleSlug/countdown` | no | limited (see middleware) | `handlers.GetCountdownHandler` |
| GET | `/api/v1/couples/:coupleSlug/gallery` | no | limited (see middleware) | `handlers.ListGalleryHandler` |
| GET | `/api/v1/couples/:coupleSlug/gift` | no | limited (see middleware) | `handlers.ListGiftHandler` |
| GET | `/api/v1/couples/:coupleSlug/guest/:guestSlug` | no | limited (see middleware) | `handlers.GetGuestBySlugHandler` |
| POST | `/api/v1/couples/:coupleSlug/guest/:guestSlug/open` | no | limited (see middleware) | `handlers.MarkInvitationOpenedHandler` |
| GET | `/api/v1/couples/:coupleSlug/love-story` | no | limited (see middleware) | `handlers.ListLoveStoryHandler` |
| GET | `/api/v1/couples/:coupleSlug/music/active` | no | limited (see middleware) | `handlers.GetActiveMusicHandler` |
| POST | `/api/v1/couples/:coupleSlug/rsvp` | no | limited (see middleware) | `handlers.SubmitRSVPHandler` |
| GET | `/api/v1/couples/:coupleSlug/schedule` | no | limited (see middleware) | `handlers.ListScheduleHandler` |
| GET | `/api/v1/couples/:coupleSlug/wishes` | no | limited (see middleware) | `handlers.ListWishesHandler` |
| POST | `/api/v1/couples/:coupleSlug/wishes` | no | limited (see middleware) | `handlers.SubmitWishHandler` |
| GET | `/api/v1/health` | no | limited (see middleware) | `func` |

## Errors
Errors are JSON. The target shape (constitution 2.2) is:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [{ "field": "email", "reason": "..." }] } }
```
