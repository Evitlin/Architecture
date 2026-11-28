using System.Text;
using ArchitectureCatalog.API.Entities;
using Dapper;
using MySqlConnector;

namespace ArchitectureCatalog.API.Repositories;

public class BuildingRepository : IBuildingRepository
{
    private readonly MySqlConnection _connection;

    public BuildingRepository(MySqlConnection connection)
    {
        _connection = connection;
    }

    public async Task<(IReadOnlyList<Building> Items, int TotalItems)> GetPagedAsync(
        int page,
        int pageSize,
        string? city,
        int? architecturalStyleId,
        int? yearFrom,
        int? yearTo)
    {
        var where = new StringBuilder();
        var parameters = new DynamicParameters();

        if (!string.IsNullOrWhiteSpace(city))
        {
            where.Append(" WHERE city = @City");
            parameters.Add("City", city);
        }

        if (architecturalStyleId.HasValue)
        {
            where.Append(where.Length == 0 ? " WHERE " : " AND ");
            where.Append("architectural_style_id = @ArchitecturalStyleId");
            parameters.Add("ArchitecturalStyleId", architecturalStyleId.Value);
        }

        if (yearFrom.HasValue)
        {
            where.Append(where.Length == 0 ? " WHERE " : " AND ");
            where.Append("year_built >= @YearFrom");
            parameters.Add("YearFrom", yearFrom.Value);
        }

        if (yearTo.HasValue)
        {
            where.Append(where.Length == 0 ? " WHERE " : " AND ");
            where.Append("year_built <= @YearTo");
            parameters.Add("YearTo", yearTo.Value);
        }

        var countSql = $"SELECT COUNT(*) FROM buildings{where}";
        var dataSql = $"""
            SELECT
                id AS Id,
                name AS Name,
                address AS Address,
                city AS City,
                description AS Description,
                architect AS Architect,
                year_built AS YearBuilt,
                architectural_style_id AS ArchitecturalStyleId,
                image_url AS ImageUrl
            FROM buildings
            {where}
            ORDER BY id
            LIMIT @PageSize OFFSET @Offset
            """;

        parameters.Add("PageSize", pageSize);
        parameters.Add("Offset", (page - 1) * pageSize);

        await EnsureOpenAsync();

        var totalItems = await _connection.ExecuteScalarAsync<int>(countSql, parameters);
        var items = (await _connection.QueryAsync<Building>(dataSql, parameters)).ToList();

        return (items, totalItems);
    }

    public async Task<Building?> GetByIdAsync(int id)
    {
        const string sql = """
            SELECT
                id AS Id,
                name AS Name,
                address AS Address,
                city AS City,
                description AS Description,
                architect AS Architect,
                year_built AS YearBuilt,
                architectural_style_id AS ArchitecturalStyleId,
                image_url AS ImageUrl
            FROM buildings
            WHERE id = @Id
            """;

        await EnsureOpenAsync();
        return await _connection.QuerySingleOrDefaultAsync<Building>(sql, new { Id = id });
    }

    public async Task<Building> CreateAsync(Building building)
    {
        const string sql = """
            INSERT INTO buildings
                (name, address, city, description, architect, year_built, architectural_style_id, image_url)
            VALUES
                (@Name, @Address, @City, @Description, @Architect, @YearBuilt, @ArchitecturalStyleId, @ImageUrl);
            SELECT LAST_INSERT_ID();
            """;

        await EnsureOpenAsync();
        var id = await _connection.ExecuteScalarAsync<int>(sql, building);
        building.Id = id;
        return building;
    }

    public async Task<bool> UpdateAsync(Building building)
    {
        const string sql = """
            UPDATE buildings
            SET
                name = @Name,
                address = @Address,
                city = @City,
                description = @Description,
                architect = @Architect,
                year_built = @YearBuilt,
                architectural_style_id = @ArchitecturalStyleId,
                image_url = @ImageUrl
            WHERE id = @Id
            """;

        await EnsureOpenAsync();
        var rowsAffected = await _connection.ExecuteAsync(sql, building);
        return rowsAffected > 0;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        const string sql = """
            DELETE FROM buildings
            WHERE id = @Id
            """;

        await EnsureOpenAsync();
        var rowsAffected = await _connection.ExecuteAsync(sql, new { Id = id });
        return rowsAffected > 0;
    }

    public async Task<bool> ExistsByArchitecturalStyleIdAsync(int architecturalStyleId)
    {
        const string sql = """
            SELECT EXISTS(
                SELECT 1
                FROM buildings
                WHERE architectural_style_id = @ArchitecturalStyleId
            )
            """;

        await EnsureOpenAsync();
        return await _connection.ExecuteScalarAsync<bool>(sql, new { ArchitecturalStyleId = architecturalStyleId });
    }

    private async Task EnsureOpenAsync()
    {
        if (_connection.State != System.Data.ConnectionState.Open)
        {
            await _connection.OpenAsync();
        }
    }
}
