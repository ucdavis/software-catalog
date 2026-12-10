# Optional shortcuts; package.json owns the commands used locally and in CI.
set windows-shell := ["cmd.exe", "/c"]

# Homebrew installs these project toolchains alongside its default versions.
brew_prefix := if os() == "macos" { env_var_or_default("HOMEBREW_PREFIX", "") } else { "" }
export PATH := if brew_prefix == "" { env_var("PATH") } else {
    brew_prefix + "/opt/node@22/bin:" + brew_prefix + "/opt/dotnet@10/bin:" + env_var("PATH")
}

default:
    @just --list

restore:
    npm run restore

# Refresh both npm trees, NuGet project references, and the local EF tool.
update:
    npm run update:dependencies

dev:
    npm start

check:
    npm run check

check-clean:
    npm run check:clean

test:
    npm test

test-server:
    npm run test:server

test-client:
    npm run test:client

test-browser:
    npm run test:browser

test-sql:
    npm run test:sql

# Audit dependencies, GitHub workflows, and current source for secrets.
security:
    npm run security

review:
    npm run review

review-uncommitted:
    npm run review:uncommitted

# Complete local validation; SQL/browser checks have separate infrastructure needs.
ci:
    npm run ci
