using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Services;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Orders.Commands;

public record CancelOrderCommand(int OrderId, int UserId) : IRequest<bool>;

public class CancelOrderCommandHandler(
    IRepository<Order> orderRepo, IRepository<Inventory> inventoryRepo, IUnitOfWork uow)
    : IRequestHandler<CancelOrderCommand, bool>
{
    public async Task<bool> Handle(CancelOrderCommand request, CancellationToken ct)
    {
        var order = await orderRepo.Query()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == request.OrderId && o.UserId == request.UserId, ct)
            ?? throw new NotFoundException(nameof(Order), request.OrderId);

        if (order.Status != OrderStatus.Pending)
            throw new ConflictException("Only pending orders can be cancelled.");

        await OrderRestockService.RestockAsync(order, inventoryRepo, ct);

        order.Status = OrderStatus.Cancelled;
        order.UpdatedAt = DateTime.UtcNow;
        await orderRepo.UpdateAsync(order, ct);
        await uow.SaveChangesAsync(ct);
        return true;
    }
}
