namespace Backend.Models;

public record Reservation(
    int Id,
    int ResourceId,
    int AssetId,
    int EmployeeId,
    string EmployeeName,
    DateTimeOffset StartTime,
    DateTimeOffset EndTime
);
