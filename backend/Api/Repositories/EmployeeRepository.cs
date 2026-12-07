using Backend.Data;
using Backend.Models;
using Backend.Repositories.Interfaces;

namespace Backend.Repositories;

public class EmployeeRepository : IEmployeeRepository
{
    private readonly List<Employee> _employees = MockData.CreateEmployees();

    public IReadOnlyList<Employee> GetAll() => _employees.AsReadOnly();

    public Employee? GetById(int id) =>
        _employees.FirstOrDefault(e => e.Id == id);
}
