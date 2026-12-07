namespace Backend.Models;

public record Asset(
    int Id,
    int ResourceId,
    string ModelName,
    string AssetTag,
    string ImageUrl,
    string Color
);
