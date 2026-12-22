using Gateway.Models;
using Gateway.Services;

namespace Gateway.Tests;

public sealed class AgentRegistryTests : IDisposable
{
    private readonly string _root = Directory.CreateTempSubdirectory("agents-").FullName;

    public void Dispose() => Directory.Delete(_root, recursive: true);

    private void Write(string relativePath, string content)
    {
        var path = Path.Combine(_root, relativePath);
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        File.WriteAllText(path, content);
    }

    private void WriteValidSetup()
    {
        Write("providers.json", """[{ "id": "ollama", "name": "Ollama", "kind": "local", "baseUrl": "http://x", "models": [], "requiredSecrets": [] }]""");
        Write("webdev/category.json", """{ "id": "webdev", "name": "Web", "description": "d", "icon": "code", "order": 2 }""");
        Write("core/category.json", """{ "id": "core", "name": "Core", "description": "d", "icon": "hub", "order": 0 }""");
        Write("webdev/ui/agent.json", """{ "id": "webdev.ui", "name": "UI", "description": "d", "provider": "ollama", "model": "m", "enabled": true, "collaborators": ["webdev.backend"] }""");
        Write("webdev/backend/agent.json", """{ "id": "webdev.backend", "name": "BE", "description": "d", "provider": "ollama", "model": "m", "enabled": true }""");
        Write("webdev/ui/skills/angular-ui/SKILL.md", "---\nname: angular-ui\ndescription: \"Angular conventions\"\n---\n\n# Body");
    }

    [Fact]
    public void Load_ReadsCategoriesInOrderWithAgentsAndSkills()
    {
        WriteValidSetup();

        var content = new AgentRegistry(_root).Load();

        Assert.Empty(content.Issues);
        Assert.Equal(["core", "webdev"], content.Categories.Select(c => c.Category.Id));
        var ui = content.AllAgents.Single(a => a.Agent.Id == "webdev.ui");
        var skill = Assert.Single(ui.Skills);
        Assert.Equal("angular-ui", skill.Name);
        Assert.Equal("Angular conventions", skill.Description);
        Assert.Equal("webdev/ui/skills/angular-ui/SKILL.md", skill.Path);
        Assert.Empty(content.AllAgents.Single(a => a.Agent.Id == "webdev.backend").Agent.Collaborators);
    }

    [Fact]
    public void Load_ReportsConfigurationProblemsWithoutFailing()
    {
        WriteValidSetup();
        Write("webdev/broken/agent.json", "{ not json");
        Write("webdev/wrongid/agent.json", """{ "id": "x.y", "name": "n", "description": "d", "provider": "openai", "model": "m", "enabled": true, "collaborators": ["ghost.agent"] }""");
        Write("webdev/ui/skills/no-frontmatter/SKILL.md", "# just text");

        var content = new AgentRegistry(_root).Load();

        Assert.Contains(content.Issues, i => i.StartsWith("webdev/broken/agent.json: JSON invalid"));
        Assert.Contains(content.Issues, i => i.Contains("'x.y' ar trebui să fie 'webdev.wrongid'"));
        Assert.Contains(content.Issues, i => i.Contains("providerul 'openai' nu există"));
        Assert.Contains(content.Issues, i => i.Contains("colaboratorul 'ghost.agent' nu există"));
        Assert.Contains(content.Issues, i => i.StartsWith("webdev/ui/skills/no-frontmatter/SKILL.md: frontmatter"));
        Assert.Contains(content.AllAgents, a => a.Agent.Id == "webdev.ui");
    }

    [Fact]
    public void Load_ReadsThirdPartyFrontmatterWithMultilineDescriptionsAndNestedFields()
    {
        WriteValidSetup();
        Write("webdev/ui/skills/vendored/SKILL.md",
            "---\nname: dotnet-webapi\ndescription: >\n  Guides creation of\n  endpoints.\nlicense: MIT\nmetadata:\n  version: '1.0'\n---\n# Body");
        Write("webdev/ui/skills/quoted/SKILL.md",
            "---\nname: mcp\ndescription: 'Say \"MCP server in C#\" or it''s skipped.'\n---\n");
        Write("webdev/ui/skills/bad-yaml/SKILL.md", "---\nname: [unclosed\n---\n");

        var content = new AgentRegistry(_root).Load();

        var skills = content.AllAgents.Single(a => a.Agent.Id == "webdev.ui").Skills.ToDictionary(s => s.Name);
        Assert.Equal("Guides creation of endpoints.", skills["dotnet-webapi"].Description);
        Assert.Equal("Say \"MCP server in C#\" or it's skipped.", skills["mcp"].Description);
        Assert.Contains(content.Issues, i => i.StartsWith("webdev/ui/skills/bad-yaml/SKILL.md: frontmatter YAML invalid"));
    }

    [Fact]
    public void CatalogBuilder_MarksAgentsBusyOnlyForRunningTasks()
    {
        WriteValidSetup();
        Write("webdev/planned/agent.json", """{ "id": "webdev.planned", "name": "P", "description": "d", "provider": "ollama", "model": "m", "enabled": false }""");
        var now = DateTimeOffset.UtcNow;
        AgentTask Task(string agent, AgentTaskStatus status) =>
            new(Guid.NewGuid(), "t", null, agent, status, 0, null, now, now);
        var running = Task("webdev.ui", AgentTaskStatus.Running);

        var catalog = CatalogBuilder.Build(new AgentRegistry(_root).Load(),
            [running, Task("webdev.backend", AgentTaskStatus.Completed), Task("webdev.backend", AgentTaskStatus.Queued)]);

        var agents = catalog.Categories.SelectMany(c => c.Agents).ToDictionary(a => a.Id);
        Assert.Equal(AgentState.Busy, agents["webdev.ui"].State);
        Assert.Equal(running.Id, agents["webdev.ui"].CurrentTaskId);
        Assert.Equal(AgentState.Idle, agents["webdev.backend"].State);
        Assert.Equal(AgentState.Disabled, agents["webdev.planned"].State);
    }
}
