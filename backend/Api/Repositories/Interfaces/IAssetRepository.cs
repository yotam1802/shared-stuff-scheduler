using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IAssetRepository
{
    public IReadOnlyList<Asset> GetAll();

    public Asset? GetById(int id);
}
