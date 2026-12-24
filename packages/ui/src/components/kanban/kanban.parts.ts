// No "use client" here: the namespace object must be readable from Server Components.

export { KanbanRoot as Root } from "./kanban";
export type {
  KanbanColumn,
  KanbanColumnMove,
  KanbanItem,
  KanbanLabels,
  KanbanMenuItem,
  KanbanMove,
  KanbanRootProps,
} from "./kanban-types";
