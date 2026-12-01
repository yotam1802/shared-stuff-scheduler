using Backend.DTOs;
using Backend.Models;
using Backend.Repositories.Interfaces;

namespace Backend.Services;

public class ReservationService(
    IResourceRepository resourceRepository,
    IReservationRepository reservationRepository)
{
    public ReservationResult<IReadOnlyList<Reservation>> GetReservations(int? resourceId)
    {
        if (resourceId is null or <= 0)
            return Invalid<IReadOnlyList<Reservation>>("A positive resourceId is required.");

        if (resourceRepository.GetById(resourceId.Value) is null)
            return new(ReservationStatus.ResourceNotFound, Error: "Resource not found.");

        return new(ReservationStatus.Success, reservationRepository.GetByResourceId(resourceId.Value));
    }

    public ReservationResult<Reservation> CreateReservation(CreateReservationRequest request)
    {
        if (request.ResourceId <= 0)
            return Invalid<Reservation>("Resource ID must be a positive number.");

        if (string.IsNullOrWhiteSpace(request.EmployeeName))
            return Invalid<Reservation>("Employee name is required.");

        if (request.StartTime is not { } start || request.EndTime is not { } end)
            return Invalid<Reservation>("Start time and end time are required.");

        if (end <= start)
            return Invalid<Reservation>("End time must be after start time.");

        if (start < DateTimeOffset.UtcNow)
            return Invalid<Reservation>("Start time cannot be in the past.");

        if (resourceRepository.GetById(request.ResourceId) is null)
            return new(ReservationStatus.ResourceNotFound, Error: "Resource not found.");

        var reservation = new Reservation(
            Guid.NewGuid(),
            request.ResourceId,
            request.EmployeeName.Trim(),
            start,
            end);

        if (!reservationRepository.TryAdd(reservation))
            return new(
                ReservationStatus.Conflict,
                Error: "This resource is already reserved during the requested time.");

        return new(ReservationStatus.Success, reservation);
    }

    private static ReservationResult<T> Invalid<T>(string error) =>
        new(ReservationStatus.InvalidRequest, Error: error);
}
