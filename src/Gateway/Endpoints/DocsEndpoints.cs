using Microsoft.AspNetCore.StaticFiles;
using Microsoft.Extensions.FileProviders;

namespace Gateway.Endpoints;

public static class DocsEndpoints
{
    public const string RequestPath = "/docs-content";

    /// <summary>
    /// Serves the repo's docs/ folder (Markdown + index.json) for the Documentation page.
    /// Files are read from disk on each request, so edits show up without a restart.
    /// </summary>
    public static WebApplication MapDocs(this WebApplication app, string docsRoot)
    {
        if (!Directory.Exists(docsRoot))
        {
            app.Logger.LogWarning("Docs folder not found: {DocsRoot}", docsRoot);
            return app;
        }

        // Only these extensions are served; anything else in docs/ returns 404.
        var contentTypes = new FileExtensionContentTypeProvider(new Dictionary<string, string>
        {
            [".md"] = "text/markdown; charset=utf-8",
            [".json"] = "application/json; charset=utf-8",
        });

        app.UseStaticFiles(new StaticFileOptions
        {
            FileProvider = new PhysicalFileProvider(docsRoot),
            RequestPath = RequestPath,
            ContentTypeProvider = contentTypes,
            OnPrepareResponse = ctx => ctx.Context.Response.Headers.CacheControl = "no-cache",
        });
        return app;
    }
}
