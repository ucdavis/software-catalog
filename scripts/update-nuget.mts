import { spawnSync } from 'node:child_process';
import { writeSync } from 'node:fs';

interface PackageReport {
  projects: {
    path: string;
    // The SDK omits frameworks when this project is already current.
    frameworks?: { topLevelPackages?: { id: string; latestVersion: string }[] }[];
  }[];
}

// Keep the SDK's first-run welcome message out of its JSON output.
process.env.DOTNET_NOLOGO = 'true';

function dotnet(args: string[], stdout: 'inherit' | 'pipe' = 'inherit'): string {
  const result = spawnSync('dotnet', args, { encoding: 'utf8', stdio: ['inherit', stdout, 'inherit'] });
  if (result.error) throw result.error;
  if (result.signal) throw new Error(`dotnet ${args[0]} terminated by ${result.signal}`);
  if (result.status !== 0) {
    // JSON commands may write the restore error to their captured stdout.
    if (result.stdout) writeSync(process.stderr.fd, result.stdout);
    process.exit(result.status ?? 1);
  }
  return result.stdout ?? '';
}

// The SQL Server provider tests live outside the solution.
for (const target of ['app.sln', 'tests/server.sqltests/server.sqltests.csproj']) {
  const report: PackageReport = JSON.parse(dotnet([
    'package', 'list', '--project', target, '--outdated', '--highest-minor',
    '--format', 'json', '--output-version', '1',
  ], 'pipe'));
  for (const project of report.projects) {
    const updates = (project.frameworks ?? []).flatMap(framework =>
      (framework.topLevelPackages ?? []).map(pkg => `${pkg.id}@${pkg.latestVersion}`));
    if (updates.length) {
      dotnet(['package', 'update', '--project', project.path, ...updates]);
    }
  }
}

// Read the evaluated reference so a retry also repairs an out-of-date tool pin.
const references: { Items: { PackageReference: { Identity: string; Version: string }[] } } =
  JSON.parse(dotnet([
    'msbuild', 'server/server.csproj', '-getItem:PackageReference',
  ], 'pipe'));
const design = references.Items.PackageReference.find(pkg => pkg.Identity === 'Microsoft.EntityFrameworkCore.Design');
if (!design?.Version) throw new Error('Cannot determine the EF Core Design version for dotnet-ef.');
dotnet(['tool', 'update', 'dotnet-ef', '--local', '--version', design.Version]);
