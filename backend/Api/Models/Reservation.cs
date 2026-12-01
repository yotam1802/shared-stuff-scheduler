namespace Backend.Models;

public record Reservation(
    Guid Id,
    int ResourceId,
    string EmployeeName,
    DateTimeOffset StartTime,
    DateTimeOffset EndTime
);
