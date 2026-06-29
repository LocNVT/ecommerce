using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Cart.Commands;

public record AddToCartCommand(int UserId, int ProductId, int Quantity) : IRequest<bool>;

public class AddToCartCommandHandler(
    IRepository<ShoppingCart> cartRepo,
    IRepository<Product> productRepo,
    IUnitOfWork uow)
    : IRequestHandler<AddToCartCommand, bool>
{
    public async Task<bool> Handle(AddToCartCommand request, CancellationToken ct)
    {
        var product = await productRepo.Query()
            .Include(p => p.Inventory)
            .FirstOrDefaultAsync(p => p.Id == request.ProductId, ct)
            ?? throw new NotFoundException(nameof(Product), request.ProductId);

        if (product.Inventory == null || product.Inventory.AvailableQuantity < request.Quantity)
            throw new AppException("Insufficient stock.");

        var cart = await cartRepo.Query()
            .Include(c => c.Items)
            .FirstOrDefaultAsync(c => c.UserId == request.UserId, ct);

        if (cart == null)
        {
            cart = new ShoppingCart { UserId = request.UserId };
            await cartRepo.AddAsync(cart, ct);
            await uow.SaveChangesAsync(ct);
        }

        var existingItem = cart.Items.FirstOrDefault(i => i.ProductId == request.ProductId);
        if (existingItem != null)
            existingItem.Quantity += request.Quantity;
        else
            cart.Items.Add(new CartItem { CartId = cart.Id, ProductId = request.ProductId, Quantity = request.Quantity });

        await cartRepo.UpdateAsync(cart, ct);
        await uow.SaveChangesAsync(ct);
        return true;
    }
}
