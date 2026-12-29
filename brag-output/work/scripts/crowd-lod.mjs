// Lighter copies of the app's own avatar mesh for the crowd shot. Same rig, same weights.
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { weld, simplify, prune, dedup } from '@gltf-transform/functions'
import { MeshoptSimplifier } from 'meshoptimizer'
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
await MeshoptSimplifier.ready
for (const [name, ratio, error] of [
  ['mid', 0.35, 0.002],
  ['low', 0.09, 0.02],
  ['tiny', 0.03, 0.06],
]) {
  const doc = await io.read('../../public/models/ybot.glb')
  for (const a of doc.getRoot().listAnimations()) a.dispose()
  await doc.transform(
    dedup(),
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio, error, lockBorder: false }),
    prune(),
  )
  const tris = doc
    .getRoot()
    .listMeshes()
    .flatMap((m) => m.listPrimitives())
    .reduce((a, p) => a + p.getIndices().getCount() / 3, 0)
  const verts = doc
    .getRoot()
    .listMeshes()
    .flatMap((m) => m.listPrimitives())
    .reduce((a, p) => a + p.getAttribute('POSITION').getCount(), 0)
  await io.write(`assets/avatar-${name}.glb`, doc)
  console.log(name, 'tris', tris, 'verts', verts)
}
