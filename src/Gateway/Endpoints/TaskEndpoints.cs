using Gateway.Hubs;
using Gateway.Models;
using Gateway.Services;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.SignalR;

namespace Gateway.Endpoints;

public static class TaskEndpoints
{
    public static IEndpointRouteBuilder MapTaskEndpoints(this IEndpointRouteBuilder app)
    {
        var api = app.MapGroup("/api/tasks").WithTags("Tasks");

        api.MapGet("/", (TaskStore tasks) => TypedResults.Ok(tasks.All()))
            .WithName("GetTasks")
            .WithSummary("Toate taskurile, cele mai noi primele.");

        api.MapPost("/", async Task<Results<Created<AgentTask>, ValidationProblem>> (
                CreateTaskRequest request, TaskStore tasks, AgentRegistry registry, IHubContext<AgentsHub> hub) =>
            {
                var errors = new Dictionary<string, string[]>();
                if (string.IsNullOrWhiteSpace(request.Title))
                    errors["title"] = ["Titlul este obligatoriu."];
                if (request.AgentId is not null)
                {
                    var agent = registry.Load().AllAgents.FirstOrDefault(a => a.Agent.Id == request.AgentId)?.Agent;
                    if (agent is null) errors["agentId"] = [$"Agentul '{request.AgentId}' nu există."];
                    else if (!agent.Enabled) errors["agentId"] = [$"Agentul '{request.AgentId}' este dezactivat."];
                }
                if (errors.Count > 0) return TypedResults.ValidationProblem(errors);

                var task = tasks.Create(request);
                await hub.Clients.All.SendAsync(AgentsHub.TaskCreated, task);
                return TypedResults.Created($"/api/tasks/{task.Id}", task);
            })
            .WithName("CreateTask")
            .WithSummary("Creează un task, opțional asignat unui agent.");

        api.MapPatch("/{id:guid}", async Task<Results<Ok<AgentTask>, NotFound, ValidationProblem>> (
                Guid id, UpdateTaskRequest request, TaskStore tasks, IHubContext<AgentsHub> hub) =>
            {
                if (request.Progress is < 0 or > 100)
                    return TypedResults.ValidationProblem(new Dictionary<string, string[]>
                    {
                        ["progress"] = ["Progresul trebuie să fie între 0 și 100."],
                    });

                var task = tasks.Update(id, request);
                if (task is null) return TypedResults.NotFound();

                await hub.Clients.All.SendAsync(AgentsHub.TaskUpdated, task);
                return TypedResults.Ok(task);
            })
            .WithName("UpdateTask")
            .WithSummary("Actualizează statusul / progresul / mesajul unui task (folosit de agenți).");

        return app;
    }
}
