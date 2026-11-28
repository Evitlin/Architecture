using ArchitectureCatalog.API.Auth;
using ArchitectureCatalog.API.DTOs.Users;
using ArchitectureCatalog.API.Repositories;

namespace ArchitectureCatalog.API.Services.Users;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private readonly ICommentRepository _commentRepository;
    private readonly IRefreshTokenRepository _refreshTokenRepository;

    public UserService(
        IUserRepository userRepository,
        ICommentRepository commentRepository,
        IRefreshTokenRepository refreshTokenRepository)
    {
        _userRepository = userRepository;
        _commentRepository = commentRepository;
        _refreshTokenRepository = refreshTokenRepository;
    }

    public async Task<IReadOnlyList<UserDto>> GetAllAsync()
    {
        var users = await _userRepository.GetAllAsync();
        return users
            .Select(u => new UserDto
            {
                Id = u.Id,
                Username = u.Username,
                Role = u.Role
            })
            .ToList();
    }

    public async Task<bool> DeleteAsync(int id, int currentUserId)
    {
        if (id == currentUserId)
        {
            throw new InvalidOperationException("You cannot delete your own account.");
        }

        var user = await _userRepository.GetByIdAsync(id);
        if (user is null)
        {
            return false;
        }

        if (user.Role == Roles.Administrator)
        {
            var admins = (await _userRepository.GetAllAsync())
                .Count(u => u.Role == Roles.Administrator);
            if (admins <= 1)
            {
                throw new InvalidOperationException("Cannot delete the last administrator.");
            }
        }

        await _refreshTokenRepository.RevokeAllForUserAsync(id);
        await _commentRepository.DeleteByUserIdAsync(id);
        return await _userRepository.DeleteAsync(id);
    }
}
