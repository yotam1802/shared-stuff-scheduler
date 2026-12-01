using Backend.Data;
using Backend.Models;
using Backend.Repositories.Interfaces;

namespace Backend.Repositories;

public class ReservationRepository : IReservationRepository
{
    private readonly List<Reservation> _reservations = MockData.CreateReservations();

    private readonly object _lock = new();

    public IReadOnlyList<Reservation> GetByResourceId(int resourceId)
    {
        lock (_lock)
        {
            return _reservations
                .Where(r => r.ResourceId == resourceId)
                .OrderBy(r => r.StartTime)
                .ToList();
        }
    }

    public bool TryAdd(Reservation reservation)
    {
        lock (_lock)
        {
            bool hasConflict = _reservations.Any(existing =>
                existing.ResourceId == reservation.ResourceId &&
                existing.StartTime < reservation.EndTime &&
                reservation.StartTime < existing.EndTime);

            if (hasConflict)
                return false;

            _reservations.Add(reservation);
            return true;
        }
    }
}
