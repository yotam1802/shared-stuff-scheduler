using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IReservationRepository
{
    public IReadOnlyList<Reservation> GetByResourceId(int resourceId);

    /// Atomically checks for overlapping reservations, assigns a unique ID,
    /// and stores the reservation. Returns null if a conflict exists.
    public Reservation? TryAdd(Reservation reservation);
}
