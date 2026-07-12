using ECommerce.Domain.Enums;

namespace ECommerce.Domain.Policies;

public static class OrderStatusPolicy
{
    private static readonly Dictionary<OrderStatus, OrderStatus[]> Transitions = new()
    {
        [OrderStatus.Pending] = [OrderStatus.Confirmed, OrderStatus.Cancelled],
        [OrderStatus.Confirmed] = [OrderStatus.Processing, OrderStatus.Cancelled],
        [OrderStatus.Processing] = [OrderStatus.Shipped, OrderStatus.Cancelled],
        [OrderStatus.Shipped] = [OrderStatus.Delivered],
        [OrderStatus.Delivered] = [OrderStatus.Refunded],
        [OrderStatus.Cancelled] = [],
        [OrderStatus.Refunded] = []
    };

    public static IReadOnlyList<OrderStatus> AllowedNext(OrderStatus from)
        => Transitions.TryGetValue(from, out var next) ? next : [];

    public static bool CanTransition(OrderStatus from, OrderStatus to)
        => AllowedNext(from).Contains(to);
}
