import { execFileSync } from 'node:child_process';

interface PackageReport {
  projects: {
    path: string;
    // The SDK omits frameworks when this project is already current.
    frameworks?: { topLevelPackages?: { id: string; latestVersion: string }[] }[];
  }[];
}

// Keep the SDK's first-run welcome message out of its JSON output.
process.env.DOTNET_NOLOGO = 'true';

// The SQL Server provider tests live outside the solution.
for (const target of ['app.sln', 'tests/server.sqltests/server.sqltests.csproj']) {
  const report: PackageReport = JSON.parse(execFileSync('dotnet', [
    'package', 'list', '--project', target, '--outdated', '--highest-minor',
    '--format', 'json', '--output-version', '1',
  ], { encoding: 'utf8' }));
  for (const project of report.projects) {
    const updates = (project.frameworks ?? []).flatMap(framework =>
      (framework.topLevelPackages ?? []).map(pkg => `${pkg.id}@${pkg.latestVersion}`));
    if (updates.length) {
      execFileSync('dotnet', ['package', 'update', '--project', project.path, ...updates], { stdio: 'inherit' });
    }
  }
}

// Read the evaluated reference so a retry also repairs an out-of-date tool pin.
const references: { Items: { PackageReference: { Identity: string; Version: string }[] } } =
  JSON.parse(execFileSync('dotnet', [
    'msbuild', 'server/server.csproj', '-getItem:PackageReference',
  ], { encoding: 'utf8' }));
const design = references.Items.PackageReference.find(pkg => pkg.Identity === 'Microsoft.EntityFrameworkCore.Design');
if (!design?.Version) throw new Error('Cannot determine the EF Core Design version for dotnet-ef.');
execFileSync('dotnet', ['tool', 'update', 'dotnet-ef', '--local', '--version', design.Version], { stdio: 'inherit' });
