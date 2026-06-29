using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Brands.Commands;

public record UpdateBrandCommand(int Id, string Name, string? Description, string? LogoUrl, bool IsActive) : IRequest<bool>;

public class UpdateBrandCommandHandler(IRepository<Brand> repo, IUnitOfWork uow)
    : IRequestHandler<UpdateBrandCommand, bool>
{
    public async Task<bool> Handle(UpdateBrandCommand request, CancellationToken ct)
    {
        var brand = await repo.GetByIdAsync(request.Id, ct)
            ?? throw new NotFoundException(nameof(Brand), request.Id);
        brand.Name = request.Name;
        brand.Slug = request.Name.ToLower().Replace(" ", "-");
        brand.Description = request.Description;
        brand.LogoUrl = request.LogoUrl;
        brand.IsActive = request.IsActive;
        brand.UpdatedAt = DateTime.UtcNow;
        await repo.UpdateAsync(brand, ct);
        await uow.SaveChangesAsync(ct);
        return true;
    }
}
