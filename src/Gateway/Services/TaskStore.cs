using System.Collections.Concurrent;
using Gateway.Models;

namespace Gateway.Services;

/// <summary>In-memory task store (SQLite persistence comes later).</summary>
public class TaskStore(TimeProvider time)
{
    private readonly ConcurrentDictionary<Guid, AgentTask> _tasks = new();

    public IReadOnlyList<AgentTask> All() => _tasks.Values.OrderByDescending(t => t.CreatedAt).ToList();

    public AgentTask? Get(Guid id) => _tasks.GetValueOrDefault(id);

    public AgentTask Create(CreateTaskRequest request)
    {
        var now = time.GetUtcNow();
        var task = new AgentTask(
            Guid.NewGuid(), request.Title.Trim(), request.Description, request.AgentId,
            AgentTaskStatus.Queued, 0, null, now, now);
        _tasks[task.Id] = task;
        return task;
    }

    public AgentTask? Update(Guid id, UpdateTaskRequest request)
    {
        while (_tasks.TryGetValue(id, out var current))
        {
            var status = request.Status ?? current.Status;
            var progress = status == AgentTaskStatus.Completed ? 100 : request.Progress ?? current.Progress;
            var updated = current with
            {
                Status = status,
                Progress = progress,
                Message = request.Message ?? current.Message,
                UpdatedAt = time.GetUtcNow(),
            };
            if (_tasks.TryUpdate(id, updated, current)) return updated;
        }
        return null;
    }
}
