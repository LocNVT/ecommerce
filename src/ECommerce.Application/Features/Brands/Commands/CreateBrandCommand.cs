using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Brands.Commands;

public record CreateBrandCommand(string Name, string? Description, string? LogoUrl, bool IsActive = true) : IRequest<int>;

public class CreateBrandCommandHandler(IRepository<Brand> repo, IUnitOfWork uow)
    : IRequestHandler<CreateBrandCommand, int>
{
    public async Task<int> Handle(CreateBrandCommand request, CancellationToken ct)
    {
        var brand = new Brand
        {
            Name = request.Name,
            Slug = request.Name.ToLower().Replace(" ", "-"),
            Description = request.Description,
            LogoUrl = request.LogoUrl,
            IsActive = request.IsActive
        };
        await repo.AddAsync(brand, ct);
        await uow.SaveChangesAsync(ct);
        return brand.Id;
    }
}
