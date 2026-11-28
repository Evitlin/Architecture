using ArchitectureCatalog.API.DTOs.Comments;
using ArchitectureCatalog.API.DTOs.Common;
using ArchitectureCatalog.API.Entities;
using ArchitectureCatalog.API.Repositories;

namespace ArchitectureCatalog.API.Services.Comments;

public class CommentService : ICommentService
{
    private readonly ICommentRepository _commentRepository;
    private readonly IBuildingRepository _buildingRepository;
    private readonly IArchitecturalStyleRepository _styleRepository;
    private readonly IUserRepository _userRepository;

    public CommentService(
        ICommentRepository commentRepository,
        IBuildingRepository buildingRepository,
        IArchitecturalStyleRepository styleRepository,
        IUserRepository userRepository)
    {
        _commentRepository = commentRepository;
        _buildingRepository = buildingRepository;
        _styleRepository = styleRepository;
        _userRepository = userRepository;
    }

    public async Task<PagedResult<CommentDto>> GetAllAsync(int page, int pageSize, int? buildingId, int? userId)
    {
        (page, pageSize) = PagedResult<CommentDto>.Normalize(page, pageSize);

        var (items, totalItems) = await _commentRepository.GetPagedAsync(page, pageSize, buildingId, userId);
        var dtos = items.Select(MapToDto).ToList();

        return PagedResult<CommentDto>.Create(dtos, page, pageSize, totalItems);
    }

    public async Task<IReadOnlyList<CommentDto>?> GetByStyleAndBuildingAsync(int styleId, int buildingId)
    {
        var style = await _styleRepository.GetByIdAsync(styleId);
        if (style is null)
        {
            return null;
        }

        var building = await _buildingRepository.GetByIdAsync(buildingId);
        if (building is null || building.ArchitecturalStyleId != styleId)
        {
            return null;
        }

        var comments = await _commentRepository.GetByBuildingIdAsync(buildingId);
        return comments.Select(MapToDto).ToList();
    }

    public async Task<CommentDto?> GetByIdAsync(int id)
    {
        var comment = await _commentRepository.GetByIdAsync(id);
        return comment is null ? null : MapToDto(comment);
    }

    public async Task<CommentDto?> CreateAsync(CreateCommentDto dto, int userId)
    {
        var building = await _buildingRepository.GetByIdAsync(dto.BuildingId);
        if (building is null)
        {
            return null;
        }

        var user = await _userRepository.GetByIdAsync(userId);
        if (user is null)
        {
            return null;
        }

        var comment = new Comment
        {
            Content = dto.Content,
            Rating = dto.Rating,
            BuildingId = dto.BuildingId,
            UserId = userId,
            CreatedAt = DateTime.UtcNow
        };

        var created = await _commentRepository.CreateAsync(comment);
        return MapToDto(created);
    }

    public async Task<bool> UpdateAsync(int id, UpdateCommentDto dto, int userId, bool isAdmin)
    {
        var existing = await _commentRepository.GetByIdAsync(id);
        if (existing is null)
        {
            return false;
        }

        if (!isAdmin && existing.UserId != userId)
        {
            throw new UnauthorizedAccessException("You can only update your own comments.");
        }

        existing.Content = dto.Content;
        existing.Rating = dto.Rating;

        return await _commentRepository.UpdateAsync(existing);
    }

    public async Task<bool> DeleteAsync(int id, int userId, bool isAdmin)
    {
        var existing = await _commentRepository.GetByIdAsync(id);
        if (existing is null)
        {
            return false;
        }

        if (!isAdmin && existing.UserId != userId)
        {
            throw new UnauthorizedAccessException("You can only delete your own comments.");
        }

        return await _commentRepository.DeleteAsync(id);
    }

    private static CommentDto MapToDto(Comment comment)
    {
        return new CommentDto
        {
            Id = comment.Id,
            Content = comment.Content,
            Rating = comment.Rating,
            CreatedAt = comment.CreatedAt,
            BuildingId = comment.BuildingId,
            UserId = comment.UserId
        };
    }
}
