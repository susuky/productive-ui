import type { RecordRow } from '../../../../packages/domain/types.ts';
import { trainingPerformanceData } from '../../../../packages/domain/exercise-performance.ts';
import { readableExerciseDefinitions } from '../../../../packages/domain/exercise-settings.ts';
import { externalTrainingVolume, recordedSet } from '../../../../packages/domain/training-review.ts';

export interface TrainingHistoryBlockSummary {
    recorded: number; planned: number; volumeKg: number;
    minWeight: number | null; maxWeight: number | null;
    minReps: number | null; maxReps: number | null;
    weightMode: string; trackingMode: string;
}


export const TRAINING_HISTORY_PAGE_SIZE = 40;

/** Build the history once per repository snapshot, rather than scan every set for every card. */
export function trainingHistory(rows: readonly RecordRow[], userId: string) {
    const sessions: RecordRow[] = [], exercises: RecordRow[] = [];
    const blocksBySession = new Map<string, RecordRow[]>();
    const blocksById = new Map<string, RecordRow>(), exercisesById = readableExerciseDefinitions(rows, userId);
    const blockSummaries = new Map<string, TrainingHistoryBlockSummary>();
    const setRows: RecordRow[] = [];
    const summaries = new Map<string, { recorded: number; planned: number; names: Set<string> }>();
    const summary = (sessionId: string) => {
        let value = summaries.get(sessionId);
        if (!value) { value = { recorded: 0, planned: 0, names: new Set() }; summaries.set(sessionId, value); }
        return value;
    };
    for (const row of rows) {
        if (row.userId !== userId || row.deletedAt) continue;
        if (row.kind === 'sessions') sessions.push(row);
        else if (row.kind === 'exercises') exercises.push(row);
        else if (row.kind === 'sets') {
            setRows.push(row);
            const value = summary(row.data.sessionId);
            if (row.data.status === 'planned') value.planned++; else value.recorded++;
        } else if (row.kind === 'blocks') {
            blocksById.set(row.id, row);
            const existing = blocksBySession.get(row.data.sessionId);
            if (existing) existing.push(row); else blocksBySession.set(row.data.sessionId, [row]);

        }
    }
    for (const [sessionId, blocks] of blocksBySession) {
        const value = summary(sessionId);
        for (const block of [...blocks].sort((a, b) => (a.data.position ?? 0) - (b.data.position ?? 0) || a.id.localeCompare(b.id))) {
            if (block.data.nameSnapshot && value.names.size < 4) value.names.add(block.data.nameSnapshot);
        }
    }
    for (const row of setRows) {
        const block = blocksById.get(row.data.blockId);
        if (!block || block.data.sessionId !== row.data.sessionId || block.data.exerciseId !== row.data.exerciseId) continue;
        const data = trainingPerformanceData(exercisesById.get(block.data.exerciseId)?.data || {}, block.data, row.data);
        let value = blockSummaries.get(block.id);
        if (!value) {
            value = { recorded: 0, planned: 0, volumeKg: 0, minWeight: null, maxWeight: null, minReps: null, maxReps: null, weightMode: data.weightMode || 'total', trackingMode: data.trackingMode || 'weight_reps' };
            blockSummaries.set(block.id, value);
        }
        if (data.status === 'planned') { value.planned++; continue; }
        value.recorded++;
        if (!recordedSet(data)) continue;
        value.volumeKg += externalTrainingVolume(data);
        if (typeof data.weight === 'number' && Number.isFinite(data.weight)) {
            value.minWeight = Math.min(value.minWeight ?? data.weight, data.weight);
            value.maxWeight = Math.max(value.maxWeight ?? data.weight, data.weight);
        }
        if (typeof data.reps === 'number' && Number.isFinite(data.reps) && data.reps > 0) {
            value.minReps = Math.min(value.minReps ?? data.reps, data.reps);
            value.maxReps = Math.max(value.maxReps ?? data.reps, data.reps);
        }
    }
    sessions.sort((a, b) => b.data.date.localeCompare(a.data.date) || b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
    return { sessions, exercises, blocksBySession, summaries, blockSummaries };
}
