namespace Backend.Requests;

public record CreateReservationRequest(
    int AssetId,
    int EmployeeId,
    DateTimeOffset? StartTime,
    DateTimeOffset? EndTime
);
