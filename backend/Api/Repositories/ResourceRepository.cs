using Backend.Data;
using Backend.Models;
using Backend.Repositories.Interfaces;

namespace Backend.Repositories;

public class ResourceRepository : IResourceRepository
{
    // Create sample data using MockData
    private readonly List<Resource> _resources =
        MockData.CreateResources();

    public IReadOnlyList<Resource> GetAll() => _resources.AsReadOnly();

    public Resource? GetById(int id) =>
        _resources.FirstOrDefault(r => r.Id == id);
}
