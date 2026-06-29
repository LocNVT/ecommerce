using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Products.Commands;

public record UpdateProductCommand(
    int Id, string Name, string Sku, string? Description,
    decimal Price, decimal? DiscountPrice,
    int CategoryId, int BrandId,
    bool IsActive, bool IsFeatured) : IRequest<bool>;

public class UpdateProductCommandHandler(
    IRepository<Product> productRepo,
    IUnitOfWork uow)
    : IRequestHandler<UpdateProductCommand, bool>
{
    public async Task<bool> Handle(UpdateProductCommand request, CancellationToken ct)
    {
        var product = await productRepo.GetByIdAsync(request.Id, ct)
            ?? throw new NotFoundException(nameof(Product), request.Id);

        product.Name = request.Name;
        product.Sku = request.Sku;
        product.Description = request.Description;
        product.Price = request.Price;
        product.DiscountPrice = request.DiscountPrice;
        product.CategoryId = request.CategoryId;
        product.BrandId = request.BrandId;
        product.IsActive = request.IsActive;
        product.IsFeatured = request.IsFeatured;
        product.UpdatedAt = DateTime.UtcNow;

        await productRepo.UpdateAsync(product, ct);
        await uow.SaveChangesAsync(ct);
        return true;
    }
}
