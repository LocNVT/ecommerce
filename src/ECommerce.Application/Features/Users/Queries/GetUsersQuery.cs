using ECommerce.Application.Common.Models;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Users.Queries;

public record GetUsersQuery(string? Search = null, int Page = 1, int PageSize = 20) : IRequest<PagedResult<UserListDto>>;

public record UserListDto(int Id, string FirstName, string LastName, string Email, string Role, bool IsActive, DateTime CreatedAt);

public class GetUsersQueryHandler(IRepository<User> userRepo)
    : IRequestHandler<GetUsersQuery, PagedResult<UserListDto>>
{
    public async Task<PagedResult<UserListDto>> Handle(GetUsersQuery request, CancellationToken ct)
    {
        var query = userRepo.Query().AsNoTracking();
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var s = request.Search.ToLower();
            query = query.Where(u => u.Email.Contains(s) || u.FirstName.Contains(s) || u.LastName.Contains(s));
        }
        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(u => new UserListDto(u.Id, u.FirstName, u.LastName, u.Email, u.Role.ToString(), u.IsActive, u.CreatedAt))
            .ToListAsync(ct);
        return new PagedResult<UserListDto> { Items = items, TotalCount = total, Page = request.Page, PageSize = request.PageSize };
    }
}
