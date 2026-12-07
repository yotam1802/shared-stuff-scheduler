using Backend.Data;
using Backend.Models;
using Backend.Repositories.Interfaces;

namespace Backend.Repositories;

public class ReservationRepository : IReservationRepository
{
    private readonly List<Reservation> _reservations = MockData.CreateReservations();

    private readonly object _lock = new();
    private int _nextId;

    public ReservationRepository()
    {
        // Start generating IDs after the highest existing reservation ID.
        // This is needed because we don't have a database to automatically generate IDs.
        if (_reservations.Count == 0)
        {
            _nextId = 1;
        }
        else
        {
            _nextId = _reservations.Max(reservation => reservation.Id) + 1;
        }
    }

    public Reservation? GetById(int id)
    {
        lock (_lock)
        {
            return _reservations.FirstOrDefault(reservation => reservation.Id == id);
        }
    }

    public bool Remove(int id)
    {
        lock (_lock)
        {
            return _reservations.RemoveAll(reservation => reservation.Id == id) > 0;
        }
    }

    public IReadOnlyList<Reservation> GetByResourceId(int resourceId)
    {
        lock (_lock)
        {
            return _reservations
                .Where(reservation => reservation.ResourceId == resourceId)
                .OrderBy(reservation => reservation.StartTime)
                .ToList();
        }
    }

    public Reservation? TryAdd(Reservation reservation)
    {
        lock (_lock)
        {
            // Check for overlapping reservations for the same asset.
            bool hasConflict = _reservations.Any(existing =>
                existing.AssetId == reservation.AssetId &&
                existing.StartTime < reservation.EndTime &&
                reservation.StartTime < existing.EndTime);

            if (hasConflict)
            {
                return null;
            }

            // Assign a unique ID and store the reservation.
            var createdReservation = reservation with { Id = _nextId };
            _nextId++;

            _reservations.Add(createdReservation);

            return createdReservation;
        }
    }
}
