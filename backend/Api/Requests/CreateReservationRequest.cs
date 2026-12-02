namespace Backend.Requests;

public record CreateReservationRequest(
    int ResourceId,
    string? EmployeeName,
    DateTimeOffset? StartTime,
    DateTimeOffset? EndTime
);
