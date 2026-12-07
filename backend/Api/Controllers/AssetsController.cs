using Backend.Repositories.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/assets")]
public class AssetsController(
    IAssetRepository assetRepository) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll() => Ok(assetRepository.GetAll());
}
