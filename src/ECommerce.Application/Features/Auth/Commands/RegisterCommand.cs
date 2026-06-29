using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Auth.Commands;

public record RegisterCommand(
    string FirstName,
    string LastName,
    string Email,
    string Password,
    string PhoneNumber) : IRequest<AuthResult>;

public record AuthResult(string AccessToken, string RefreshToken, UserDto User);

public record UserDto(int Id, string FirstName, string LastName, string Email, string Role);

public class RegisterCommandHandler(
    IRepository<User> userRepo,
    IRepository<RefreshToken> tokenRepo,
    IUnitOfWork uow,
    IPasswordService passwordService,
    IJwtService jwtService)
    : IRequestHandler<RegisterCommand, AuthResult>
{
    public async Task<AuthResult> Handle(RegisterCommand request, CancellationToken ct)
    {
        var exists = await userRepo.FindOneAsync(u => u.Email == request.Email.ToLower(), ct);
        if (exists != null) throw new ConflictException("Email already registered.");

        var user = new User
        {
            FirstName = request.FirstName,
            LastName = request.LastName,
            Email = request.Email.ToLower(),
            PasswordHash = passwordService.Hash(request.Password),
            PhoneNumber = request.PhoneNumber
        };

        await userRepo.AddAsync(user, ct);

        var cart = new ShoppingCart { UserId = user.Id };
        // cart will be created after user is saved
        await uow.SaveChangesAsync(ct);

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
