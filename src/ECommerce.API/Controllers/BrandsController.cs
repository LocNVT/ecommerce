using ECommerce.Application.Features.Brands.Commands;
using ECommerce.Application.Features.Brands.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

public class BrandsController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetBrands([FromQuery] bool activeOnly = true, CancellationToken ct = default)
        => OkResponse(await Mediator.Send(new GetBrandsQuery(activeOnly), ct));

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateBrand([FromBody] CreateBrandCommand command, CancellationToken ct)
        => CreatedResponse(await Mediator.Send(command, ct));

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateBrand(int id, [FromBody] UpdateBrandRequest req, CancellationToken ct)
    {
        var command = new UpdateBrandCommand(id, req.Name, req.Description, req.LogoUrl, req.IsActive);
        return OkResponse(await Mediator.Send(command, ct));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteBrand(int id, CancellationToken ct)
        => OkResponse(await Mediator.Send(new DeleteBrandCommand(id), ct));
}

public record UpdateBrandRequest(string Name, string? Description, string? LogoUrl, bool IsActive);
