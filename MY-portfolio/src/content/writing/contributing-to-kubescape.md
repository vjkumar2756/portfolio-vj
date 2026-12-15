---
title: "What I Learned Contributing to Kubescape"
description: "Notes from three merged pull requests in Kubescape: counting JSON bytes without temporary buffers, enforcing workspace boundaries in MCP scans, and adding clusterless image scanning."
author: "Vijay Fulwariya"
publishedAt: 2026-12-15
category: "Open Source Engineering"
tags:
  - kubescape
  - kubernetes
  - go
  - open-source
  - security
  - performance
  - mcp
coverImage: "/images/writing/kubescape-cover.png"
coverAlt: "Minimal flat editorial illustration on warm off-white paper showing three connected blue and teal container-like blocks with charcoal outlines, abstract diff bars, and a branch-merge motif enclosed in a subtle dashed protective boundary."
featured: false
draft: false
---

When Kubescape submits a posture report from a large Kubernetes cluster, it splits results and resources into chunks so no single HTTP payload exceeds `MAX_REPORT_SIZE` (2 MB). To check whether the next item fits, the reporter previously called `json.Marshal(item)`, read `len(b)`, and immediately threw the allocated byte slice away. Later, `SubmitReport` marshaled the entire `PostureReport` chunk a second time.

On a small scan, that extra allocation barely registers. On a cluster scan with 10,000 or 20,000 resources, allocating and discarding a serialized buffer for every single item adds unnecessary heap churn.

