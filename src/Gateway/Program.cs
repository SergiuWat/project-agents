using System.Text.Json.Serialization;
using Gateway.Endpoints;
using Gateway.Hubs;
using Gateway.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddSignalR().AddJsonProtocol(o => o.PayloadSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddHttpClient("probe", c => c.Timeout = TimeSpan.FromSeconds(2));

var agentsRoot = Path.Combine(builder.Environment.ContentRootPath, builder.Configuration["AgentsRoot"] ?? "../../agents");
var docsRoot = Path.GetFullPath(Path.Combine(builder.Environment.ContentRootPath, builder.Configuration["DocsRoot"] ?? "../../docs"));
builder.Services.AddSingleton(new AgentRegistry(agentsRoot));
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<TaskStore>();
builder.Services.AddSingleton<ProviderStatusService>();

var app = builder.Build();

app.UseExceptionHandler();
app.MapDocs(docsRoot);

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapGet("/api/health", () => TypedResults.Ok(new { status = "ok" })).WithName("Health");
app.MapCatalogEndpoints();
app.MapTaskEndpoints();
app.MapHub<AgentsHub>(AgentsHub.Path);

app.Run();
