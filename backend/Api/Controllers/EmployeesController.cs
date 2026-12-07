using Backend.Repositories.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

/// Mock employee directory used by the frontend's employee picker (no authentication).
[ApiController]
[Route("api/employees")]
public class EmployeesController(
    IEmployeeRepository employeeRepository) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll() => Ok(employeeRepository.GetAll());
}
