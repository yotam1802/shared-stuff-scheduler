using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IResourceRepository
{
    public IReadOnlyList<Resource> GetAll();

    public Resource? GetById(int id);
}
