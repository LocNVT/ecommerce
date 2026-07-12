using ECommerce.Domain.Entities;
using ECommerce.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Common.Services;

/// <summary>
/// PlaceOrderCommand decrements Inventory.Quantity at order time; this reverses
/// that for orders that end up Cancelled, so stock isn't lost.
/// </summary>
public static class OrderRestockService
{
    public static async Task RestockAsync(Order order, IRepository<Inventory> inventoryRepo, CancellationToken ct)
    {
        var productIds = order.Items.Select(i => i.ProductId).ToList();
        var inventories = await inventoryRepo.Query()
            .Where(i => productIds.Contains(i.ProductId))
            .ToListAsync(ct);

        foreach (var item in order.Items)
        {
            var inventory = inventories.FirstOrDefault(i => i.ProductId == item.ProductId);
            if (inventory == null) continue;

            inventory.Quantity += item.Quantity;
            await inventoryRepo.UpdateAsync(inventory, ct);
        }
    }
}