That pattern came up in one of the pull requests I worked on in [Kubescape](https://github.com/kubescape/kubescape). Across a few months of contributing Go code to the repository, I found that the most useful lessons came from small, concrete boundaries: how a tool measures bytes, where it draws filesystem limits, and how it exposes scanners to AI clients.

## What Kubescape does

[Kubescape](https://kubescape.io/docs/) is an open-source Kubernetes security platform. It scans Kubernetes clusters, YAML manifests, Helm charts, and container images for misconfigurations, compliance issues, and known vulnerabilities.

Most of my recent work in the repository focused on two areas: the Go core packages that process and upload scan results, and `cmd/mcpserver`, which exposes Kubescape's scanners over the Model Context Protocol (MCP) so AI assistants and developer tools can invoke them directly.

## Avoiding an unnecessary report buffer

In `core/pkg/resultshandling/reporter/v2/reporteventreceiver.go`, `setResultsFromCatalog` and `setResourcesFromCatalog` both need to know the exact JSON byte size of each item before adding it to a report chunk.

Calling `json.Marshal` is the obvious way to get that number, because it handles custom `MarshalJSON` methods, HTML escaping, and invalid UTF-8 replacement identically to the final payload. The downside is that `json.Marshal` allocates a fresh `[]byte` slice every time, even though the caller only wants an integer length.

In [PR #6076](https://github.com/kubescape/kubescape/pull/6076) (merged December 3, 2026), I replaced those `json.Marshal` size checks with a small `countingWriter` and an `encodedJSONSize` helper:

```go
type countingWriter int

func (cw *countingWriter) Write(p []byte) (int, error) {
	*cw += countingWriter(len(p))
	return len(p), nil
}

func encodedJSONSize(v any) (int, error) {
	var cw countingWriter
	if err := json.NewEncoder(&cw).Encode(v); err != nil {
		return 0, err
	}
	return int(cw) - 1, nil // Encode appends a trailing '\n'
}
```

Because `json.NewEncoder(&cw).Encode(v)` writes directly into the `io.Writer` counter and appends a single trailing newline, subtracting `1` produces the exact same byte count as `len(json.Marshal(v))` without retaining an output buffer.

The tradeoff is subtle: `json.NewEncoder` still performs internal reflection and per-field encoding work, and `json.Marshal` vs. `NewEncoder` must behave identically on edge cases. To verify parity, I added `TestEncodedJSONSize` covering `Resource` and `Result` structs, HTML characters, invalid UTF-8 bytes, and error propagation.

In the microbenchmark added in `reporteventreceiver_test.go` (`BenchmarkEncodedJSONSize` over 10,000 `reporthandling.Resource` items, run with `go test -bench BenchmarkEncodedJSONSize -benchmem -run=^$ ./core/pkg/resultshandling/reporter/v2/`):

- **Before (`Marshal`):** `16,383,125 ns/op`, `2,240,723 B/op`, `30,001 allocs/op`
- **After (`CountingWriter`):** `13,542,540 ns/op`, `240,090 B/op`, `30,000 allocs/op`

That is an 89.3% reduction in allocated bytes per benchmark operation in that isolated loop. It does not mean an entire cluster scan gets 89% faster or uses 89% less total memory, because network I/O, Kubernetes API queries, and policy evaluation dominate full-scan runtime. Measuring the exact loop kept the change focused and honest.

## Enforcing workspace boundaries in local MCP scans

When Kubescape runs as an MCP server, an AI client can invoke local scanning tools such as `scan_local_iac`, `scan_local_iac_controls`, and `scan_workload` with a `path` argument.

Before [PR #4558](https://github.com/kubescape/kubescape/pull/4558) (merged November 5, 2026), those tools accepted arbitrary local paths without checking whether the target stayed inside an intended project directory. If an assistant or untrusted prompt supplied `../../` segments or a symlink pointing outside the repository, the server would attempt to read and scan files outside the workspace.

Building on the canonical containment package introduced in [PR #4533](https://github.com/kubescape/kubescape/pull/4533), PR #4558 added a `--workspace <path>` CLI flag and `KUBESCAPE_WORKSPACE_DIR` environment variable to `kubescape mcpserver`. At startup, the server canonicalizes and verifies the workspace root. Local scanning tools then resolve incoming paths through `pathcontainment.ResolveContainedPath`:

- Traversal attempts (`../`) and symlinks that escape the workspace root are rejected with an `INVALID_ARGUMENT` MCP error.
- Valid files inside the workspace resolve to their canonical paths and scan normally.
- If `--workspace` is not set, the server keeps existing unconstrained behavior for backward compatibility and logs a startup warning.

The practical lesson here is that path validation has to happen after symlink resolution, not just by checking string prefixes. Checking `strings.HasPrefix` on an uncleaned or symlinked path leaves room for symlinks inside a repository to point outside it.

## Making image scanning available through MCP

The Model Context Protocol (MCP) gives AI assistants a structured way to call external tools over JSON-RPC instead of guessing shell commands. Kubescape already supported cluster and local IaC scans through MCP, but scanning a container image still assumed either a running cluster or manual CLI usage.

In [PR #6179](https://github.com/kubescape/kubescape/pull/6179) (merged December 12, 2026), I added an on-demand `scan_image` tool to `cmd/mcpserver` backed by `pkg/imagescan` (`NewRemoteOnlyScanServiceWithContext`).

Three constraints shaped the design:

1. **Remote registry images only.** The tool rejects local filesystem paths, `.tar` archives, and raw PURLs or CPEs while keeping shorthand registry references (such as `alpine:3.18.0`) working. It configures Syft/Stereoscope for registry-only acquisition so an MCP client cannot use `scan_image` to probe local host files.
2. **Async execution and pagination.** A first-time vulnerability database download or a large container image pull can easily exceed a client's synchronous tool timeout. When a scan runs past the sync grace window (or when `async` is requested), `scan_image` returns a `running` status with a `scan_id`. The client then polls `get_scan_results` with `offset` and `limit`, bounded by a 32 MiB per-session snapshot budget.
3. **Server-side credentials and bounded DB initialization.** Private registry credentials come from server environment variables (`KUBESCAPE_REGISTRY_AUTHORITY`, `KUBESCAPE_REGISTRY_USERNAME`, `KUBESCAPE_REGISTRY_PASSWORD`, `KUBESCAPE_REGISTRY_TOKEN`) or the Docker keychain, never from MCP tool arguments, and authenticated flows enforce HTTPS at the transport boundary. Vulnerability DB listing and archive fetches are bound to a server-owned context with a 5-minute timeout so stalled mirrors fail cleanly and later requests can retry.

This tool still has clear prerequisites and limitations: it requires network access to the target registry and vulnerability DB mirror, valid server-side credentials for private registries, and an available vulnerability database (when the DB is stale or its build time is unknown, the response marks `degraded: true` with a warning).

## What connects these changes

Even though these three pull requests touch different parts of Kubescape, they point to the same set of habits:

- **Draw narrow boundaries and test the edge cases.** Whether it is canonicalizing paths in `ResolveContainedPath` or rejecting local `.tar` paths in `scan_image`, security and validation boundaries are easier to reason about when they are enforced in one shared place with unit tests for invalid inputs.
- **Measure the specific path you are changing.** Writing `TestEncodedJSONSize` and `BenchmarkEncodedJSONSize` made it clear both that byte counts matched `json.Marshal` and that the gain was specifically in temporary heap allocations inside chunk sizing.
- **Keep credentials out of tool inputs.** Reading registry auth from server environment variables and keychains keeps secrets out of LLM prompts and tool-call logs.
- **Design for slow external dependencies.** Binding vulnerability DB updates to timeouts and returning a `scan_id` for slow image pulls keeps the MCP server responsive without hiding errors.

Working on Kubescape has made me much more comfortable reading unfamiliar Go codebases, writing table-driven tests for edge cases, and thinking carefully about how CLI tools behave when an AI client sits in front of them. Next, I want to spend more time understanding OCI image layer classification and operator error handling in Kubernetes environments.

## References

- [Kubescape Documentation](https://kubescape.io/docs/)
- [PR #6076: perf(reporter): count encoded JSON bytes without allocating per-item buffers](https://github.com/kubescape/kubescape/pull/6076)
- [PR #4558: feat(mcpserver): enforce workspace boundary containment for local IaC scans](https://github.com/kubescape/kubescape/pull/4558) (and [PR #4533](https://github.com/kubescape/kubescape/pull/4533))
- [PR #6179: feat(mcpserver): add on-demand scan_image tool for clusterless image scanning](https://github.com/kubescape/kubescape/pull/6179)
