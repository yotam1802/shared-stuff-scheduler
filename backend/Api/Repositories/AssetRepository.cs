using Backend.Data;
using Backend.Models;
using Backend.Repositories.Interfaces;

namespace Backend.Repositories;

public class AssetRepository : IAssetRepository
{
    private readonly List<Asset> _assets = MockData.CreateAssets();

    public IReadOnlyList<Asset> GetAll() => _assets.AsReadOnly();

    public Asset? GetById(int id) =>
        _assets.FirstOrDefault(a => a.Id == id);
}
