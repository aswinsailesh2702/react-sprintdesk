import { z } from "zod";

export const taskStatusSchema = z.enum(["todo", "in_progress", "done"]);

export const prioritySchema = z.enum(["low", "medium", "high"]);

export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  status: taskStatusSchema,
  priority: prioritySchema,
  createdAt: z.string(),
});

export const taskListSchema = z.array(taskSchema);

export const newTaskInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be 100 characters or fewer"),
  description: z
    .string()
    .max(1000, "Description must be 1000 characters or fewer"),
  status: taskStatusSchema,
  priority: prioritySchema,
  dueDate: z.string().optional(),
});

export type TaskInput = z.infer<typeof newTaskInputSchema>;