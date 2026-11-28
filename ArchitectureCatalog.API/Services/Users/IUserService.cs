using ArchitectureCatalog.API.DTOs.Users;

namespace ArchitectureCatalog.API.Services.Users;

public interface IUserService
{
    Task<IReadOnlyList<UserDto>> GetAllAsync();
    Task<bool> DeleteAsync(int id, int currentUserId);
}
