using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Controllers;

[Authorize(Roles = "Admin")]
public class DashboardController : BaseController
{
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats(
        [FromServices] IRepository<Order> orderRepo,
        [FromServices] IRepository<User> userRepo,
        [FromServices] IRepository<Product> productRepo,
        CancellationToken ct)
    {
        var totalOrders = await orderRepo.CountAsync(null, ct);
        var totalUsers = await userRepo.CountAsync(u => u.Role == Domain.Enums.UserRole.Customer, ct);
        var totalProducts = await productRepo.CountAsync(null, ct);
        var totalRevenue = await orderRepo.Query()
            .Where(o => o.Status != Domain.Enums.OrderStatus.Cancelled)
            .SumAsync(o => o.TotalAmount, ct);

        var recentOrders = await orderRepo.Query()
            .Include(o => o.User)
            .OrderByDescending(o => o.CreatedAt)
            .Take(5)
            .Select(o => new { o.Id, o.OrderNumber, o.Status, o.TotalAmount, o.CreatedAt,
                Customer = o.User.FirstName + " " + o.User.LastName })
            .ToListAsync(ct);

        return OkResponse(new
        {
            totalOrders,
            totalUsers,
            totalProducts,
            totalRevenue,
            recentOrders
        });
    }
}
