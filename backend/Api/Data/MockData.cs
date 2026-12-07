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

    public static List<Employee> CreateEmployees() => new()
    {
        new(1, "Taylor Kim"),
        new(2, "Alex Morgan"),
        new(3, "Priya Shah"),
        new(4, "Sam Rivera"),
        new(5, "Jordan Ellis"),
        new(6, "Chris Taylor"),
        new(7, "Casey Nguyen"),
        new(8, "Taylor Chen"),
        new(9, "Riley Park"),
        new(10, "Jamie Lee"),
        new(11, "Dana Wu"),
        new(12, "Morgan Bell"),
    };

    // Duplicate models have distinct asset tags and colours; duplicate vehicles also differ in paint colour.
    public static List<Asset> CreateAssets() => new()
    {
        new(1, 1, "Ford F-150", "VH-101", "/images/assets/ford-f150-silver.webp", "#6d5bd0"),
        new(2, 1, "Ford F-150", "VH-102", "/images/assets/ford-f150-blue.webp", "#a855c7"),
        new(3, 1, "Chevrolet Tahoe", "VH-103", "/images/assets/chevrolet-tahoe.webp", "#3b82c4"),
        new(4, 1, "Toyota RAV4", "VH-104", "/images/assets/toyota-rav4.webp", "#2f9e6b"),
        new(5, 2, "Epson EF-21", "PJ-201", "/images/assets/epson-ef21.webp", "#d9822b"),
        new(6, 2, "Epson EF-21", "PJ-202", "/images/assets/epson-ef21.webp", "#c9475b"),
        new(7, 2, "BenQ GV31", "PJ-203", "/images/assets/benq-gv31.webp", "#2a9db0"),
        new(8, 3, "Starlink Standard Kit", "SL-301", "/images/assets/starlink-standard.webp", "#5b6fd6"),
        new(9, 3, "Starlink Standard Kit", "SL-302", "/images/assets/starlink-standard.webp", "#8a6d3b"),
        new(10, 3, "Starlink Mini", "SL-303", "/images/assets/starlink-mini.webp", "#4f8f3a"),
    };

    public static List<Reservation> CreateReservations()
    {
        var tz = GetCalgaryTimeZone();
        var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, tz).DateTime);
        int daysSinceMonday = ((int)today.DayOfWeek + 6) % 7;
        var monday = today.AddDays(-daysSinceMonday);

        var assets = CreateAssets();
        var employees = CreateEmployees();
        int nextId = 1;

        // Times are expressed in minutes since midnight to allow half-hour bookings.
        Reservation Make(int assetId, string employee, int dayOffset, int startMinutes, int endMinutes)
        {
            var date = monday.AddDays(dayOffset);
            var owner = employees.First(e => e.Name == employee);
            return new Reservation(
                nextId++,
                assets.First(a => a.Id == assetId).ResourceId,
                assetId,
                owner.Id,
                owner.Name,
                ToCalgary(date, startMinutes, tz),
                ToCalgary(date, endMinutes, tz));
        }

        return new List<Reservation>
        {
            Make(1, "Taylor Kim", 0, 8 * 60, 9 * 60 + 30),
            Make(3, "Alex Morgan", 1, 9 * 60, 11 * 60),
            Make(2, "Priya Shah", 3, 13 * 60, 16 * 60),
            Make(1, "Sam Rivera", 3, 12 * 60, 12 * 60 + 30),
            Make(4, "Jordan Ellis", 3, 14 * 60, 15 * 60),
            Make(1, "Chris Taylor", 4, 12 * 60, 14 * 60 + 30),
            Make(1, "Sam Rivera", 8, 8 * 60, 12 * 60),
            Make(2, "Casey Nguyen", 8, 9 * 60, 10 * 60 + 30),
            Make(5, "Taylor Chen", 2, 10 * 60, 12 * 60),
            Make(6, "Riley Park", 2, 11 * 60, 13 * 60),
            Make(7, "Jamie Lee", 9, 14 * 60, 15 * 60),
            Make(8, "Casey Nguyen", 4, 9 * 60, 17 * 60),
            Make(9, "Dana Wu", 4, 10 * 60, 12 * 60),
            Make(10, "Morgan Bell", 1, 13 * 60, 14 * 60 + 30),
        };
    }

    private static DateTimeOffset ToCalgary(DateOnly date, int minutes, TimeZoneInfo tz)
    {
        var local = date.ToDateTime(new TimeOnly(minutes / 60, minutes % 60), DateTimeKind.Unspecified);
        return new DateTimeOffset(local, tz.GetUtcOffset(local));
    }

    private static TimeZoneInfo GetCalgaryTimeZone()
    {
        try { return TimeZoneInfo.FindSystemTimeZoneById("America/Edmonton"); }
        catch (TimeZoneNotFoundException) { return TimeZoneInfo.FindSystemTimeZoneById("Mountain Standard Time"); }
    }
}
