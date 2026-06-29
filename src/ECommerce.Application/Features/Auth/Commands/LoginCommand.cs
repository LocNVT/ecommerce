using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Auth.Commands;

public record LoginCommand(string Email, string Password) : IRequest<AuthResult>;

public class LoginCommandHandler(
    IRepository<User> userRepo,
    IRepository<RefreshToken> tokenRepo,
    IUnitOfWork uow,
    IPasswordService passwordService,
    IJwtService jwtService)
    : IRequestHandler<LoginCommand, AuthResult>
{
    public async Task<AuthResult> Handle(LoginCommand request, CancellationToken ct)
    {
        var user = await userRepo.FindOneAsync(u => u.Email == request.Email.ToLower(), ct)
            ?? throw new UnauthorizedException("Invalid email or password.");

        if (!passwordService.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedException("Invalid email or password.");

        if (!user.IsActive) throw new UnauthorizedException("Account is disabled.");

        var accessToken = jwtService.GenerateAccessToken(user);
        var refreshTokenValue = jwtService.GenerateRefreshToken();

        var refreshToken = new RefreshToken
        {
            UserId = user.Id,
            Token = refreshTokenValue,
            ExpiresAt = DateTime.UtcNow.AddDays(30)
        };
        await tokenRepo.AddAsync(refreshToken, ct);
        await uow.SaveChangesAsync(ct);

        return new AuthResult(accessToken, refreshTokenValue,
            new UserDto(user.Id, user.FirstName, user.LastName, user.Email, user.Role.ToString()));
    }
}
