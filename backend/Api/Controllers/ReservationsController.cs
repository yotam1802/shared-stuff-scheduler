using System.Diagnostics;
using Backend.Requests;
using Backend.Models;
using Backend.Services;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/reservations")]
public class ReservationsController(ReservationService service) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<Reservation>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public IActionResult Get([FromQuery] int? resourceId)
    {
        var result = service.GetReservations(resourceId);

        if (result.Status == ReservationStatus.Success) {
            return Ok(result.Value);
        }

        return Problem(statusCode: ToStatusCode(result.Status), detail: result.Error);
    }

    [HttpPost]
    [ProducesResponseType<Reservation>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public IActionResult Create([FromBody] CreateReservationRequest request)
    {
        var result = service.CreateReservation(request);

        if (result.Status == ReservationStatus.Success) {
            return StatusCode(StatusCodes.Status201Created, result.Value);
        }

        return Problem(statusCode: ToStatusCode(result.Status), detail: result.Error);
    }

    private static int ToStatusCode(ReservationStatus status) => status switch
    {
        ReservationStatus.InvalidRequest => StatusCodes.Status400BadRequest,
        ReservationStatus.ResourceNotFound => StatusCodes.Status404NotFound,
        ReservationStatus.Conflict => StatusCodes.Status409Conflict,
        _ => throw new UnreachableException($"Unmapped reservation status: {status}")
    };
}
