namespace Backend.Services;

public enum ReservationStatus
{
    Success,
    InvalidRequest,
    ResourceNotFound,
    Forbidden,
    NotCancellable,
    Conflict
}

public record ReservationResult<T>(
    ReservationStatus Status,
    T? Value = default,
    string? Error = null
);
