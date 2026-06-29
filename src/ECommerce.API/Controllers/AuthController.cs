using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.Features.Auth.Commands;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

public class AuthController : BaseController
{
    /// <summary>Register a new customer account</summary>
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterCommand command, CancellationToken ct)
        => CreatedResponse(await Mediator.Send(command, ct));

    /// <summary>Login with email and password</summary>
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginCommand command, CancellationToken ct)
        => OkResponse(await Mediator.Send(command, ct));

    /// <summary>Refresh access token</summary>
    [HttpPost("refresh-token")]
    public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenCommand command, CancellationToken ct)
        => OkResponse(await Mediator.Send(command, ct));

    /// <summary>Change password (requires authentication)</summary>
    [HttpPost("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword(
        [FromBody] ChangePasswordRequest request,
        [FromServices] ICurrentUserService currentUser,
        CancellationToken ct)
    {
        var command = new ChangePasswordCommand(currentUser.UserId!.Value, request.CurrentPassword, request.NewPassword);
        return OkResponse(await Mediator.Send(command, ct));
    }

    /// <summary>Request password reset email</summary>
    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordCommand command, CancellationToken ct)
        => OkResponse(await Mediator.Send(command, ct));

    /// <summary>Reset password with token</summary>
    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordCommand command, CancellationToken ct)
        => OkResponse(await Mediator.Send(command, ct));
}

public record ChangePasswordRequest(string CurrentPassword, string NewPassword);
