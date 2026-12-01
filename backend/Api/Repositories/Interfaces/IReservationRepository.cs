using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IReservationRepository
{
    IReadOnlyList<Reservation> GetByResourceId(int resourceId);

    // Atomically checks for overlaps and inserts the reservation.
    // Returns false if a reservation for the same resource overlaps.
    bool TryAdd(Reservation reservation);
}
