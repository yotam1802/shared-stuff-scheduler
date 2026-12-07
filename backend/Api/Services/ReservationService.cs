using Backend.Requests;
using Backend.Models;
using Backend.Repositories.Interfaces;

namespace Backend.Services;

public class ReservationService(
    IResourceRepository resourceRepository,
    IAssetRepository assetRepository,
    IEmployeeRepository employeeRepository,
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
        if (request.AssetId <= 0) {
            return Invalid<Reservation>("Asset ID must be a positive number.");
        }

        var employee = employeeRepository.GetById(request.EmployeeId);
        if (employee is null) {
            return Invalid<Reservation>("A valid employee is required.");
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

        var asset = assetRepository.GetById(request.AssetId);
        if (asset is null) {
            return new(ReservationStatus.ResourceNotFound, Error: "Asset not found.");
        }

        // The repository assigns the reservation ID; the resource is derived from the asset.
        var reservation = new Reservation(
            0,
            asset.ResourceId,
            asset.Id,
            employee.Id,
            employee.Name,
            start,
            end);

        var created = reservationRepository.TryAdd(reservation);
        if (created is null)
            return new(
                ReservationStatus.Conflict,
                Error: "This asset is already reserved during the requested time.");

        return new(ReservationStatus.Success, created);
    }

    /// Cancels a reservation on behalf of the simulated (mock) current employee.
    public ReservationResult<Reservation> CancelReservation(int reservationId, int? employeeId)
    {
        if (employeeId is null || employeeRepository.GetById(employeeId.Value) is null) {
            return Invalid<Reservation>("A valid employee is required.");
        }

        var reservation = reservationRepository.GetById(reservationId);
        if (reservation is null) {
            return new(ReservationStatus.ResourceNotFound, Error: "Reservation not found.");
        }

        if (reservation.EmployeeId != employeeId) {
            return new(ReservationStatus.Forbidden, Error: "You can only cancel your own reservations.");
        }

        // Only reservations that have not started can be cancelled.
        if (reservation.StartTime <= DateTimeOffset.UtcNow) {
            return new(ReservationStatus.NotCancellable, Error: "Only upcoming reservations can be cancelled.");
        }

        if (!reservationRepository.Remove(reservationId)) {
            return new(ReservationStatus.ResourceNotFound, Error: "Reservation not found.");
        }

        return new(ReservationStatus.Success, reservation);
    }

    private static ReservationResult<T> Invalid<T>(string error) =>
        new(ReservationStatus.InvalidRequest, Error: error);
}
