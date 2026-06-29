using ECommerce.Application.Features.Products.Commands;
using ECommerce.Application.Features.Products.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

public class ProductsController : BaseController
{
    /// <summary>Get paginated products with filtering and sorting</summary>
    [HttpGet]
    public async Task<IActionResult> GetProducts(
        [FromQuery] string? search, [FromQuery] int? categoryId, [FromQuery] int? brandId,
        [FromQuery] decimal? minPrice, [FromQuery] decimal? maxPrice,
        [FromQuery] bool? isFeatured, [FromQuery] string? sortBy,
        [FromQuery] bool sortDescending = true,
        [FromQuery] int page = 1, [FromQuery] int pageSize = 12,
        CancellationToken ct = default)
    {
        var query = new GetProductsQuery(search, categoryId, brandId, minPrice, maxPrice, isFeatured, sortBy, sortDescending, page, pageSize);
        return OkResponse(await Mediator.Send(query, ct));
    }

    /// <summary>Get product by ID</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetProduct(int id, CancellationToken ct)
        => OkResponse(await Mediator.Send(new GetProductByIdQuery(id), ct));

    /// <summary>Create product (Admin only)</summary>
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateProduct([FromBody] CreateProductCommand command, CancellationToken ct)
        => CreatedResponse(await Mediator.Send(command, ct));

    /// <summary>Update product (Admin only)</summary>
    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateProduct(int id, [FromBody] UpdateProductRequest request, CancellationToken ct)
    {
        var command = new UpdateProductCommand(id, request.Name, request.Sku, request.Description,
            request.Price, request.DiscountPrice, request.CategoryId, request.BrandId, request.IsActive, request.IsFeatured);
        return OkResponse(await Mediator.Send(command, ct));
    }

    /// <summary>Delete product (Admin only)</summary>
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteProduct(int id, CancellationToken ct)
        => OkResponse(await Mediator.Send(new DeleteProductCommand(id), ct));
}

public record UpdateProductRequest(
    string Name, string Sku, string? Description,
    decimal Price, decimal? DiscountPrice,
    int CategoryId, int BrandId,
    bool IsActive, bool IsFeatured);
