using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Categories.Commands;

public record CreateCategoryCommand(string Name, string? Description, string? ImageUrl, int? ParentId, bool IsActive = true) : IRequest<int>;

public class CreateCategoryCommandHandler(IRepository<Category> categoryRepo, IUnitOfWork uow)
    : IRequestHandler<CreateCategoryCommand, int>
{
    public async Task<int> Handle(CreateCategoryCommand request, CancellationToken ct)
    {
        var category = new Category
        {
            Name = request.Name,
            Slug = request.Name.ToLower().Replace(" ", "-"),
            Description = request.Description,
            ImageUrl = request.ImageUrl,
            ParentId = request.ParentId,
            IsActive = request.IsActive
        };
        await categoryRepo.AddAsync(category, ct);
        await uow.SaveChangesAsync(ct);
        return category.Id;
    }
}
