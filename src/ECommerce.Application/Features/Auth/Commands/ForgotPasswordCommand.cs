using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Auth.Commands;

public record ForgotPasswordCommand(string Email) : IRequest<string>;

public class ForgotPasswordCommandHandler(
    IRepository<User> userRepo,
    IUnitOfWork uow)
    : IRequestHandler<ForgotPasswordCommand, string>
{
    public async Task<string> Handle(ForgotPasswordCommand request, CancellationToken ct)
    {
        var user = await userRepo.FindOneAsync(u => u.Email == request.Email.ToLower(), ct);
        if (user == null) return "If the email exists, a reset link has been sent.";

        var token = Guid.NewGuid().ToString("N");
        user.ResetPasswordToken = token;
        user.ResetPasswordTokenExpiry = DateTime.UtcNow.AddHours(1);
        await userRepo.UpdateAsync(user, ct);
        await uow.SaveChangesAsync(ct);

        // In production send email here
        return "If the email exists, a reset link has been sent.";
    }
}
