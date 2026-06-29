using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Auth.Commands;

public record RefreshTokenCommand(string RefreshToken) : IRequest<AuthResult>;

public class RefreshTokenCommandHandler(
    IRepository<RefreshToken> tokenRepo,
    IRepository<User> userRepo,
    IUnitOfWork uow,
    IJwtService jwtService)
    : IRequestHandler<RefreshTokenCommand, AuthResult>
{
    public async Task<AuthResult> Handle(RefreshTokenCommand request, CancellationToken ct)
    {
        var token = await tokenRepo.FindOneAsync(
            t => t.Token == request.RefreshToken && !t.IsRevoked, ct)
            ?? throw new UnauthorizedException("Invalid refresh token.");

        if (token.ExpiresAt < DateTime.UtcNow)
            throw new UnauthorizedException("Refresh token expired.");

        var user = await userRepo.GetByIdAsync(token.UserId, ct)
            ?? throw new UnauthorizedException("User not found.");

        var newAccessToken = jwtService.GenerateAccessToken(user);
        var newRefreshTokenValue = jwtService.GenerateRefreshToken();

        token.IsRevoked = true;
        token.ReplacedByToken = newRefreshTokenValue;
        await tokenRepo.UpdateAsync(token, ct);

        var newRefreshToken = new RefreshToken
        {
            UserId = user.Id,
            Token = newRefreshTokenValue,
            ExpiresAt = DateTime.UtcNow.AddDays(30)
        };
        await tokenRepo.AddAsync(newRefreshToken, ct);
        await uow.SaveChangesAsync(ct);

        return new AuthResult(newAccessToken, newRefreshTokenValue,
            new UserDto(user.Id, user.FirstName, user.LastName, user.Email, user.Role.ToString()));
    }
}
