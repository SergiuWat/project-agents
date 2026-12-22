using Microsoft.AspNetCore.SignalR;

namespace Gateway.Hubs;

/// <summary>
/// Live events for the UI. Server → client only for now:
/// <c>taskCreated(AgentTask)</c>, <c>taskUpdated(AgentTask)</c>.
/// </summary>
public class AgentsHub : Hub
{
    public const string Path = "/hubs/agents";
    public const string TaskCreated = "taskCreated";
    public const string TaskUpdated = "taskUpdated";
}
