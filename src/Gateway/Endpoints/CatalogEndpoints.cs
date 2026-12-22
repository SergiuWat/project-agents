using Gateway.Models;
using Gateway.Services;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Gateway.Endpoints;

public static class CatalogEndpoints
{
    public static IEndpointRouteBuilder MapCatalogEndpoints(this IEndpointRouteBuilder app)
    {
        var api = app.MapGroup("/api").WithTags("Catalog");

        api.MapGet("/categories", (AgentRegistry registry, TaskStore tasks) =>
                TypedResults.Ok(CatalogBuilder.Build(registry.Load(), tasks.All())))
            .WithName("GetCatalog")
            .WithSummary("Categoriile de agenți, agenții lor (cu skill-uri și stare) și problemele de configurare.");

        api.MapGet("/agents/{id}", Results<Ok<AgentInfo>, NotFound> (string id, AgentRegistry registry, TaskStore tasks) =>
            {
                var agent = CatalogBuilder.Build(registry.Load(), tasks.All())
                    .Categories.SelectMany(c => c.Agents)
                    .FirstOrDefault(a => a.Id == id);
                return agent is null ? TypedResults.NotFound() : TypedResults.Ok(agent);
            })
            .WithName("GetAgent")
            .WithSummary("Un agent după id (ex. 'webdev.ui').");

        api.MapGet("/providers", async (AgentRegistry registry, ProviderStatusService status, CancellationToken ct) =>
                TypedResults.Ok(await status.GetStatusesAsync(registry.Load().Providers, ct)))
            .WithName("GetProviders")
            .WithSummary("Providerii LLM, ce secrete lipsesc și dacă cei locali sunt porniți.");

        return app;
    }
}
