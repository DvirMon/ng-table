import type { McpServer } from '@modelcontextprotocol/server';
import type { ContentResult } from '../content.types.ts';

export type RegisterTool = (server: McpServer, loaded: ContentResult) => void;
