using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Cart.Commands;

public record RemoveCartItemCommand(int UserId, int CartItemId) : IRequest<bool>;

public class RemoveCartItemCommandHandler(IRepository<ShoppingCart> cartRepo, IUnitOfWork uow)
    : IRequestHandler<RemoveCartItemCommand, bool>
{
    public async Task<bool> Handle(RemoveCartItemCommand request, CancellationToken ct)
    {
        var cart = await cartRepo.Query()
            .Include(c => c.Items)
            .FirstOrDefaultAsync(c => c.UserId == request.UserId, ct)
            ?? throw new NotFoundException(nameof(ShoppingCart), request.UserId);

        var item = cart.Items.FirstOrDefault(i => i.Id == request.CartItemId)
            ?? throw new NotFoundException(nameof(CartItem), request.CartItemId);

        cart.Items.Remove(item);
        await cartRepo.UpdateAsync(cart, ct);
        await uow.SaveChangesAsync(ct);
        return true;
    }
}
