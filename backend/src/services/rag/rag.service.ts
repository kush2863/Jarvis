import { embeddingService } from './embedding.service.js';
import { vectorStoreService } from './vectorStore.service.js';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import type { CalendarEvent, Task } from '../../types/index.js';
import type {
  RAGQueryOptions,
  RetrievedContext,
  EmbeddingUpsert,
} from './types.js';

// ============================================================================
// RAG Service - Main Orchestrator
// ============================================================================

class RAGService {
  // Query pipeline: embed → filter → search → format
  async query(options: RAGQueryOptions): Promise<RetrievedContext[]> {
    try {
      logger.info('RAG query started', {
        queryLength: options.query.length,
        sourceTypes: options.sourceTypes,
        topK: options.topK,
      });

      // Generate embedding for query
      const queryEmbedding = await embeddingService.generateEmbedding(options.query);

      // Search with metadata filters (including user context)
      const results = await vectorStoreService.search(
        queryEmbedding,
        {
          userId: options.userId,
          sourceTypes: options.sourceTypes,
          priority: options.priority,
          dateFrom: options.dateRange?.from,
          dateTo: options.dateRange?.to,
          isImportant: options.isImportant,
        },
        options.topK ?? env.RAG_TOP_K,
        options.threshold ?? env.RAG_THRESHOLD
      );

      logger.info('RAG query completed', { resultCount: results.length });
      return results;
    } catch (error) {
      logger.error('RAG query failed', { error });
      // Return empty array on failure to not break the conversation
      return [];
    }
  }

  // Build context string for LLM prompt
  buildContextPrompt(results: RetrievedContext[]): string {
    if (results.length === 0) {
      return '';
    }

    const contextItems = results.map((r, i) => {
      const typeLabel = this.getTypeLabel(r.sourceType);
      return `[${i + 1}] ${typeLabel}\n${r.content}`;
    });

    return `## Relevant Context\n\n${contextItems.join('\n\n')}`;
  }

  private getTypeLabel(sourceType: string): string {
    switch (sourceType) {
      case 'calendar':
        return 'Calendar Event';
      case 'task':
        return 'Task';
      case 'document':
        return 'Document';
      case 'conversation':
        return 'Previous Conversation';
      default:
        return 'Context';
    }
  }

  // Ingest calendar events
  async ingestCalendarEvents(userId: string, events: CalendarEvent[]): Promise<void> {
    if (events.length === 0) return;

    try {
      logger.info('Ingesting calendar events', { userId, count: events.length });

      // Build content strings for each event
      const contents = events.map((event) => this.buildCalendarContent(event));

      // Generate embeddings in batch
      const embeddings = await embeddingService.generateBatchEmbeddings(contents);

      // Prepare upsert records
      const records: EmbeddingUpsert[] = events.map((event, i) => ({
        userId,
        sourceType: 'calendar',
        sourceId: event.id,
        content: contents[i],
        embedding: embeddings[i],
        dateStart: new Date(event.startTime),
        dateEnd: new Date(event.endTime),
        isImportant: event.isImportant || false,
        metadata: {
          title: event.title,
          location: event.location,
          participants: event.participants,
        },
      }));

      // Batch upsert
      await vectorStoreService.upsertBatch(records);

      logger.info('Calendar events ingested successfully');
    } catch (error) {
      logger.error('Failed to ingest calendar events', { error });
    }
  }

  private buildCalendarContent(event: CalendarEvent): string {
    const startTime = new Date(event.startTime).toLocaleString();
    const endTime = new Date(event.endTime).toLocaleString();
    const participants = event.participants.join(', ');

    let content = `[Meeting] ${event.title}`;
    content += `\nDate: ${startTime} - ${endTime}`;
    content += `\nParticipants: ${participants}`;

    if (event.location) {
      content += `\nLocation: ${event.location}`;
    }

    if (event.description) {
      content += `\nDescription: ${event.description}`;
    }

    if (event.isImportant) {
      content += '\n[IMPORTANT]';
    }

    return content;
  }

  // Ingest tasks
  async ingestTasks(userId: string, tasks: Task[]): Promise<void> {
    if (tasks.length === 0) return;

    try {
      logger.info('Ingesting tasks', { userId, count: tasks.length });

      // Build content strings for each task
      const contents = tasks.map((task) => this.buildTaskContent(task));

      // Generate embeddings in batch
      const embeddings = await embeddingService.generateBatchEmbeddings(contents);

      // Prepare upsert records
      const records: EmbeddingUpsert[] = tasks.map((task, i) => ({
        userId,
        sourceType: 'task',
        sourceId: task.id,
        content: contents[i],
        embedding: embeddings[i],
        priority: task.priority,
        dateEnd: new Date(task.deadline),
        project: task.project,
        isImportant: task.priority === 'urgent' || task.priority === 'high',
        metadata: {
          title: task.title,
          status: task.status,
        },
      }));

      // Batch upsert
      await vectorStoreService.upsertBatch(records);

      logger.info('Tasks ingested successfully');
    } catch (error) {
      logger.error('Failed to ingest tasks', { error });
    }
  }

  private buildTaskContent(task: Task): string {
    const deadline = new Date(task.deadline).toLocaleString();

    let content = `[Task] ${task.title}`;
    content += `\nDeadline: ${deadline}`;
    content += `\nPriority: ${task.priority.toUpperCase()}`;
    content += `\nStatus: ${task.status.replace('_', ' ')}`;

    if (task.project) {
      content += `\nProject: ${task.project}`;
    }

    return content;
  }
}

export const ragService = new RAGService();
