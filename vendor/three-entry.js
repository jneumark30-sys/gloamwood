// The source of three-gloam.min.js: three.js 0.187.0 and the addons the game uses, in one file, so the game
// needs no CDN. The import map in index.html points 'three' and each addon path at the bundle.
// Rebuild (after adding an addon here and to the import map):
//   npm i three@0.187.0 esbuild
//   npx esbuild vendor/three-entry.js --bundle --format=esm --minify --target=es2020 --legal-comments=inline --outfile=vendor/three-gloam.min.js
export * from 'three';
export { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
export { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
export { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
export { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
export { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
export { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
