using ECommerce.Application.Common.Models;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Orders.Queries;

public record GetOrdersQuery(
    int? UserId = null,
    OrderStatus? Status = null,
    int Page = 1,
    int PageSize = 10) : IRequest<PagedResult<OrderListDto>>;

public record OrderListDto(
    int Id, string OrderNumber, OrderStatus Status,
    decimal TotalAmount, int ItemCount, DateTime CreatedAt,
    string CustomerName);

public class GetOrdersQueryHandler(IRepository<Order> orderRepo)
    : IRequestHandler<GetOrdersQuery, PagedResult<OrderListDto>>
{
    public async Task<PagedResult<OrderListDto>> Handle(GetOrdersQuery request, CancellationToken ct)
    {
        var query = orderRepo.Query()
            .Include(o => o.User)
            .Include(o => o.Items)
            .AsNoTracking();

        if (request.UserId.HasValue)
            query = query.Where(o => o.UserId == request.UserId);

        if (request.Status.HasValue)
            query = query.Where(o => o.Status == request.Status);

        query = query.OrderByDescending(o => o.CreatedAt);

        var total = await query.CountAsync(ct);
        var items = await query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(o => new OrderListDto(
                o.Id, o.OrderNumber, o.Status, o.TotalAmount,
                o.Items.Count, o.CreatedAt,
                o.User.FirstName + " " + o.User.LastName))
            .ToListAsync(ct);

        return new PagedResult<OrderListDto>
        {
            Items = items, TotalCount = total,
            Page = request.Page, PageSize = request.PageSize
        };
    }
}
