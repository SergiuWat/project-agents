namespace Gateway.Models;

public record ProviderDefinition(
    string Id,
    string Name,
    string Kind,
    string BaseUrl,
    IReadOnlyList<string> Models,
    IReadOnlyList<string> RequiredSecrets,
    string? Notes);

public record ProviderStatus(
    string Id,
    string Name,
    string Kind,
    string BaseUrl,
    IReadOnlyList<string> Models,
    string? Notes,
    bool Configured,
    IReadOnlyList<string> MissingSecrets,
    bool? Reachable,
    IReadOnlyList<string>? InstalledModels);
