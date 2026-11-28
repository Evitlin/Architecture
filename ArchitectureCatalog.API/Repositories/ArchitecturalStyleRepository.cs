using ArchitectureCatalog.API.Entities;
using Dapper;
using MySqlConnector;

namespace ArchitectureCatalog.API.Repositories;

public class ArchitecturalStyleRepository : IArchitecturalStyleRepository
{
    private readonly MySqlConnection _connection;

    public ArchitecturalStyleRepository(MySqlConnection connection)
    {
        _connection = connection;
    }

    public async Task<(IReadOnlyList<ArchitecturalStyle> Items, int TotalItems)> GetPagedAsync(int page, int pageSize)
    {
        const string countSql = "SELECT COUNT(*) FROM architectural_styles";

        const string dataSql = """
            SELECT
                id AS Id,
                name AS Name,
                description AS Description,
                start_year AS StartYear,
                end_year AS EndYear,
                image_url AS ImageUrl
            FROM architectural_styles
            ORDER BY id
            LIMIT @PageSize OFFSET @Offset
            """;

        await EnsureOpenAsync();

        var totalItems = await _connection.ExecuteScalarAsync<int>(countSql);
        var items = (await _connection.QueryAsync<ArchitecturalStyle>(
            dataSql,
            new { PageSize = pageSize, Offset = (page - 1) * pageSize })).ToList();

        return (items, totalItems);
    }

    public async Task<ArchitecturalStyle?> GetByIdAsync(int id)
    {
        const string sql = """
            SELECT
                id AS Id,
                name AS Name,
                description AS Description,
                start_year AS StartYear,
                end_year AS EndYear,
                image_url AS ImageUrl
            FROM architectural_styles
            WHERE id = @Id
            """;

        await EnsureOpenAsync();
        return await _connection.QuerySingleOrDefaultAsync<ArchitecturalStyle>(sql, new { Id = id });
    }

    public async Task<ArchitecturalStyle> CreateAsync(ArchitecturalStyle style)
    {
        const string sql = """
            INSERT INTO architectural_styles (name, description, start_year, end_year, image_url)
            VALUES (@Name, @Description, @StartYear, @EndYear, @ImageUrl);
            SELECT LAST_INSERT_ID();
            """;

        await EnsureOpenAsync();
        var id = await _connection.ExecuteScalarAsync<int>(sql, style);
        style.Id = id;
        return style;
    }

    public async Task<bool> UpdateAsync(ArchitecturalStyle style)
    {
        const string sql = """
            UPDATE architectural_styles
            SET
                name = @Name,
                description = @Description,
                start_year = @StartYear,
                end_year = @EndYear,
                image_url = @ImageUrl
            WHERE id = @Id
            """;

        await EnsureOpenAsync();
        var rowsAffected = await _connection.ExecuteAsync(sql, style);
        return rowsAffected > 0;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        const string sql = """
            DELETE FROM architectural_styles
            WHERE id = @Id
            """;

        await EnsureOpenAsync();
        var rowsAffected = await _connection.ExecuteAsync(sql, new { Id = id });
        return rowsAffected > 0;
    }

    private async Task EnsureOpenAsync()
    {
        if (_connection.State != System.Data.ConnectionState.Open)
        {
            await _connection.OpenAsync();
        }
    }
}
