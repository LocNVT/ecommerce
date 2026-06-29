using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Orders.Commands;

public record PlaceOrderCommand(
    int UserId,
    string FirstName, string LastName, string Email, string Phone,
    string Address, string City, string State, string ZipCode, string Country,
    string? Notes,
    List<OrderItemRequest> Items) : IRequest<int>;

public record OrderItemRequest(int ProductId, int Quantity);

public class PlaceOrderCommandHandler(
    IRepository<Order> orderRepo,
    IRepository<Product> productRepo,
    IRepository<Inventory> inventoryRepo,
    IRepository<ShoppingCart> cartRepo,
    IUnitOfWork uow)
    : IRequestHandler<PlaceOrderCommand, int>
{
    public async Task<int> Handle(PlaceOrderCommand request, CancellationToken ct)
    {
        var productIds = request.Items.Select(i => i.ProductId).ToList();
        var products = await productRepo.Query()
            .Include(p => p.Images)
            .Include(p => p.Inventory)
            .Where(p => productIds.Contains(p.Id))
            .ToListAsync(ct);

        var orderItems = new List<OrderItem>();
        decimal subTotal = 0;

        foreach (var item in request.Items)
        {
            var product = products.FirstOrDefault(p => p.Id == item.ProductId)
                ?? throw new NotFoundException(nameof(Product), item.ProductId);

            if (product.Inventory == null || product.Inventory.AvailableQuantity < item.Quantity)
                throw new AppException($"Insufficient stock for product: {product.Name}");

            var unitPrice = product.DiscountPrice ?? product.Price;
            var lineTotal = unitPrice * item.Quantity;
            subTotal += lineTotal;

            product.Inventory.Quantity -= item.Quantity;
            await inventoryRepo.UpdateAsync(product.Inventory, ct);

            orderItems.Add(new OrderItem
            {
                ProductId = product.Id,
                ProductName = product.Name,
                ProductSku = product.Sku,
                ProductImageUrl = product.Images.FirstOrDefault(i => i.IsMain)?.ImageUrl,
                UnitPrice = unitPrice,
                Quantity = item.Quantity,
                TotalPrice = lineTotal
            });
        }

        const decimal taxRate = 0.08m;
        const decimal shippingAmount = 9.99m;
        var taxAmount = Math.Round(subTotal * taxRate, 2);
        var total = subTotal + taxAmount + shippingAmount;

        var order = new Order
        {
            OrderNumber = $"ORD-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..6].ToUpper()}",
            UserId = request.UserId,
            SubTotal = subTotal,
            TaxAmount = taxAmount,
            ShippingAmount = shippingAmount,
            TotalAmount = total,
            Notes = request.Notes,
            ShippingFirstName = request.FirstName,
            ShippingLastName = request.LastName,
            ShippingEmail = request.Email,
            ShippingPhone = request.Phone,
            ShippingAddress = request.Address,
            ShippingCity = request.City,
            ShippingState = request.State,
            ShippingZipCode = request.ZipCode,
            ShippingCountry = request.Country,
            Items = orderItems
        };

        await orderRepo.AddAsync(order, ct);
        await uow.SaveChangesAsync(ct);

        // Clear cart
        var cart = await cartRepo.Query()
            .Include(c => c.Items)
            .FirstOrDefaultAsync(c => c.UserId == request.UserId, ct);
        if (cart != null)
        {
            cart.Items.Clear();
            await cartRepo.UpdateAsync(cart, ct);
            await uow.SaveChangesAsync(ct);
        }

        return order.Id;
    }
}
