using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Products.Commands;

public record CreateProductCommand(
    string Name, string Sku, string? Description,
    decimal Price, decimal? DiscountPrice,
    int CategoryId, int BrandId,
    bool IsActive, bool IsFeatured,
    int InitialStock,
    List<CreateProductImageDto> Images) : IRequest<int>;

public record CreateProductImageDto(string ImageUrl, bool IsMain, int SortOrder);

public class CreateProductCommandHandler(
    IRepository<Product> productRepo,
    IRepository<Category> categoryRepo,
    IRepository<Brand> brandRepo,
    IRepository<Inventory> inventoryRepo,
    IUnitOfWork uow)
    : IRequestHandler<CreateProductCommand, int>
{
    public async Task<int> Handle(CreateProductCommand request, CancellationToken ct)
    {
        var category = await categoryRepo.GetByIdAsync(request.CategoryId, ct)
            ?? throw new NotFoundException(nameof(Category), request.CategoryId);
        var brand = await brandRepo.GetByIdAsync(request.BrandId, ct)
            ?? throw new NotFoundException(nameof(Brand), request.BrandId);

        var slug = GenerateSlug(request.Name);
        var product = new Product
        {
            Name = request.Name,
            Slug = slug,
            Sku = request.Sku,
            Description = request.Description,
            Price = request.Price,
            DiscountPrice = request.DiscountPrice,
            CategoryId = request.CategoryId,
            BrandId = request.BrandId,
            IsActive = request.IsActive,
            IsFeatured = request.IsFeatured,
            Images = request.Images.Select(i => new ProductImage
            {
                ImageUrl = i.ImageUrl,
                IsMain = i.IsMain,
                SortOrder = i.SortOrder
            }).ToList()
        };

        await productRepo.AddAsync(product, ct);
        await uow.SaveChangesAsync(ct);

        var inventory = new Inventory
        {
            ProductId = product.Id,
            Quantity = request.InitialStock
        };
        await inventoryRepo.AddAsync(inventory, ct);
        await uow.SaveChangesAsync(ct);

        return product.Id;
    }

    private static string GenerateSlug(string name) =>
        name.ToLower().Replace(" ", "-").Replace("'", "").Replace("\"", "");
}
