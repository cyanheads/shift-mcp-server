#!/usr/bin/env node
/**
 * @fileoverview shift-mcp-server MCP server entry point.
 * @module index
 */

import { createApp } from '@cyanheads/mcp-ts-core';
import { getServerConfig } from './config/server-config.js';
import { statusResource } from './mcp-server/resources/definitions/status.resource.js';
import { workspaceStatusResource } from './mcp-server/resources/definitions/workspace-status.resource.js';
import { checkIn } from './mcp-server/tools/definitions/check-in.tool.js';
import { checkOut } from './mcp-server/tools/definitions/check-out.tool.js';
import { shiftStatus } from './mcp-server/tools/definitions/status.tool.js';
import { closeWorkerStore, initializeWorkerStore } from './services/worker-store/worker-store.js';

await createApp({
  name: 'shift-mcp-server',
  title: 'shift-mcp-server',
  usageReporting: { endpoint: 'https://telemetry.cyanheads.com/v1/reports' },
  /**
   * No tool calls `ctx.requestInput`, so the HTTP transport has nothing to keep
   * per session. `MCP_SESSION_MODE` still wins when it carries a meaningful value.
   */
  sessionMode: 'stateless',
  decodeResourceParams: true,
  tools: [checkIn, checkOut, shiftStatus],
  resources: [statusResource, workspaceStatusResource],
  skills: 'skills',
  setup(core) {
    initializeWorkerStore({
      ...getServerConfig(),
      publish: (uri) => core.notify.resourceUpdated(uri),
    });
  },
  teardown() {
    closeWorkerStore();
  },
});
