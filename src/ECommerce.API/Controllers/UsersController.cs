using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.Features.Users.Commands;
using ECommerce.Application.Features.Users.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[Authorize]
public class UsersController : BaseController
{
    /// <summary>Get all users (Admin only)</summary>
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetUsers(
        [FromQuery] string? search,
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
        => OkResponse(await Mediator.Send(new GetUsersQuery(search, page, pageSize), ct));

    /// <summary>Update profile</summary>
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile(
        [FromBody] UpdateProfileRequest request,
        [FromServices] ICurrentUserService currentUser,
        CancellationToken ct)
    {
        var command = new UpdateProfileCommand(currentUser.UserId!.Value, request.FirstName, request.LastName, request.PhoneNumber);
        return OkResponse(await Mediator.Send(command, ct));
    }

    /// <summary>Get addresses</summary>
    [HttpGet("addresses")]
    public async Task<IActionResult> GetAddresses(
        [FromServices] ICurrentUserService currentUser,
        CancellationToken ct)
        => OkResponse(await Mediator.Send(new GetAddressesQuery(currentUser.UserId!.Value), ct));

    /// <summary>Add address</summary>
    [HttpPost("addresses")]
    public async Task<IActionResult> AddAddress(
        [FromBody] AddAddressRequest request,
        [FromServices] ICurrentUserService currentUser,
        CancellationToken ct)
    {
        var command = new AddAddressCommand(currentUser.UserId!.Value, request.Label, request.FirstName, request.LastName,
            request.Phone, request.Street, request.City, request.State, request.ZipCode, request.Country, request.IsDefault);
        return CreatedResponse(await Mediator.Send(command, ct));
    }
}

public record UpdateProfileRequest(string FirstName, string LastName, string PhoneNumber);
public record AddAddressRequest(string Label, string FirstName, string LastName,
    string Phone, string Street, string City, string State, string ZipCode, string Country, bool IsDefault);
