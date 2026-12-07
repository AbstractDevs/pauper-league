.DEFAULT_GOAL := help

.PHONY: help install dev build preview check lint typecheck format format-check test test-watch test-e2e import-leaderboard-results import-history

help: ## List available commands
	@awk 'BEGIN { FS = ":.*## " } /^[a-zA-Z0-9_-]+:.*## / { printf "  %-16s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

install: ## Install locked dependencies
	npm ci

dev: ## Start the local development server
	npm run dev

build: ## Build the static application for production
	npm run build

preview: ## Serve a previously built application
	npm run preview

check: ## Run formatting checks, lint, typecheck, tests, and build
	npm run check

lint: ## Check source with Oxlint
	npm run lint

typecheck: ## Generate route types and check TypeScript
	npm run typecheck

format: ## Format source files
	npm run format

format-check: ## Check source formatting without changing files
	npm run format:check

test: ## Run unit tests
	npm run test

test-watch: ## Run unit tests in watch mode
	npm run test:watch

test-e2e: ## Run browser tests against the built application
	npm run test:e2e

import-leaderboard-results: ## Enrich result records (PROTOTYPE_ROOT=/path/to/prototype)
	npm run import:leaderboard-results -- "$(PROTOTYPE_ROOT)"

import-history: ## Rebuild Season 1 history (PROTOTYPE_ROOT=/path/to/prototype)
	npm run import:history -- "$(PROTOTYPE_ROOT)"
