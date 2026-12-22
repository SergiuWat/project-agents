using System.Runtime.CompilerServices;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Gateway.Tests;

/// <summary>Keeps docs/ in sync with the code: every page is indexed and every repo path mentioned still exists.</summary>
public partial class DocsTests
{
    private static readonly string RepoRoot = FindRepoRoot();
    private static readonly string DocsDir = Path.Combine(RepoRoot, "docs");

    // Starts from this source file's location (not the build output), so it works with any output/artifacts path.
    private static string FindRepoRoot([CallerFilePath] string sourceFile = "")
    {
        var dir = new DirectoryInfo(Path.GetDirectoryName(sourceFile)!);
        while (dir is not null && !File.Exists(Path.Combine(dir.FullName, "AGENTS.md"))) dir = dir.Parent;
        return dir?.FullName ?? throw new InvalidOperationException("Repo root (AGENTS.md) not found.");
    }

    [Fact]
    public void Index_ListsExactlyTheMarkdownFilesInDocs()
    {
        using var index = JsonDocument.Parse(File.ReadAllText(Path.Combine(DocsDir, "index.json")));
        var indexed = index.RootElement.EnumerateArray()
            .SelectMany(c => c.GetProperty("pages").EnumerateArray())
            .Select(p => p.GetProperty("file").GetString()!)
            .ToList();
        var onDisk = Directory.GetFiles(DocsDir, "*.md").Select(Path.GetFileName).ToList();

        Assert.Equal(indexed.Count, indexed.Distinct().Count());
        Assert.Equal(onDisk.Order(), indexed.Order());
    }

    // Inline-code paths such as `src/Gateway/Program.cs`; placeholders (<x>, *, {a,b}) are skipped.
    [GeneratedRegex(@"`((?:src|apps|tests|agents|docs|scripts|\.github)/[^`\s<>*{}]*)`")]
    private static partial Regex RepoPath();

    [Fact]
    public void RepoPathsMentionedInDocs_Exist()
    {
        var missing = Directory.GetFiles(DocsDir, "*.md")
            .SelectMany(file => RepoPath().Matches(File.ReadAllText(file))
                .Select(m => (Doc: Path.GetFileName(file), Path: m.Groups[1].Value.TrimEnd('/', '.', ',', ':'))))
            .Where(x => !File.Exists(Path.Combine(RepoRoot, x.Path)) && !Directory.Exists(Path.Combine(RepoRoot, x.Path)))
            .Select(x => $"{x.Doc}: {x.Path}")
            .ToList();

        Assert.Empty(missing);
    }
}
