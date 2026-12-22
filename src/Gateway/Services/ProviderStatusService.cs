using System.Text.Json;
using Gateway.Models;

namespace Gateway.Services;

/// <summary>Reports, per provider, whether its secrets are configured and (for local providers) whether it is reachable.</summary>
public class ProviderStatusService(IConfiguration configuration, IHttpClientFactory httpClientFactory, ILogger<ProviderStatusService> logger)
{
    public async Task<IReadOnlyList<ProviderStatus>> GetStatusesAsync(IEnumerable<ProviderDefinition> providers, CancellationToken ct)
    {
        var tasks = providers.Select(p => GetStatusAsync(p, ct));
        return await Task.WhenAll(tasks);
    }

    private async Task<ProviderStatus> GetStatusAsync(ProviderDefinition provider, CancellationToken ct)
    {
        var missing = (provider.RequiredSecrets ?? [])
            .Where(key => string.IsNullOrWhiteSpace(configuration[key]))
            .ToList();

        bool? reachable = null;
        IReadOnlyList<string>? installed = null;
        if (provider.Kind == "local" && provider.Id == "ollama")
            (reachable, installed) = await ProbeOllamaAsync(provider.BaseUrl, ct);

        return new ProviderStatus(
            provider.Id, provider.Name, provider.Kind, provider.BaseUrl, provider.Models ?? [], provider.Notes,
            missing.Count == 0, missing, reachable, installed);
    }

    private async Task<(bool, IReadOnlyList<string>?)> ProbeOllamaAsync(string baseUrl, CancellationToken ct)
    {
        try
        {
            var client = httpClientFactory.CreateClient("probe");
            using var response = await client.GetAsync($"{baseUrl.TrimEnd('/')}/api/tags", ct);
            if (!response.IsSuccessStatusCode) return (false, null);

            using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync(ct));
            var models = doc.RootElement.GetProperty("models").EnumerateArray()
                .Select(m => m.GetProperty("name").GetString() ?? "")
                .Where(n => n.Length > 0)
                .ToList();
            return (true, models);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException or KeyNotFoundException)
        {
            logger.LogDebug(ex, "Ollama probe failed at {BaseUrl}", baseUrl);
            return (false, null);
        }
    }
}
