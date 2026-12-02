using Backend.Models;

namespace Backend.Data;

public static class MockData
{
    public static List<Resource> CreateResources() => new()
    {
        new(1, "Company Vehicle"),
        new(2, "Portable Projector"),
        new(3, "StarLink Mobile Unit")
    };

    public static List<Reservation> CreateReservations()
    {
        var tz = GetCalgaryTimeZone();
        var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, tz).DateTime);
        int daysSinceMonday = ((int)today.DayOfWeek + 6) % 7;
        var monday = today.AddDays(-daysSinceMonday);

        int nextId = 1;

        Reservation Make(int resourceId, string employee, int dayOffset, int startHour, int endHour)
        {
            var date = monday.AddDays(dayOffset);
            return new Reservation(
                nextId++,
                resourceId,
                employee,
                ToCalgary(date, startHour, tz),
                ToCalgary(date, endHour, tz));
        }

        return new List<Reservation>
        {
            Make(1, "Alex Morgan", 1, 9, 11),
            Make(1, "Priya Shah", 3, 13, 16),
            Make(1, "Sam Rivera", 8, 8, 12),
            Make(2, "Taylor Chen", 2, 10, 12),
            Make(2, "Jamie Lee", 9, 14, 15),
            Make(3, "Casey Nguyen", 4, 9, 17)
        };
    }

    private static DateTimeOffset ToCalgary(DateOnly date, int hour, TimeZoneInfo tz)
    {
        var local = date.ToDateTime(new TimeOnly(hour, 0), DateTimeKind.Unspecified);
        return new DateTimeOffset(local, tz.GetUtcOffset(local));
    }

    private static TimeZoneInfo GetCalgaryTimeZone()
    {
        try { return TimeZoneInfo.FindSystemTimeZoneById("America/Edmonton"); }
        catch (TimeZoneNotFoundException) { return TimeZoneInfo.FindSystemTimeZoneById("Mountain Standard Time"); }
    }
}
