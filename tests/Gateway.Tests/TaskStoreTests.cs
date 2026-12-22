using Gateway.Models;
using Gateway.Services;

namespace Gateway.Tests;

public class TaskStoreTests
{
    [Fact]
    public void Update_MergesPartialChangesAndForcesFullProgressOnCompletion()
    {
        var store = new TaskStore(TimeProvider.System);
        var task = store.Create(new CreateTaskRequest("  Build dashboard  ", null, "webdev.ui"));

        var running = store.Update(task.Id, new UpdateTaskRequest(AgentTaskStatus.Running, 30, "lucrez"));
        var messageOnly = store.Update(task.Id, new UpdateTaskRequest(null, null, "aproape gata"));
        var done = store.Update(task.Id, new UpdateTaskRequest(AgentTaskStatus.Completed, null, null));

        Assert.Equal("Build dashboard", task.Title);
        Assert.Equal(AgentTaskStatus.Queued, task.Status);
        Assert.Equal((AgentTaskStatus.Running, 30), (running!.Status, running.Progress));
        Assert.Equal((AgentTaskStatus.Running, 30, "aproape gata"), (messageOnly!.Status, messageOnly.Progress, messageOnly.Message));
        Assert.Equal((AgentTaskStatus.Completed, 100), (done!.Status, done.Progress));
        Assert.Null(store.Update(Guid.NewGuid(), new UpdateTaskRequest(AgentTaskStatus.Running, null, null)));
    }
}
