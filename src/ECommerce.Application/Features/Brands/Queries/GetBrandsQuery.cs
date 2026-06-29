using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Brands.Queries;

public record GetBrandsQuery(bool ActiveOnly = true) : IRequest<List<BrandDto>>;

public record BrandDto(int Id, string Name, string Slug, string? Description, string? LogoUrl, bool IsActive, int ProductCount);

public class GetBrandsQueryHandler(IRepository<Brand> brandRepo)
    : IRequestHandler<GetBrandsQuery, List<BrandDto>>
{
    public async Task<List<BrandDto>> Handle(GetBrandsQuery request, CancellationToken ct)
    {
        var query = brandRepo.Query().Include(b => b.Products).AsNoTracking();
        if (request.ActiveOnly) query = query.Where(b => b.IsActive);
        return await query.Select(b => new BrandDto(
            b.Id, b.Name, b.Slug, b.Description, b.LogoUrl, b.IsActive,
            b.Products.Count(p => p.IsActive)))
            .ToListAsync(ct);
    }
}
