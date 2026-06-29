using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Orders.Commands;

public record UpdateOrderStatusCommand(int Id, OrderStatus Status) : IRequest<bool>;

public class UpdateOrderStatusCommandHandler(IRepository<Order> orderRepo, IUnitOfWork uow)
    : IRequestHandler<UpdateOrderStatusCommand, bool>
{
    public async Task<bool> Handle(UpdateOrderStatusCommand request, CancellationToken ct)
    {
        var order = await orderRepo.GetByIdAsync(request.Id, ct)
            ?? throw new NotFoundException(nameof(Order), request.Id);
        order.Status = request.Status;
        order.UpdatedAt = DateTime.UtcNow;
        await orderRepo.UpdateAsync(order, ct);
        await uow.SaveChangesAsync(ct);
        return true;
    }
}
