import '../src/game/allLevels.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { AUTUMN_MODEL } from '../src/game/allLevels.ts';
import { generateSoloPuzzle, soloLevelTemplate } from '../src/game/soloLevels.ts';
import { createInitialState, removeScrew, isScrewAccessible } from '../src/game/rules.ts';
import { findExposedScrews } from '../src/scene/exposure.ts';
import { AUTUMN_BLOCKERS, AUTUMN_EXPOSED_IDS } from '../src/scene/autumnAudit.ts';
import { MEDIUM_PROFILE } from '../src/game/difficultyProfiles.ts';
import { SCREW_SCALE } from '../src/game/screwScale.ts';
import { findScrewObstructions } from '../src/scene/obstructions.ts';
import { createPartPhysics, initPartPhysics } from '../src/scene/partPhysics.ts';
import { restoreSoloSave } from '../src/game/soloSave.ts';
import { newRunId } from '../src/game/runId.ts';
const t = soloLevelTemplate('autumn');
test('Autumn Countryside meets the Medium budget, real exposure and complete fresh colour routes',()=>{
 assert.equal(t.length,180);assert.equal(AUTUMN_MODEL.parts.length,122);
 assert.ok(AUTUMN_EXPOSED_IDS.length>=t.length*MEDIUM_PROFILE.openingExposure[0]&&AUTUMN_EXPOSED_IDS.length<=t.length*MEDIUM_PROFILE.openingExposure[1]);
 assert.deepEqual(new Set(findExposedScrews(createInitialState(t),'autumn')),new Set(AUTUMN_EXPOSED_IDS));
 const triangles=AUTUMN_MODEL.pieces.reduce((s,p)=>s+(p.geometry!.index?.count??p.geometry!.attributes.position.count)/3,0);assert.ok(triangles>=250000&&triangles<=350000);
 assert.deepEqual(new Set(t.map(s=>s.attachedTo)),new Set(AUTUMN_MODEL.parts));
 const seeds=new Set<number>();let trayPeak=0;
 for(let i=0;i<12;i++){const p=generateSoloPuzzle('autumn',Math.imul(i+1,2654435761)>>>0);seeds.add(p.seed);let s=p.state;for(const id of p.solution){assert.ok(isScrewAccessible(s,s.screws.find(a=>a.id===id)!));s=removeScrew(s,id);trayPeak=Math.max(trayPeak,s.tray.length);}assert.equal(s.status,'won');assert.equal(s.removedParts.length,122);}
 assert.ok(seeds.size>8);assert.ok(trayPeak<=MEDIUM_PROFILE.plannedTrayPeak);
});
test('autumn heads are attached, comfortably spaced and genuinely visible along a complete winning route', () => {
    assert.deepEqual(t.map(s => findScrewObstructions(s, SCREW_SCALE)), AUTUMN_BLOCKERS);
    const crowded: string[] = [];
    for (let i = 0; i < t.length; i++)
        for (let j = i + 1; j < t.length; j++) {
            const a = t[i], b = t[j];
            if (a.obstructedBy?.includes(b.attachedTo!) || b.obstructedBy?.includes(a.attachedTo!))
                continue;
            const d = new Vector3(...a.position).sub(new Vector3(...b.position)), n = new Vector3(...a.normal), same = n.dot(new Vector3(...b.normal)) > .8 && Math.abs(d.dot(n)) < .28 * SCREW_SCALE;
            if (d.length() < (same ? 1.8 : 1.1) * .5 * SCREW_SCALE - 1e-6)
                crowded.push(`${a.id} ${a.attachedTo} / ${b.id} ${b.attachedTo}`);
        }
    assert.deepEqual(crowded, []);
    const material = new MeshBasicMaterial({ side: DoubleSide }), ray = new Raycaster(), objects = AUTUMN_MODEL.pieces.map(p => { const mesh = new Mesh(p.geometry!, material); mesh.position.set(...p.position); mesh.scale.set(...p.size); if (p.rotation)
        mesh.rotation.set(...p.rotation); mesh.updateMatrixWorld(); return { mesh, part: p.part }; });
    const offsets: Vector3[] = [];
    for (const e of [-1.45, -1.1, -.5, 0, .35, .7, 1.1, 1.45])
        for (let a = 0; a < 24; a++)
            offsets.push(new Vector3(Math.cos(a * Math.PI / 12) * Math.cos(e) * 10, Math.sin(e) * 10, Math.sin(a * Math.PI / 12) * Math.cos(e) * 10));
    const puzzle = generateSoloPuzzle('autumn', 245);
    let state = puzzle.state;
    const detached: string[] = [], hidden: string[] = [];
    for (const id of puzzle.solution) {
        const s = state.screws.find(s => s.id === id)!, n = new Vector3(...s.normal), face = new Vector3(...s.position).addScaledVector(n, SCREW_SCALE * .144);
        ray.set(face, n.clone().negate());
        ray.far = .26;
        if (!objects.filter(o => o.part === s.attachedTo).some(o => ray.intersectObject(o.mesh, false).length))
            detached.push(`${id} ${s.attachedTo}`);
        const standing = objects.filter(o => !state.removedParts.includes(o.part));
        if (!offsets.some(d => { if (d.dot(n) < d.length() * .08)
            return false; ray.set(face.clone().add(d), d.clone().negate().normalize()); ray.far = d.length() - .002; return !standing.some(o => ray.intersectObject(o.mesh, false).length); }))
            hidden.push(`${id} ${s.attachedTo}`);
        state = removeScrew(state, id);
    }
    material.dispose();
    assert.deepEqual({ detached, hidden }, { detached: [], hidden: [] });
});
test('every autumn assembly has Rapier collision/one-second poof and its cloud checkpoint restores', async () => { await initPartPhysics(); const physics = createPartPhysics([], 'autumn'); try {
    let now = 1000;
    for (const part of AUTUMN_MODEL.parts) {
        physics.release(part, now);
        assert.ok(physics.read()[part]);
        physics.advance(now + 1050);
        assert.equal(physics.read()[part]?.poof?.at, now + 1000, part);
        now += 2500;
    }
}
finally {
    physics.free();
} const p = generateSoloPuzzle('autumn', 42), moves = p.solution.slice(0, 60), runId = newRunId(); const restored = restoreSoloSave('autumn', { seed: p.seed, runId, moves, elapsedMs: 60000, findReadyAt: 1795450000000 })!; assert.deepEqual(restored.game, moves.reduce(removeScrew, p.state)); assert.equal(restored.checkpoint.runId, runId); assert.equal(restored.checkpoint.elapsedBefore, 60000); });
