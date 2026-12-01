using Backend.DTOs;
using Backend.Repositories;
using Backend.Services;

namespace Backend.Tests;

public class ReservationConcurrencyTests
{
    private const int ConcurrentRequests = 5;

    private static (ReservationService Service, ReservationRepository Reservations) CreateService()
    {
        var reservations = new ReservationRepository();
        return (new ReservationService(new ResourceRepository(), reservations), reservations);
    }

    private static async Task<ReservationResult<Backend.Models.Reservation>[]> RunConcurrently(
        ReservationService service, Func<int, CreateReservationRequest> requestFor)
    {
        var gate = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var tasks = Enumerable.Range(0, ConcurrentRequests).Select(i => Task.Run(async () =>
        {
            await gate.Task;
            return service.CreateReservation(requestFor(i));
        })).ToArray();

        gate.SetResult();
        return await Task.WhenAll(tasks);
    }

    [Fact]
    public async Task CreateReservation_ConcurrentRequestsForSameTimeSlot_OnlyOneSucceeds()
    {
        var (service, reservations) = CreateService();
        var start = new DateTimeOffset(DateTimeOffset.UtcNow.Date.AddDays(30).AddHours(10), TimeSpan.Zero);
        var end = start.AddHours(1);

        var results = await RunConcurrently(service,
            i => new CreateReservationRequest(1, $"Employee {i}", start, end));

        var successes = results.Where(r => r.Status == ReservationStatus.Success).ToList();
        var conflicts = results.Where(r => r.Status == ReservationStatus.Conflict).ToList();

        Assert.Single(successes);
        Assert.Equal(ConcurrentRequests - 1, conflicts.Count);
        Assert.All(conflicts, c =>
            Assert.Equal("This resource is already reserved during the requested time.", c.Error));

        var stored = reservations.GetByResourceId(1)
            .Where(r => r.StartTime < end && start < r.EndTime)
            .ToList();
        var winner = Assert.Single(stored);
        Assert.Equal(successes[0].Value!.Id, winner.Id);
        Assert.Equal(successes[0].Value!.EmployeeName, winner.EmployeeName);
    }

    [Fact]
    public async Task CreateReservation_ConcurrentRequestsForNonOverlappingSlots_AllSucceed()
    {
        var (service, reservations) = CreateService();
        var baseStart = new DateTimeOffset(DateTimeOffset.UtcNow.Date.AddDays(60), TimeSpan.Zero);

        var results = await RunConcurrently(service, i =>
            new CreateReservationRequest(
                1, $"Employee {i}", baseStart.AddHours(i), baseStart.AddHours(i + 1)));

        Assert.All(results, r => Assert.Equal(ReservationStatus.Success, r.Status));
        Assert.Equal(ConcurrentRequests,
            reservations.GetByResourceId(1).Count(r => r.StartTime >= baseStart));
    }
}
