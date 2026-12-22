namespace Gateway.Models;

public record CategoryDefinition(string Id, string Name, string Description, string Icon, int Order);

public record AgentDefinition(
    string Id,
    string Name,
    string Description,
    string Provider,
    string Model,
    bool Enabled,
    IReadOnlyList<string> Collaborators);

public record SkillInfo(string Name, string Description, string Path);

public enum AgentState { Idle, Busy, Disabled }

public record AgentInfo(
    string Id,
    string Name,
    string Description,
    string CategoryId,
    string Provider,
    string Model,
    bool Enabled,
    IReadOnlyList<string> Collaborators,
    IReadOnlyList<SkillInfo> Skills,
    AgentState State,
    Guid? CurrentTaskId);

public record CategoryInfo(
    string Id,
    string Name,
    string Description,
    string Icon,
    int Order,
    IReadOnlyList<AgentInfo> Agents);

public record CatalogResponse(IReadOnlyList<CategoryInfo> Categories, IReadOnlyList<string> Issues);
