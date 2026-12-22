using Gateway.Models;

namespace Gateway.Services;

public static class CatalogBuilder
{
    /// <summary>Combines static agent definitions with live task state to compute each agent's current state.</summary>
    public static CatalogResponse Build(RegistryContent registry, IReadOnlyList<AgentTask> tasks)
    {
        var running = tasks
            .Where(t => t.Status == AgentTaskStatus.Running && t.AgentId is not null)
            .GroupBy(t => t.AgentId!)
            .ToDictionary(g => g.Key, g => g.OrderByDescending(t => t.UpdatedAt).First().Id);

        var categories = registry.Categories.Select(c => new CategoryInfo(
            c.Category.Id, c.Category.Name, c.Category.Description, c.Category.Icon, c.Category.Order,
            c.Agents.Select(a =>
            {
                var currentTask = running.TryGetValue(a.Agent.Id, out var taskId) ? taskId : (Guid?)null;
                var state = !a.Agent.Enabled ? AgentState.Disabled
                    : currentTask is not null ? AgentState.Busy
                    : AgentState.Idle;
                return new AgentInfo(
                    a.Agent.Id, a.Agent.Name, a.Agent.Description, c.Category.Id, a.Agent.Provider, a.Agent.Model,
                    a.Agent.Enabled, a.Agent.Collaborators, a.Skills, state, currentTask);
            }).ToList())).ToList();

        return new CatalogResponse(categories, registry.Issues);
    }
}
