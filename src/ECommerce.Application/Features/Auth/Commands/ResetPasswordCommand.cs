using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Auth.Commands;

public record ResetPasswordCommand(string Token, string NewPassword) : IRequest<bool>;

public class ResetPasswordCommandHandler(
    IRepository<User> userRepo,
    IUnitOfWork uow,
    IPasswordService passwordService)
    : IRequestHandler<ResetPasswordCommand, bool>
{
    public async Task<bool> Handle(ResetPasswordCommand request, CancellationToken ct)
    {
        var user = await userRepo.FindOneAsync(
            u => u.ResetPasswordToken == request.Token
                 && u.ResetPasswordTokenExpiry > DateTime.UtcNow, ct)
            ?? throw new AppException("Invalid or expired reset token.");

        user.PasswordHash = passwordService.Hash(request.NewPassword);
        user.ResetPasswordToken = null;
        user.ResetPasswordTokenExpiry = null;
        user.UpdatedAt = DateTime.UtcNow;
        await userRepo.UpdateAsync(user, ct);
        await uow.SaveChangesAsync(ct);
        return true;
    }
}
