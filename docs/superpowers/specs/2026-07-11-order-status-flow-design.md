# Order status flow — transitions, restock, customer cancel

**Date:** 2026-07-11
**Scope:** Backend (`ECommerce.Domain`, `ECommerce.Application`, `ECommerce.API`) + frontend (`ecommerce-frontend`, orders/admin-orders areas). No changes to payment processing or notifications (out of scope, no infra for it).

## Problem

`PlaceOrderCommand` decrements `Inventory.Quantity` at order time. `UpdateOrderStatusCommand` currently accepts any status value with no transition check and no side effects — an admin can jump `Pending → Delivered` or `Delivered → Pending`, and cancelling an order never restocks inventory, permanently losing stock. Customers have no way to cancel their own order.

## Design

### 1. Domain — `OrderStatusPolicy`

New static class in `ECommerce.Domain` (e.g. `Domain/Policies/OrderStatusPolicy.cs`), the single source of truth for legal transitions:

```
Pending    → Confirmed, Cancelled
Confirmed  → Processing, Cancelled
Processing → Shipped, Cancelled
Shipped    → Delivered
Delivered  → Refunded
Cancelled  → (terminal)
Refunded   → (terminal)
```

Exposes `CanTransition(OrderStatus from, OrderStatus to) : bool` and `AllowedNext(OrderStatus from) : IReadOnlyList<OrderStatus>`.

### 2. Restock helper

A small helper (static method or scoped service, e.g. `OrderRestockService` in `ECommerce.Application/Common`) that, given an `Order` (with `Items`) and `IRepository<Inventory>`, adds each item's `Quantity` back onto the matching product's `Inventory.Quantity`. Used by both cancel paths so restock logic lives in one place.

### 3. `UpdateOrderStatusCommand` (admin path)

- Before applying, call `OrderStatusPolicy.CanTransition(order.Status, request.Status)`. If false, throw `AppException` with a clear message ("Cannot transition from {from} to {to}") → surfaces as a 400 via existing exception middleware.
- If the target status is `Cancelled`, run the restock helper before saving.

### 4. `CancelOrderCommand` (new, customer path)

- `CancelOrderCommand(int OrderId, int UserId) : IRequest<bool>`.
- Load the order; verify `order.UserId == request.UserId` (else `NotFoundException` — don't leak existence of other users' orders); verify `order.Status == Pending` (else `AppException`, "Only pending orders can be cancelled").
- Run the restock helper, set `Status = Cancelled`, save.
- New endpoint: `POST /api/orders/{id}/cancel`, `[Authorize]` (any authenticated user; the command itself enforces ownership).

### 5. Admin UI (`admin-orders.component.ts`)

Replace the free-form status `mat-select` with action buttons derived from `OrderStatusPolicy.AllowedNext` (mirrored as a small frontend map, since the frontend doesn't share backend code): given the order's current status, render one button per allowed next status (e.g. Pending → "Confirm" + "Cancel" buttons). Clicking calls the existing `PATCH /status` endpoint. A transition rejected by the backend surfaces via the existing error-snackbar path.

### 6. Customer UI (`orders.component.ts`, `order-detail.component.ts`)

When an order's status is `Pending`, show a "Cancel order" button. Clicking asks for confirmation (browser `confirm()`, consistent with existing admin delete-confirm pattern), then calls the new `orderService.cancelOrder(id)`, then refreshes the order(s) in view.

### 7. Frontend service + i18n

- `order.service.ts`: add `cancelOrder(id: number)` calling `POST /orders/{id}/cancel`.
- Add EN/VI keys for: admin action buttons (confirm/process/ship/deliver/cancel — reuse `orderStatus.*` labels where possible for the target-state name), customer cancel button + confirm dialog text, and error messages for invalid transitions.

## Out of scope

- Email/push notifications on status change (no infrastructure exists for this).
- Payment gateway integration / refund processing beyond flipping status to `Refunded`.
- Changing `PlaceOrderCommand`'s at-order-time stock decrement behavior.

## Success criteria

- Backend rejects illegal transitions (e.g. `Pending → Delivered`) with a clear error; allows legal ones.
- Cancelling an order (by admin or by the customer while Pending) restocks inventory — verified by checking `Inventory.Quantity` before/after via the API.
- Customers can cancel their own Pending orders only; cannot cancel other users' orders or their own non-Pending orders.
- Admin orders page shows contextual action buttons instead of a free dropdown.
- Verified end-to-end in the browser: place an order, confirm stock decreases, cancel it, confirm stock is restored and status shows Cancelled (localized in both EN and VI).
