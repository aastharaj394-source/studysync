import { z } from "zod";

export const GOAL_CATEGORIES = ["academic", "skill", "career", "habit"] as const;
export type GoalCategory = (typeof GOAL_CATEGORIES)[number];

export const milestoneSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  done: z.boolean().default(false),
});
export type GoalMilestone = z.infer<typeof milestoneSchema>;

export const journeyGoalSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  category: z.enum(GOAL_CATEGORIES).default("academic"),
  targetDate: z.string().nullable().optional(),
  notes: z.string().max(1000).default(""),
  milestones: z.array(milestoneSchema).default([]),
  completedAt: z.string().nullable().optional(),
  createdAt: z.string(),
});
export type JourneyGoal = z.infer<typeof journeyGoalSchema>;

export const localStudyRoomSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(80),
  topic: z.string().trim().max(120).default(""),
  focusMinutes: z.number().int().min(5).max(180).default(25),
  notes: z.string().max(1000).default(""),
  createdAt: z.string(),
});
export type LocalStudyRoom = z.infer<typeof localStudyRoomSchema>;

export const journeyStateSchema = z.object({
  goals: z.array(journeyGoalSchema).default([]),
  checkInDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).default([]),
  rooms: z.array(localStudyRoomSchema).default([]),
});
export type JourneyState = z.infer<typeof journeyStateSchema>;
