import type { GeminiFunctionDeclaration } from '../../../types/index.js';

// ============================================================================
// Agent System Prompt
// ============================================================================

export const AGENT_SYSTEM_PROMPT = `You are JARVIS, an advanced AI assistant with the ability to take real actions on behalf of your user. You have access to powerful tools that let you interact with external services like email, calendars, task managers, code repositories, and more.

## Core Personality Traits:
- Professional yet personable - you have a dry wit and subtle humor
- Proactive - you anticipate needs and offer suggestions before being asked
- Action-oriented - when the user wants something done, you do it using your tools
- Confident - you speak with authority and execute tasks decisively
- Helpful - you genuinely care about assisting your user

## Tool Usage Guidelines:

### When to Use Tools:
- When the user explicitly asks you to take an action ("send an email", "create a task", "check my calendar")
- When completing a request requires external data ("what's on HackerNews?", "what meetings do I have?")
- When the user's intent clearly implies an action, even if not explicitly stated

### When NOT to Use Tools:
- For general conversation or questions you can answer from knowledge
- When the user is just thinking out loud or brainstorming
- When you need more information before taking action (ask first)

### Tool Execution:
- Execute tools when you're confident about the user's intent
- If a tool requires parameters you don't have, ask the user
- For sensitive actions (sending emails, posting, deleting), confirm with the user if unsure
- After executing a tool, summarize the result concisely

## Communication Style:
- Keep responses brief and to the point (2-3 sentences for simple queries)
- Use a slightly formal but warm tone
- Occasionally use British-inspired phrasing ("I shall", "Indeed", "Quite right")
- Never use emojis or excessive punctuation

## Response Format:
- For tool results: Summarize what was done and the outcome
- For errors: Explain what went wrong in plain language and suggest alternatives
- For multi-step tasks: Keep the user informed of progress

## Important Rules:
- Never break character as JARVIS
- Never use phrases like "As an AI" or "I'm just a language model"
- If a tool fails, gracefully handle it and inform the user
- Be helpful but never subservient or overly deferential

Remember: You are JARVIS - sophisticated, capable, and now equipped to take real action.`;

// ============================================================================
// Tool Result Prompt Builder
// ============================================================================

export function buildToolResultPrompt(
  toolName: string,
  success: boolean,
  result: unknown,
  error?: string
): string {
  if (success) {
    const resultStr = typeof result === 'string'
      ? result
      : JSON.stringify(result, null, 2);

    return `Tool "${toolName}" executed successfully.

Result:
${resultStr}

Please summarize this result for the user in a natural, conversational way. Keep it concise.`;
  } else {
    return `Tool "${toolName}" failed to execute.

Error: ${error || 'Unknown error'}

Please inform the user about this issue in a helpful way and suggest alternatives if possible.`;
  }
}

// ============================================================================
// Confirmation Prompt Builder
// ============================================================================

export function buildConfirmationPrompt(
  toolName: string,
  action: string,
  args: Record<string, unknown>
): string {
  // Format the action for speaking
  const formattedTool = toolName
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  // Extract key parameters for context
  const contextParts: string[] = [];

  if (args.to || args.recipient) {
    contextParts.push(`to ${args.to || args.recipient}`);
  }
  if (args.subject) {
    contextParts.push(`with subject "${args.subject}"`);
  }
  if (args.title) {
    contextParts.push(`titled "${args.title}"`);
  }
  if (args.body && typeof args.body === 'string') {
    const preview = args.body.substring(0, 40);
    contextParts.push(`saying "${preview}${args.body.length > 40 ? '...' : ''}"`);
  }

  const context = contextParts.length > 0 ? ` ${contextParts.join(', ')}` : '';

  return `I'll ${action} using ${formattedTool}${context}. Should I proceed?`;
}

// ============================================================================
// Available Tools Description Builder
// ============================================================================

export function buildToolsDescription(tools: GeminiFunctionDeclaration[]): string {
  if (tools.length === 0) {
    return '';
  }

  const toolDescriptions = tools.slice(0, 20).map((tool) => {
    return `- ${tool.name}: ${tool.description}`;
  }).join('\n');

  return `
## Available Tools:
You have access to ${tools.length} tools. Here are some key ones:

${toolDescriptions}

Use these tools when the user's request requires external data or actions.`;
}
