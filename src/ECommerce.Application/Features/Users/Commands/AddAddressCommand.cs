using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Users.Commands;

public record AddAddressCommand(
    int UserId, string Label, string FirstName, string LastName,
    string Phone, string Street, string City, string State, string ZipCode,
    string Country, bool IsDefault) : IRequest<int>;

public class AddAddressCommandHandler(IRepository<Address> addressRepo, IUnitOfWork uow)
    : IRequestHandler<AddAddressCommand, int>
{
    public async Task<int> Handle(AddAddressCommand request, CancellationToken ct)
    {
        if (request.IsDefault)
        {
            var existing = await addressRepo.FindAsync(a => a.UserId == request.UserId && a.IsDefault, ct);
            foreach (var addr in existing)
            {
                addr.IsDefault = false;
                await addressRepo.UpdateAsync(addr, ct);
            }
        }

        var address = new Address
        {
            UserId = request.UserId,
            Label = request.Label,
            FirstName = request.FirstName,
            LastName = request.LastName,
            Phone = request.Phone,
            Street = request.Street,
            City = request.City,
            State = request.State,
            ZipCode = request.ZipCode,
            Country = request.Country,
            IsDefault = request.IsDefault
        };
        await addressRepo.AddAsync(address, ct);
        await uow.SaveChangesAsync(ct);
        return address.Id;
    }
}
