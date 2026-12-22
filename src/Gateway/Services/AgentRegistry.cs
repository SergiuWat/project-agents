using System.Text.Json;
using Gateway.Models;
using YamlDotNet.Core;
using YamlDotNet.Serialization;

namespace Gateway.Services;

public record LoadedAgent(AgentDefinition Agent, IReadOnlyList<SkillInfo> Skills);

public record LoadedCategory(CategoryDefinition Category, IReadOnlyList<LoadedAgent> Agents);

public record RegistryContent(
    IReadOnlyList<LoadedCategory> Categories,
    IReadOnlyList<ProviderDefinition> Providers,
    IReadOnlyList<string> Issues)
{
    public IEnumerable<LoadedAgent> AllAgents => Categories.SelectMany(c => c.Agents);
}

/// <summary>
/// Reads agent definitions from the agents/ folder on every call, so edits (e.g. by the maintainer agent)
/// show up immediately. Invalid files are reported as issues instead of failing the whole load.
/// </summary>
public class AgentRegistry(string agentsRoot)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        ReadCommentHandling = JsonCommentHandling.Skip,
        AllowTrailingCommas = true,
    };

    private static readonly IDeserializer Yaml = new DeserializerBuilder().Build();

    private string Root { get; } = Path.GetFullPath(agentsRoot);

    public RegistryContent Load()
    {
        var issues = new List<string>();
        if (!Directory.Exists(Root))
        {
            issues.Add($"Folderul de agenți nu există: {Root}");
            return new RegistryContent([], [], issues);
        }

        var providers = LoadProviders(issues);
        var categories = new List<LoadedCategory>();

        foreach (var categoryDir in Directory.EnumerateDirectories(Root).Order())
        {
            var categoryFile = Path.Combine(categoryDir, "category.json");
            if (!File.Exists(categoryFile)) continue;

            var category = ReadJson<CategoryDefinition>(categoryFile, issues);
            if (category is null) continue;

            var agents = new List<LoadedAgent>();
            foreach (var agentDir in Directory.EnumerateDirectories(categoryDir).Order())
            {
                var agentFile = Path.Combine(agentDir, "agent.json");
                if (!File.Exists(agentFile)) continue;

                var agent = ReadJson<AgentDefinition>(agentFile, issues);
                if (agent is null) continue;

                agent = agent with { Collaborators = agent.Collaborators ?? [] };
                var expectedId = $"{category.Id}.{Path.GetFileName(agentDir)}";
                if (agent.Id != expectedId)
                    issues.Add($"{Relative(agentFile)}: id-ul '{agent.Id}' ar trebui să fie '{expectedId}'.");
                if (providers.All(p => p.Id != agent.Provider))
                    issues.Add($"{Relative(agentFile)}: providerul '{agent.Provider}' nu există în providers.json.");

                agents.Add(new LoadedAgent(agent, LoadSkills(agentDir, issues)));
            }

            categories.Add(new LoadedCategory(category, agents));
        }

        var content = new RegistryContent(
            categories.OrderBy(c => c.Category.Order).ThenBy(c => c.Category.Name).ToList(),
            providers,
            issues);

        var allIds = content.AllAgents.Select(a => a.Agent.Id).ToHashSet();
        foreach (var agent in content.AllAgents.Select(a => a.Agent))
            foreach (var collaborator in agent.Collaborators.Where(c => !allIds.Contains(c)))
                issues.Add($"Agentul '{agent.Id}': colaboratorul '{collaborator}' nu există.");

        return content;
    }

    private List<ProviderDefinition> LoadProviders(List<string> issues)
    {
        var file = Path.Combine(Root, "providers.json");
        if (!File.Exists(file))
        {
            issues.Add("Lipsește providers.json.");
            return [];
        }
        return ReadJson<List<ProviderDefinition>>(file, issues) ?? [];
    }

    private List<SkillInfo> LoadSkills(string agentDir, List<string> issues)
    {
        var skillsDir = Path.Combine(agentDir, "skills");
        if (!Directory.Exists(skillsDir)) return [];

        var skills = new List<SkillInfo>();
        foreach (var skillDir in Directory.EnumerateDirectories(skillsDir).Order())
        {
            var skillFile = Path.Combine(skillDir, "SKILL.md");
            if (!File.Exists(skillFile))
            {
                issues.Add($"{Relative(skillDir)}: lipsește SKILL.md.");
                continue;
            }

            string? name, description;
            try
            {
                (name, description) = ReadFrontmatter(File.ReadAllText(skillFile));
            }
            catch (YamlException ex)
            {
                issues.Add($"{Relative(skillFile)}: frontmatter YAML invalid ({ex.Message}).");
                (name, description) = (null, null);
            }
            if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(description))
                issues.Add($"{Relative(skillFile)}: frontmatter-ul trebuie să conțină 'name' și 'description'.");

            skills.Add(new SkillInfo(
                string.IsNullOrWhiteSpace(name) ? Path.GetFileName(skillDir) : name,
                description ?? "",
                Relative(skillFile)));
        }
        return skills;
    }

    /// <summary>
    /// Reads `name` and `description` from the YAML block between the leading `---` lines of a SKILL.md.
    /// Full YAML parsing is needed because third-party skills use multi-line (`>`) and quoted descriptions.
    /// </summary>
    private static (string? Name, string? Description) ReadFrontmatter(string markdown)
    {
        var lines = markdown.Replace("\r\n", "\n").Split('\n');
        if (lines[0].Trim() != "---") return (null, null);
        var end = Array.FindIndex(lines, 1, l => l.Trim() == "---");
        if (end < 0) return (null, null);

        var data = Yaml.Deserialize<Dictionary<string, object?>>(string.Join('\n', lines[1..end])) ?? [];
        string? Text(string key) => data.TryGetValue(key, out var value) && value is string s ? s.Trim() : null;
        return (Text("name"), Text("description"));
    }

    private T? ReadJson<T>(string file, List<string> issues) where T : class
    {
        try
        {
            var value = JsonSerializer.Deserialize<T>(File.ReadAllText(file), JsonOptions);
            if (value is null) issues.Add($"{Relative(file)}: fișier gol.");
            return value;
        }
        catch (JsonException ex)
        {
            issues.Add($"{Relative(file)}: JSON invalid ({ex.Message}).");
            return null;
        }
    }

    private string Relative(string path) => Path.GetRelativePath(Root, path).Replace('\\', '/');
}
