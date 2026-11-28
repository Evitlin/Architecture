namespace ArchitectureCatalog.API.DTOs.Comments;

public class CommentDto
{
    public int Id { get; set; }
    public string Content { get; set; } = null!;
    public int Rating { get; set; }
    public DateTime CreatedAt { get; set; }
    public int BuildingId { get; set; }
    public int UserId { get; set; }
    public List<Common.LinkDto> Links { get; set; } = [];
}
