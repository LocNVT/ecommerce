using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Orders.Queries;

public record GetOrderByIdQuery(int Id, int? UserId = null) : IRequest<OrderDetailDto>;

public record OrderDetailDto(
    int Id, string OrderNumber, OrderStatus Status,
    decimal SubTotal, decimal TaxAmount, decimal ShippingAmount,
    decimal DiscountAmount, decimal TotalAmount,
    string? Notes,
    ShippingAddressDto ShippingAddress,
    List<OrderItemDto> Items,
    DateTime CreatedAt);

public record ShippingAddressDto(
    string FirstName, string LastName, string Email, string Phone,
    string Address, string City, string State, string ZipCode, string Country);

public record OrderItemDto(
    int Id, int ProductId, string ProductName, string ProductSku,
    string? ProductImageUrl, decimal UnitPrice, int Quantity, decimal TotalPrice);

public class GetOrderByIdQueryHandler(IRepository<Order> orderRepo)
    : IRequestHandler<GetOrderByIdQuery, OrderDetailDto>
{
    public async Task<OrderDetailDto> Handle(GetOrderByIdQuery request, CancellationToken ct)
    {
        var query = orderRepo.Query()
            .Include(o => o.Items)
            .AsNoTracking();

        var order = await query.FirstOrDefaultAsync(
            o => o.Id == request.Id && (request.UserId == null || o.UserId == request.UserId), ct)
            ?? throw new NotFoundException(nameof(Order), request.Id);

        return new OrderDetailDto(
            order.Id, order.OrderNumber, order.Status,
            order.SubTotal, order.TaxAmount, order.ShippingAmount,
            order.DiscountAmount, order.TotalAmount, order.Notes,
            new ShippingAddressDto(
                order.ShippingFirstName, order.ShippingLastName,
                order.ShippingEmail, order.ShippingPhone,
                order.ShippingAddress, order.ShippingCity,
                order.ShippingState, order.ShippingZipCode, order.ShippingCountry),
            order.Items.Select(i => new OrderItemDto(
                i.Id, i.ProductId, i.ProductName, i.ProductSku,
                i.ProductImageUrl, i.UnitPrice, i.Quantity, i.TotalPrice)).ToList(),
            order.CreatedAt);
    }
}
