using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.Features.Cart.Commands;
using ECommerce.Application.Features.Cart.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[Authorize]
public class CartController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetCart(
        [FromServices] ICurrentUserService currentUser,
        CancellationToken ct)
        => OkResponse(await Mediator.Send(new GetCartQuery(currentUser.UserId!.Value), ct));

    [HttpPost("items")]
    public async Task<IActionResult> AddItem(
        [FromBody] AddItemRequest request,
        [FromServices] ICurrentUserService currentUser,
        CancellationToken ct)
        => OkResponse(await Mediator.Send(
            new AddToCartCommand(currentUser.UserId!.Value, request.ProductId, request.Quantity), ct));

    [HttpPut("items/{cartItemId:int}")]
    public async Task<IActionResult> UpdateItem(
        int cartItemId, [FromBody] UpdateItemRequest request,
        [FromServices] ICurrentUserService currentUser,
        CancellationToken ct)
        => OkResponse(await Mediator.Send(
            new UpdateCartItemCommand(currentUser.UserId!.Value, cartItemId, request.Quantity), ct));

    [HttpDelete("items/{cartItemId:int}")]
    public async Task<IActionResult> RemoveItem(
        int cartItemId,
        [FromServices] ICurrentUserService currentUser,
        CancellationToken ct)
        => OkResponse(await Mediator.Send(
            new RemoveCartItemCommand(currentUser.UserId!.Value, cartItemId), ct));
}

public record AddItemRequest(int ProductId, int Quantity);
public record UpdateItemRequest(int Quantity);
