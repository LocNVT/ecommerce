using ECommerce.Application.Features.Categories.Commands;
using ECommerce.Application.Features.Categories.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

public class CategoriesController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetCategories([FromQuery] bool activeOnly = true, CancellationToken ct = default)
        => OkResponse(await Mediator.Send(new GetCategoriesQuery(activeOnly), ct));

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateCategory([FromBody] CreateCategoryCommand command, CancellationToken ct)
        => CreatedResponse(await Mediator.Send(command, ct));

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateCategory(int id, [FromBody] UpdateCategoryRequest req, CancellationToken ct)
    {
        var command = new UpdateCategoryCommand(id, req.Name, req.Description, req.ImageUrl, req.ParentId, req.IsActive);
        return OkResponse(await Mediator.Send(command, ct));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteCategory(int id, CancellationToken ct)
        => OkResponse(await Mediator.Send(new DeleteCategoryCommand(id), ct));
}

public record UpdateCategoryRequest(string Name, string? Description, string? ImageUrl, int? ParentId, bool IsActive);
