using Xunit;

namespace CloudBoardArena.IntegrationTests.Infrastructure;

[CollectionDefinition(
    "CBA Database",
    DisableParallelization = true)]
public sealed class CbaDatabaseCollection
    : ICollectionFixture<CbaWebFactory>
{
}