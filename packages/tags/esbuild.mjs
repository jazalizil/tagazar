import * as esbuild from 'esbuild'

await esbuild.build({
  entryPoints: ['src/cli.ts'],
  bundle: true,
  outfile: 'dist/cli.cjs',
  platform: "node",
  target: "node16",
  packages: "external"
})