using Backend.Requests;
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
        if (request.ResourceId <= 0) {
            return Invalid<Reservation>("Resource ID must be a positive number.");
        }

        if (string.IsNullOrWhiteSpace(request.EmployeeName)) {
            return Invalid<Reservation>("Employee name is required.");
        }

        if (request.StartTime is null || request.EndTime is null)
        {
            return Invalid<Reservation>("Start time and end time are required.");
        }

        var start = request.StartTime.Value;
        var end = request.EndTime.Value;

        if (end <= start) {
            return Invalid<Reservation>("End time must be after start time.");
        }

        if (start < DateTimeOffset.UtcNow) {
            return Invalid<Reservation>("Start time cannot be in the past.");
        }

        if (resourceRepository.GetById(request.ResourceId) is null) {
            return new(ReservationStatus.ResourceNotFound, Error: "Resource not found.");
        }

        // The repository assigns the reservation ID.
        var reservation = new Reservation(
            0, 
            request.ResourceId,
            request.EmployeeName.Trim(),
            start,
            end);

        var created = reservationRepository.TryAdd(reservation);
        if (created is null)
            return new(
                ReservationStatus.Conflict,
                Error: "This resource is already reserved during the requested time.");

        return new(ReservationStatus.Success, created);
    }

    private static ReservationResult<T> Invalid<T>(string error) =>
        new(ReservationStatus.InvalidRequest, Error: error);
}
