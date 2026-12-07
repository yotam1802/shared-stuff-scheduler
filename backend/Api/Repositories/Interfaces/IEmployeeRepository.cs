using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IEmployeeRepository
{
    public IReadOnlyList<Employee> GetAll();

    public Employee? GetById(int id);
}
