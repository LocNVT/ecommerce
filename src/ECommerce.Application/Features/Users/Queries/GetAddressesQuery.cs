using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Users.Queries;

public record GetAddressesQuery(int UserId) : IRequest<List<AddressDto>>;

public record AddressDto(int Id, string Label, string FirstName, string LastName,
    string Phone, string Street, string City, string State, string ZipCode, string Country, bool IsDefault);

public class GetAddressesQueryHandler(IRepository<Address> addressRepo)
    : IRequestHandler<GetAddressesQuery, List<AddressDto>>
{
    public async Task<List<AddressDto>> Handle(GetAddressesQuery request, CancellationToken ct)
    {
        return await addressRepo.Query()
            .Where(a => a.UserId == request.UserId)
            .AsNoTracking()
            .Select(a => new AddressDto(a.Id, a.Label, a.FirstName, a.LastName,
                a.Phone, a.Street, a.City, a.State, a.ZipCode, a.Country, a.IsDefault))
            .ToListAsync(ct);
    }
}
