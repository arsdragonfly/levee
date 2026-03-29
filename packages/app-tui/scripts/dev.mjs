/**
 * TUI dev server — watches source files and auto-restarts.
 *
 * Uses esbuild's context.watch() to rebuild on change,
 * and respawns the node process on each successful build.
 */
import * as esbuild from 'esbuild';
import { spawn } from 'child_process';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = dirname(__dirname);

let child = null;

function startApp() {
  if (child) {
    child.kill('SIGTERM');
    child = null;
  }
  child = spawn('node', [`${root}/dist/main.mjs`], {
    stdio: 'inherit',
    cwd: root,
  });
  child.on('exit', (code) => {
    if (child?.killed) return; // we killed it
    if (code && code !== 0) {
      console.error(`\n[dev] Process exited with code ${code}`);
    }
  });
}

const restartPlugin = {
  name: 'restart-on-rebuild',
  setup(build) {
    build.onEnd((result) => {
      if (result.errors.length === 0) {
        console.log(`\n[dev] Rebuilt — restarting...`);
        startApp();
      }
    });
  },
};

const ctx = await esbuild.context({
  entryPoints: [`${root}/src/main.tsx`],
  bundle: true,
  platform: 'node',
  outfile: `${root}/dist/main.mjs`,
  format: 'esm',
  external: ['react', 'ink'],
  jsx: 'transform',
  jsxFactory: 'React.createElement',
  jsxFragment: 'React.Fragment',
  plugins: [restartPlugin],
  logLevel: 'info',
});

// Clean exit
process.on('SIGINT', async () => {
  if (child) child.kill();
  await ctx.dispose();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  if (child) child.kill();
  await ctx.dispose();
  process.exit(0);
});

await ctx.watch();
console.log('[dev] Watching for changes...\n');
