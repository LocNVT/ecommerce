using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Cart.Queries;

public record GetCartQuery(int UserId) : IRequest<CartDto>;

public record CartDto(int Id, int UserId, List<CartItemDto> Items, decimal SubTotal);

public record CartItemDto(
    int Id, int ProductId, string ProductName, string ProductSku,
    string? ProductImageUrl, decimal UnitPrice, decimal? DiscountPrice,
    int Quantity, decimal LineTotal, int StockQuantity);

public class GetCartQueryHandler(IRepository<ShoppingCart> cartRepo)
    : IRequestHandler<GetCartQuery, CartDto>
{
    public async Task<CartDto> Handle(GetCartQuery request, CancellationToken ct)
    {
        var cart = await cartRepo.Query()
            .Include(c => c.Items)
                .ThenInclude(i => i.Product)
                    .ThenInclude(p => p.Images)
            .Include(c => c.Items)
                .ThenInclude(i => i.Product)
                    .ThenInclude(p => p.Inventory)
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.UserId == request.UserId, ct);

        if (cart == null) return new CartDto(0, request.UserId, new(), 0);

        var items = cart.Items.Select(i =>
        {
            var price = i.Product.DiscountPrice ?? i.Product.Price;
            return new CartItemDto(
                i.Id, i.ProductId, i.Product.Name, i.Product.Sku,
                i.Product.Images.FirstOrDefault(img => img.IsMain)?.ImageUrl,
                i.Product.Price, i.Product.DiscountPrice,
                i.Quantity, price * i.Quantity,
                i.Product.Inventory?.AvailableQuantity ?? 0);
        }).ToList();

        var subTotal = items.Sum(i => i.LineTotal);
        return new CartDto(cart.Id, request.UserId, items, subTotal);
    }
}
