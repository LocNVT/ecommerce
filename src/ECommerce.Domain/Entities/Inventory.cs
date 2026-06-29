using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public class Inventory : BaseEntity
{
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public int Quantity { get; set; }
    public int ReservedQuantity { get; set; }
    public int LowStockThreshold { get; set; } = 10;

    public int AvailableQuantity => Quantity - ReservedQuantity;
}
