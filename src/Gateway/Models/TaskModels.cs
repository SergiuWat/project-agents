namespace Gateway.Models;

public enum AgentTaskStatus { Queued, Running, Completed, Failed, Cancelled }

public record AgentTask(
    Guid Id,
    string Title,
    string? Description,
    string? AgentId,
    AgentTaskStatus Status,
    int Progress,
    string? Message,
    DateTimeOffset CreatedAt,
    DateTimeOffset UpdatedAt);

public record CreateTaskRequest(string Title, string? Description, string? AgentId);

public record UpdateTaskRequest(AgentTaskStatus? Status, int? Progress, string? Message);
