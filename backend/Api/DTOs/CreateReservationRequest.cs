namespace Backend.DTOs;

public record CreateReservationRequest(
    int ResourceId,
    string? EmployeeName,
    DateTimeOffset? StartTime,
    DateTimeOffset? EndTime
);
