using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Products.Queries;

public record GetProductByIdQuery(int Id) : IRequest<ProductDetailDto>;

public record ProductDetailDto(
    int Id, string Name, string Slug, string Sku,
    string? Description, decimal Price, decimal? DiscountPrice,
    int CategoryId, string CategoryName,
    int BrandId, string BrandName,
    bool IsActive, bool IsFeatured,
    double AverageRating, int ReviewCount,
    int StockQuantity,
    List<ProductImageDto> Images);

public record ProductImageDto(int Id, string ImageUrl, bool IsMain, int SortOrder);

public class GetProductByIdQueryHandler(IRepository<Product> productRepo)
    : IRequestHandler<GetProductByIdQuery, ProductDetailDto>
{
    public async Task<ProductDetailDto> Handle(GetProductByIdQuery request, CancellationToken ct)
    {
        var product = await productRepo.Query()
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Include(p => p.Images.OrderBy(i => i.SortOrder))
            .Include(p => p.Inventory)
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == request.Id, ct)
            ?? throw new NotFoundException(nameof(Product), request.Id);

        return new ProductDetailDto(
            product.Id, product.Name, product.Slug, product.Sku,
            product.Description, product.Price, product.DiscountPrice,
            product.CategoryId, product.Category.Name,
            product.BrandId, product.Brand.Name,
            product.IsActive, product.IsFeatured,
            product.AverageRating, product.ReviewCount,
            product.Inventory?.AvailableQuantity ?? 0,
            product.Images.Select(i => new ProductImageDto(i.Id, i.ImageUrl, i.IsMain, i.SortOrder)).ToList());
    }
}
