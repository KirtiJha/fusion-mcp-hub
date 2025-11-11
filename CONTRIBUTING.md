# Contributing to Fusion MCP Hub

First off, thanks for taking the time to contribute! 🎉

The following is a set of guidelines for contributing to Fusion MCP Hub. These are mostly guidelines, not rules. Use your best judgment, and feel free to propose changes to this document in a pull request.

## Code of Conduct

This project and everyone participating in it is governed by our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues as you might find out that you don't need to create one. When you are creating a bug report, please include as many details as possible:

* **Use a clear and descriptive title**
* **Describe the exact steps to reproduce the problem**
* **Provide specific examples to demonstrate the steps**
* **Describe the behavior you observed after following the steps**
* **Explain which behavior you expected to see instead and why**
* **Include screenshots or animated GIFs** if relevant
* **Include your environment details**: browser version, OS, Node.js version

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

* **Use a clear and descriptive title**
* **Provide a detailed description of the suggested enhancement**
* **Provide specific examples to demonstrate the idea**
* **Describe the current behavior** and **explain the expected behavior**
* **Explain why this enhancement would be useful** to most users

### Pull Requests

* Fill in the required template
* Follow the TypeScript and React coding style (we use ESLint and Prettier)
* Include screenshots and animated GIFs in your pull request whenever possible
* End all files with a newline
* Write meaningful commit messages following [Conventional Commits](https://www.conventionalcommits.org/)

## Development Setup

1. **Fork and clone the repository**:
   ```bash
   git clone https://github.com/YOUR-USERNAME/fusion-mcp-hub.git
   cd fusion-mcp-hub
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.production.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Start development server**:
   ```bash
   npm run dev
   ```

5. **Run tests** (before submitting PR):
   ```bash
   npm run lint
   npm run type-check
   ```

## Coding Standards

### TypeScript

* Use TypeScript for all new code
* Enable strict mode and resolve all type errors
* Prefer interfaces over types for object shapes
* Use meaningful variable and function names

### React Components

* Use functional components with hooks
* Keep components small and focused (single responsibility)
* Extract reusable logic into custom hooks
* Use proper TypeScript types for props

### Code Style

* We use ESLint and Prettier for code formatting
* Run `npm run lint` before committing
* Configure your editor to format on save

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new server gallery filter
fix: resolve websocket connection timeout
docs: update installation instructions
refactor: simplify tool selection logic
test: add tests for composition service
chore: update dependencies
```

## Project Structure

```
fusion-mcp-hub/
├── src/
│   ├── app/              # Next.js App Router pages
│   ├── components/       # React components
│   │   ├── ui/          # shadcn/ui components
│   │   └── ...          # Feature components
│   ├── lib/             # Utilities and services
│   ├── types/           # TypeScript type definitions
│   └── styles/          # Global styles
├── bridges/             # MCP WebSocket bridge scripts
├── scripts/             # Deployment and utility scripts
└── public/              # Static assets
```

## Adding New Features

### Adding a New MCP Server

1. Add server metadata to the database (MongoDB)
2. Create bridge script in `bridges/` if needed (for WebSocket servers)
3. Update server gallery component to display the new server
4. Add documentation in README

### Adding New Tools

1. Tools are managed through server metadata in MongoDB
2. Ensure proper tool schema with name, description, parameters
3. Add tool to appropriate server's tool list
4. Update vector embeddings for semantic search

### Working with Vector Search

1. Vector embeddings use Xenova Transformers
2. Run embedding generation when adding new tools:
   ```bash
   npm run generate-embeddings
   ```
3. Test semantic search with various queries

## Testing

* Write unit tests for new utilities and services
* Test components with React Testing Library
* Manually test in browser across different screen sizes
* Test with different MCP servers and configurations

## Documentation

* Update README.md for user-facing changes
* Add JSDoc comments for complex functions
* Update API documentation if adding endpoints
* Include examples in documentation

## Questions?

Feel free to:
* Open an issue for discussion
* Join our community discussions
* Reach out to maintainers

Thank you for contributing! 🙌
