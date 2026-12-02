namespace Backend.Models;

public record Reservation(
    int Id,
    int ResourceId,
    string EmployeeName,
    DateTimeOffset StartTime,
    DateTimeOffset EndTime
);
