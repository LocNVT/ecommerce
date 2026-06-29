using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public class ShoppingCart : BaseEntity
{
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public ICollection<CartItem> Items { get; set; } = new List<CartItem>();
}
