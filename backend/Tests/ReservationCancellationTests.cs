using Backend.Models;
using Backend.Repositories;
using Backend.Requests;
using Backend.Services;

namespace Backend.Tests;

public class ReservationCancellationTests
{
    private const int Owner = 1;
    private const int OtherEmployee = 2;

    private readonly ReservationRepository _reservations = new();
    private readonly ReservationService _service;

    public ReservationCancellationTests()
    {
        _service = new ReservationService(
            new ResourceRepository(), new AssetRepository(), new EmployeeRepository(), _reservations);
    }

    [Fact]
    public void Create_AssociatesReservationWithEmployee()
    {
        var created = Create(Owner);

        Assert.Equal(Owner, created.EmployeeId);
        Assert.Equal("Taylor Kim", created.EmployeeName);
    }

    [Fact]
    public void Create_UnknownEmployee_IsInvalid()
    {
        var start = FutureStart();
        var result = _service.CreateReservation(new CreateReservationRequest(1, 999, start, start.AddHours(1)));

        Assert.Equal(ReservationStatus.InvalidRequest, result.Status);
    }

    [Fact]
    public void Cancel_ByOwner_RemovesReservationAndFreesSlot()
    {
        var created = Create(Owner);

        var result = _service.CancelReservation(created.Id, Owner);

        Assert.Equal(ReservationStatus.Success, result.Status);
        Assert.Null(_reservations.GetById(created.Id));

        // The slot can be booked again.
        var rebooked = _service.CreateReservation(
            new CreateReservationRequest(1, OtherEmployee, created.StartTime, created.EndTime));
        Assert.Equal(ReservationStatus.Success, rebooked.Status);
    }

    [Fact]
    public void Cancel_ByAnotherEmployee_IsForbidden()
    {
        var created = Create(Owner);

        var result = _service.CancelReservation(created.Id, OtherEmployee);

        Assert.Equal(ReservationStatus.Forbidden, result.Status);
        Assert.NotNull(_reservations.GetById(created.Id));
    }

    [Fact]
    public void Cancel_InProgressReservation_IsNotCancellable()
    {
        var now = DateTimeOffset.UtcNow;
        var started = _reservations.TryAdd(
            new Reservation(0, 1, 1, Owner, "Taylor Kim", now.AddHours(-1), now.AddHours(1)))!;

        var result = _service.CancelReservation(started.Id, Owner);

        Assert.Equal(ReservationStatus.NotCancellable, result.Status);
        Assert.NotNull(_reservations.GetById(started.Id));
    }

    [Fact]
    public void Cancel_CompletedReservation_IsNotCancellable()
    {
        var now = DateTimeOffset.UtcNow;
        var completed = _reservations.TryAdd(
            new Reservation(0, 1, 1, Owner, "Taylor Kim", now.AddHours(-3), now.AddHours(-2)))!;

        var result = _service.CancelReservation(completed.Id, Owner);

        Assert.Equal(ReservationStatus.NotCancellable, result.Status);
    }

    [Fact]
    public void Cancel_UnknownReservation_IsNotFound()
    {
        var result = _service.CancelReservation(9999, Owner);

        Assert.Equal(ReservationStatus.ResourceNotFound, result.Status);
    }

    [Fact]
    public void Cancel_AlreadyCancelled_IsNotFound()
    {
        var created = Create(Owner);
        _service.CancelReservation(created.Id, Owner);

        var result = _service.CancelReservation(created.Id, Owner);

        Assert.Equal(ReservationStatus.ResourceNotFound, result.Status);
    }

    [Theory]
    [InlineData(null)]
    [InlineData(999)]
    public void Cancel_WithoutValidEmployee_IsInvalid(int? employeeId)
    {
        var created = Create(Owner);

        var result = _service.CancelReservation(created.Id, employeeId);

        Assert.Equal(ReservationStatus.InvalidRequest, result.Status);
        Assert.NotNull(_reservations.GetById(created.Id));
    }

    [Fact]
    public void SeededEmployees_OwnSeededReservations()
    {
        var employees = new EmployeeRepository();

        Assert.NotEmpty(employees.GetAll());
        Assert.All(_reservations.GetByResourceId(1), r =>
            Assert.Equal(r.EmployeeName, employees.GetById(r.EmployeeId)?.Name));
    }

    private Reservation Create(int employeeId)
    {
        var start = FutureStart();
        var result = _service.CreateReservation(
            new CreateReservationRequest(1, employeeId, start, start.AddHours(1)));

        Assert.Equal(ReservationStatus.Success, result.Status);
        return result.Value!;
    }

    private static DateTimeOffset FutureStart()
    {
        var date = DateTimeOffset.UtcNow.Date.AddDays(30);

        while (date.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday)
            date = date.AddDays(1);

        return new DateTimeOffset(date.AddHours(16), TimeSpan.Zero);
    }
}
