import * as HealthKit from "@appeeky/expo-healthkit";

export type ActivitySummary = {
  date: string;
  steps: number;
  activeEnergyKcal: number;
  exerciseMinutes: number;
  walkingRunningMetres: number;
  workouts: Array<{
    id: string;
    activity: string;
    startedAt: string;
    durationMinutes: number;
  }>;
};

const startOfDay = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

const numeric = (value: unknown): number => {
  if (typeof value === "number") return value;
  if (value && typeof value === "object" && "quantity" in value) {
    const quantity = (value as { quantity?: unknown }).quantity;
    return typeof quantity === "number" ? quantity : 0;
  }
  return 0;
};

export const isHealthKitAvailable = () => HealthKit.isAvailable();

export async function requestActivityAccess() {
  if (!HealthKit.isAvailable()) throw new Error("Apple Health is not available on this device.");
  await HealthKit.requestAuthorization({
    toRead: [
      HealthKit.QuantityType.stepCount,
      HealthKit.QuantityType.activeEnergyBurned,
      HealthKit.QuantityType.distanceWalkingRunning,
      HealthKit.QuantityType.appleExerciseTime,
      HealthKit.WorkoutType.workout
    ],
    toShare: []
  });
}

export async function readTodayActivity(): Promise<ActivitySummary> {
  if (!HealthKit.isAvailable()) throw new Error("Apple Health is not available on this device.");
  const from = startOfDay();
  const to = new Date();
  const [steps, energy, distance, exercise, workouts] = await Promise.all([
    HealthKit.queryStatistics({ type: HealthKit.QuantityType.stepCount, unit: HealthKit.Unit.count, from, to, options: HealthKit.StatisticsOption.cumulativeSum }),
    HealthKit.queryStatistics({ type: HealthKit.QuantityType.activeEnergyBurned, unit: HealthKit.Unit.kilocalorie, from, to, options: HealthKit.StatisticsOption.cumulativeSum }),
    HealthKit.queryStatistics({ type: HealthKit.QuantityType.distanceWalkingRunning, unit: HealthKit.Unit.metre, from, to, options: HealthKit.StatisticsOption.cumulativeSum }),
    HealthKit.queryStatistics({ type: HealthKit.QuantityType.appleExerciseTime, unit: HealthKit.Unit.minute, from, to, options: HealthKit.StatisticsOption.cumulativeSum }),
    HealthKit.queryWorkouts({ from, to, limit: 30, ascending: false })
  ]);
  return {
    date: from.toISOString().slice(0, 10),
    steps: numeric(steps),
    activeEnergyKcal: numeric(energy),
    walkingRunningMetres: numeric(distance),
    exerciseMinutes: numeric(exercise),
    workouts: workouts.map((workout: any) => ({
      id: String(workout.uuid),
      activity: String(workout.activityType ?? "Workout"),
      startedAt: new Date(workout.startDate).toISOString(),
      durationMinutes: Math.round(Number(workout.duration ?? 0) / 60)
    }))
  };
}