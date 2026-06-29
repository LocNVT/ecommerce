using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Cart.Commands;

public record UpdateCartItemCommand(int UserId, int CartItemId, int Quantity) : IRequest<bool>;

public class UpdateCartItemCommandHandler(IRepository<ShoppingCart> cartRepo, IUnitOfWork uow)
    : IRequestHandler<UpdateCartItemCommand, bool>
{
    public async Task<bool> Handle(UpdateCartItemCommand request, CancellationToken ct)
    {
        var cart = await cartRepo.Query()
            .Include(c => c.Items)
            .FirstOrDefaultAsync(c => c.UserId == request.UserId, ct)
            ?? throw new NotFoundException(nameof(ShoppingCart), request.UserId);

        var item = cart.Items.FirstOrDefault(i => i.Id == request.CartItemId)
            ?? throw new NotFoundException(nameof(CartItem), request.CartItemId);

        if (request.Quantity <= 0)
            cart.Items.Remove(item);
        else
            item.Quantity = request.Quantity;

        await cartRepo.UpdateAsync(cart, ct);
        await uow.SaveChangesAsync(ct);
        return true;
    }
}
