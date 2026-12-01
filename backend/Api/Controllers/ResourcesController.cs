using Backend.Repositories.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/resources")]
public class ResourcesController(
    IResourceRepository resourceRepository) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll() => Ok(resourceRepository.GetAll());
}
