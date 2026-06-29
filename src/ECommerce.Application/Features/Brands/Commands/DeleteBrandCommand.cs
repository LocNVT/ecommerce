using ECommerce.Application.Common.Exceptions;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;

namespace ECommerce.Application.Features.Brands.Commands;

public record DeleteBrandCommand(int Id) : IRequest<bool>;

public class DeleteBrandCommandHandler(IRepository<Brand> repo, IUnitOfWork uow)
    : IRequestHandler<DeleteBrandCommand, bool>
{
    public async Task<bool> Handle(DeleteBrandCommand request, CancellationToken ct)
    {
        var brand = await repo.GetByIdAsync(request.Id, ct)
            ?? throw new NotFoundException(nameof(Brand), request.Id);
        await repo.DeleteAsync(brand, ct);
        await uow.SaveChangesAsync(ct);
        return true;
    }
}
