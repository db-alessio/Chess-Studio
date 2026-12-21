import { z } from "zod";

export type TimeControl = {
  id: string;
  label: string;
  category: "Bullet" | "Blitz" | "Rapid" | "Altro";
  initialMs: number | null;
  incrementMs: number;
};

export const TIME_CONTROLS: readonly TimeControl[] = [
  { id: "1+0", label: "1+0", category: "Bullet", initialMs: 60_000, incrementMs: 0 },
  { id: "1+1", label: "1+1", category: "Bullet", initialMs: 60_000, incrementMs: 1_000 },
  { id: "2+1", label: "2+1", category: "Bullet", initialMs: 120_000, incrementMs: 1_000 },
  { id: "3+0", label: "3+0", category: "Blitz", initialMs: 180_000, incrementMs: 0 },
  { id: "3+2", label: "3+2", category: "Blitz", initialMs: 180_000, incrementMs: 2_000 },
  { id: "5+0", label: "5+0", category: "Blitz", initialMs: 300_000, incrementMs: 0 },
  { id: "10+0", label: "10+0", category: "Rapid", initialMs: 600_000, incrementMs: 0 },
  { id: "10+5", label: "10+5", category: "Rapid", initialMs: 600_000, incrementMs: 5_000 },
  { id: "15+10", label: "15+10", category: "Rapid", initialMs: 900_000, incrementMs: 10_000 },
  { id: "30+0", label: "30+0", category: "Rapid", initialMs: 1_800_000, incrementMs: 0 },
  { id: "unlimited", label: "Senza limite", category: "Altro", initialMs: null, incrementMs: 0 },
  { id: "custom", label: "Personalizzato", category: "Altro", initialMs: null, incrementMs: 0 },
] as const;

export const customTimeControlSchema = z.object({
  minutes: z.number().int().min(1).max(180),
  incrementSeconds: z.number().int().min(0).max(60),
});

export type CustomTimeControl = z.infer<typeof customTimeControlSchema>;
