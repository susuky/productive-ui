import * as React from 'react';
import type { UIContext } from './context.ts';

const listeners = new WeakMap<UIContext['repo'], Set<() => void>>();
export function planDraftChanged(repo: UIContext['repo']) { listeners.get(repo)?.forEach(refresh => refresh()); }

/** Read the same owner-scoped drafts that PlanForm restores, without changing them. */
export function usePlanDrafts(ctx: UIContext, sourceIds: string[]) {
    const [pending, setPending] = React.useState<Map<string, string>>(new Map());
    const sources = [...new Set(sourceIds)].sort().join('\n');
    React.useEffect(() => {
        let active = true, request = 0;
        const refresh = async () => {
            const version = ++request;
            const found = await Promise.all(sources.split('\n').filter(Boolean).map(async sourceId => {
                const draft = await ctx.repo.meta<any>('plan-form:v1:' + ctx.user.id + ':' + sourceId);
                return draft && draft.ownerId === ctx.user.id && draft.generation === (ctx.privacyGeneration ?? 0)
                    && draft.sourceId === sourceId && Array.isArray(draft.entries) && draft.fields && Array.isArray(draft.units) ? [sourceId, typeof draft.fields.name === 'string' ? draft.fields.name : ''] as const : null;
            }));
            if (active && version === request) setPending(new Map(found.filter((entry): entry is readonly [string, string] => entry !== null)));
        };
        const update = () => { void refresh().catch(() => {}); };
        let subscribed = listeners.get(ctx.repo);
        if (!subscribed) { subscribed = new Set(); listeners.set(ctx.repo, subscribed); }
        subscribed.add(update);
        update();
        const unsubscribe = ctx.repo.onDirty?.(update);
        window.addEventListener('focus', update);
        return () => { active = false; subscribed!.delete(update); unsubscribe?.(); window.removeEventListener('focus', update); };
    }, [ctx.repo, ctx.user.id, ctx.privacyGeneration, ctx.rows, sources]);
    return pending;
}
