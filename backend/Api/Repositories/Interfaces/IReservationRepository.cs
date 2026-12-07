using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IReservationRepository
{
    public Reservation? GetById(int id);

    public IReadOnlyList<Reservation> GetByResourceId(int resourceId);

    /// Atomically checks for overlapping reservations, assigns a unique ID,
    /// and stores the reservation. Returns null if a conflict exists.
    public Reservation? TryAdd(Reservation reservation);

    /// Removes the reservation. Returns false if it no longer exists.
    public bool Remove(int id);
}
