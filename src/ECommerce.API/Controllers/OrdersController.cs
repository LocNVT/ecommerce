using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.Features.Orders.Commands;
using ECommerce.Application.Features.Orders.Queries;
using ECommerce.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[Authorize]
public class OrdersController : BaseController
{
    /// <summary>Get orders (Admin sees all, Customer sees own)</summary>
    [HttpGet]
    public async Task<IActionResult> GetOrders(
        [FromQuery] OrderStatus? status,
        [FromQuery] int page = 1, [FromQuery] int pageSize = 10,
        [FromServices] ICurrentUserService currentUser = null!,
        CancellationToken ct = default)
    {
        var userId = currentUser.IsAdmin ? null : currentUser.UserId;
        return OkResponse(await Mediator.Send(new GetOrdersQuery(userId, status, page, pageSize), ct));
    }

    /// <summary>Get order by ID</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetOrder(
        int id,
        [FromServices] ICurrentUserService currentUser,
        CancellationToken ct)
    {
        var userId = currentUser.IsAdmin ? null : currentUser.UserId;
        return OkResponse(await Mediator.Send(new GetOrderByIdQuery(id, userId), ct));
    }

    /// <summary>Place a new order</summary>
    [HttpPost]
    public async Task<IActionResult> PlaceOrder(
        [FromBody] PlaceOrderRequest request,
        [FromServices] ICurrentUserService currentUser,
        CancellationToken ct)
    {
        var command = new PlaceOrderCommand(
            currentUser.UserId!.Value,
            request.FirstName, request.LastName, request.Email, request.Phone,
            request.Address, request.City, request.State, request.ZipCode, request.Country,
            request.Notes, request.Items.Select(i => new OrderItemRequest(i.ProductId, i.Quantity)).ToList());
        return CreatedResponse(await Mediator.Send(command, ct));
    }

    /// <summary>Update order status (Admin only)</summary>
    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateStatusRequest request, CancellationToken ct)
        => OkResponse(await Mediator.Send(new UpdateOrderStatusCommand(id, request.Status), ct));

    /// <summary>Cancel own pending order</summary>
    [HttpPost("{id:int}/cancel")]
    public async Task<IActionResult> CancelOrder(
        int id,
        [FromServices] ICurrentUserService currentUser,
        CancellationToken ct)
        => OkResponse(await Mediator.Send(new CancelOrderCommand(id, currentUser.UserId!.Value), ct));
}

public record PlaceOrderRequest(
    string FirstName, string LastName, string Email, string Phone,
    string Address, string City, string State, string ZipCode, string Country,
    string? Notes, List<OrderItemRequestDto> Items);

public record OrderItemRequestDto(int ProductId, int Quantity);

public record UpdateStatusRequest(OrderStatus Status);
