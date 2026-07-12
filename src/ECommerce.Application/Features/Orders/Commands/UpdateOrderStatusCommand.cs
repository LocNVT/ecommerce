using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Services;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using ECommerce.Domain.Interfaces;
using ECommerce.Domain.Policies;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Orders.Commands;

public record UpdateOrderStatusCommand(int Id, OrderStatus Status) : IRequest<bool>;

public class UpdateOrderStatusCommandHandler(
    IRepository<Order> orderRepo, IRepository<Inventory> inventoryRepo, IUnitOfWork uow)
    : IRequestHandler<UpdateOrderStatusCommand, bool>
{
    public async Task<bool> Handle(UpdateOrderStatusCommand request, CancellationToken ct)
    {
        var order = await orderRepo.Query()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == request.Id, ct)
            ?? throw new NotFoundException(nameof(Order), request.Id);

        if (!OrderStatusPolicy.CanTransition(order.Status, request.Status))
            throw new ConflictException($"Cannot transition order from {order.Status} to {request.Status}.");

        if (request.Status == OrderStatus.Cancelled)
            await OrderRestockService.RestockAsync(order, inventoryRepo, ct);

        order.Status = request.Status;
        order.UpdatedAt = DateTime.UtcNow;
        await orderRepo.UpdateAsync(order, ct);
        await uow.SaveChangesAsync(ct);
        return true;
    }
}
