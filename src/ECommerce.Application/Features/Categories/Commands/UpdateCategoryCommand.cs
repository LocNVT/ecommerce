using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Categories.Commands;

public record UpdateCategoryCommand(int Id, string Name, string? Description, string? ImageUrl, int? ParentId, bool IsActive) : IRequest<bool>;

public class UpdateCategoryCommandHandler(IRepository<Category> repo, IUnitOfWork uow)
    : IRequestHandler<UpdateCategoryCommand, bool>
{
    public async Task<bool> Handle(UpdateCategoryCommand request, CancellationToken ct)
    {
        var category = await repo.GetByIdAsync(request.Id, ct)
            ?? throw new NotFoundException(nameof(Category), request.Id);
        category.Name = request.Name;
        category.Slug = request.Name.ToLower().Replace(" ", "-");
        category.Description = request.Description;
        category.ImageUrl = request.ImageUrl;
        category.ParentId = request.ParentId;
        category.IsActive = request.IsActive;
        category.UpdatedAt = DateTime.UtcNow;
        await repo.UpdateAsync(category, ct);
        await uow.SaveChangesAsync(ct);
        return true;
    }
}
