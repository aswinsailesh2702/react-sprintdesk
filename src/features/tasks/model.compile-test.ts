import type { TaskStatus, Priority } from "./model";

// @ts-expect-error "blocked" is not a valid TaskStatus
const badStatus: TaskStatus = "blocked";

// @ts-expect-error "urgent" is not a valid Priority
const badPriority: Priority = "urgent";

export { badStatus, badPriority };