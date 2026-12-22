# Members API

Endpoint inventory generated from the route registrations in the Go backend
(`meta/scripts/gen_api_md.py`). Request/response schemas are documented per endpoint as they are reviewed;
see the handler named in each row for the authoritative contract.

## Authentication
Authenticated endpoints require `Authorization: Bearer <token>`.

## Endpoints

| Method | Path | Auth | Rate limit | Handler |
|---|---|---|---|---|
| GET | `/api/v1/admin/admins` | yes (role-restricted) | 100/min anon, 1000/min authed | `adminHandler.GetAdmins` |
| POST | `/api/v1/admin/admins` | yes (role-restricted) | 100/min anon, 1000/min authed | `adminHandler.CreateAdmin` |
| PUT | `/api/v1/admin/admins/:id` | yes (role-restricted) | 100/min anon, 1000/min authed | `adminHandler.UpdateAdmin` |
| DELETE | `/api/v1/admin/admins/:id` | yes (role-restricted) | 100/min anon, 1000/min authed | `adminHandler.DeleteAdmin` |
| GET | `/api/v1/admin/dashboard` | yes (role-restricted) | 100/min anon, 1000/min authed | `adminHandler.DashboardStats` |
| GET | `/api/v1/auth/google` | no | 5/min | `authHandler.GoogleLogin` |
| GET | `/api/v1/auth/google/callback` | no | 5/min | `authHandler.GoogleCallback` |
| POST | `/api/v1/auth/login` | no | 5/min | `authHandler.Login` |
| POST | `/api/v1/auth/logout` | yes | 100/min anon, 1000/min authed | `authHandler.Logout` |
| GET | `/api/v1/auth/me` | yes | 100/min anon, 1000/min authed | `authHandler.Me` |
| POST | `/api/v1/auth/register` | no | 5/min | `authHandler.Register` |
| GET | `/api/v1/invoices` | yes (role-restricted) | 100/min anon, 1000/min authed | `invoiceHandler.GetInvoices` |
| POST | `/api/v1/invoices` | yes (role-restricted) | 100/min anon, 1000/min authed | `invoiceHandler.CreateInvoice` |
| GET | `/api/v1/invoices/:id` | yes (role-restricted) | 100/min anon, 1000/min authed | `invoiceHandler.GetInvoice` |
| PUT | `/api/v1/invoices/:id` | yes (role-restricted) | 100/min anon, 1000/min authed | `invoiceHandler.UpdateInvoice` |
| DELETE | `/api/v1/invoices/:id` | yes (role-restricted) | 100/min anon, 1000/min authed | `invoiceHandler.DeleteInvoice` |
| POST | `/api/v1/invoices/:id/pay` | yes (role-restricted) | 100/min anon, 1000/min authed | `invoiceHandler.RecordPayment` |
| GET | `/api/v1/invoices/member` | yes (role-restricted) | 100/min anon, 1000/min authed | `invoiceHandler.GetMemberInvoices` |
| GET | `/api/v1/members` | yes (role-restricted) | 100/min anon, 1000/min authed | `memberHandler.GetMembers` |
| POST | `/api/v1/members` | yes (role-restricted) | 100/min anon, 1000/min authed | `memberHandler.CreateMember` |
| GET | `/api/v1/members/:id` | yes (role-restricted) | 100/min anon, 1000/min authed | `memberHandler.GetMember` |
| PUT | `/api/v1/members/:id` | yes (role-restricted) | 100/min anon, 1000/min authed | `memberHandler.UpdateMember` |
| DELETE | `/api/v1/members/:id` | yes (role-restricted) | 100/min anon, 1000/min authed | `memberHandler.DeleteMember` |
| GET | `/api/v1/members/:id/card` | yes (role-restricted) | 100/min anon, 1000/min authed | `memberHandler.GetMemberCard` |
| GET | `/api/v1/stores` | yes (role-restricted) | 100/min anon, 1000/min authed | `storeHandler.GetStores` |
| POST | `/api/v1/stores` | yes (role-restricted) | 100/min anon, 1000/min authed | `storeHandler.CreateStore` |
| PUT | `/api/v1/stores/:id` | yes (role-restricted) | 100/min anon, 1000/min authed | `storeHandler.UpdateStore` |
| DELETE | `/api/v1/stores/:id` | yes (role-restricted) | 100/min anon, 1000/min authed | `storeHandler.DeleteStore` |
| GET | `/health` | no | 100/min anon, 1000/min authed | `handler.HealthCheck` |

## Errors
Errors are JSON. The target shape (constitution 2.2) is:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [{ "field": "email", "reason": "..." }] } }
```
