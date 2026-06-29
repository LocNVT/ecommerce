using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Categories.Queries;

public record GetCategoriesQuery(bool ActiveOnly = true) : IRequest<List<CategoryDto>>;

public record CategoryDto(int Id, string Name, string Slug, string? Description, string? ImageUrl, bool IsActive, int? ParentId, int ProductCount);

public class GetCategoriesQueryHandler(IRepository<Category> categoryRepo)
    : IRequestHandler<GetCategoriesQuery, List<CategoryDto>>
{
    public async Task<List<CategoryDto>> Handle(GetCategoriesQuery request, CancellationToken ct)
    {
        var query = categoryRepo.Query()
            .Include(c => c.Products)
            .AsNoTracking();

        if (request.ActiveOnly) query = query.Where(c => c.IsActive);

        return await query.Select(c => new CategoryDto(
            c.Id, c.Name, c.Slug, c.Description, c.ImageUrl, c.IsActive, c.ParentId,
            c.Products.Count(p => p.IsActive)))
            .ToListAsync(ct);
    }
}
