using Backend.Requests;
using Backend.Models;
using Backend.Repositories;
using Backend.Services;

namespace Backend.Tests;

public class ReservationConcurrencyTests
{
    private readonly ReservationRepository _reservations;
    private readonly ReservationService _service;

    public ReservationConcurrencyTests()
    {
        _reservations = new ReservationRepository();
        _service = new ReservationService(
            new ResourceRepository(), _reservations);
    }

    [Fact]
    public async Task ConcurrentOverlappingRequests_OnlyOneSucceeds()
    {
        // Arrange
        var start = GetFutureStartTime();
        var end = start.AddHours(1);

        var requests = Enumerable.Range(0, 50)
            .Select(i => new CreateReservationRequest(
                1, $"Employee {i}", start, end));

        // Act
        var results = await RunConcurrently(requests);

        // Assert
        Assert.Single(results, r =>
            r.Status == ReservationStatus.Success);

        Assert.Equal(49, results.Count(r =>
            r.Status == ReservationStatus.Conflict));

        Assert.Single(_reservations.GetByResourceId(1),
            r => r.StartTime < end && r.EndTime > start);
    }

    [Fact]
    public async Task ConcurrentNonOverlappingRequests_AllSucceed()
    {
        // Arrange
        var start = GetFutureStartTime();

        var requests = Enumerable.Range(0, 5)
            .Select(i => new CreateReservationRequest(
                1,
                $"Employee {i}",
                start.AddHours(i),
                start.AddHours(i + 1)));

        // Act
        var results = await RunConcurrently(requests);

        // Assert
        Assert.All(results, r =>
            Assert.Equal(ReservationStatus.Success, r.Status));
    }

    private async Task<ReservationResult<Reservation>[]> RunConcurrently(
        IEnumerable<CreateReservationRequest> requests)
    {
        var startSignal = new TaskCompletionSource(
            TaskCreationOptions.RunContinuationsAsynchronously);

        var tasks = requests.Select(request => Task.Run(async () =>
        {
            await startSignal.Task;
            return _service.CreateReservation(request);
        })).ToArray();

        startSignal.SetResult();

        return await Task.WhenAll(tasks);
    }

    private static DateTimeOffset GetFutureStartTime()
    {
        var date = DateTimeOffset.UtcNow.Date.AddDays(30);

        while (date.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday)
            date = date.AddDays(1);

        return new DateTimeOffset(date.AddHours(16), TimeSpan.Zero);
    }
}