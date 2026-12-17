import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Exit, runYosys, version } from '@yowasp/yosys';

const root = fileURLToPath(new URL('.', import.meta.url));

const tasks = [
  { name: 'satadd', query: 'sat -set-def-inputs -prove ok 1 -show-inputs -show-outputs' },
  { name: 'counter', query: 'sat -seq 5 -set-at 1 reset 1 -set-def-inputs -set-init-zero -prove ok 1 -prove-skip 1 -show-inputs -show-outputs' },
  { name: 'edge', query: 'sat -seq 5 -set-at 1 reset 1 -set-def-inputs -set-init-zero -prove ok 1 -prove-skip 1 -show-inputs -show-outputs' },
];
const variants = { reference: 'pass', mutant: 'counterexample', invalid: 'compile_error' };

async function run(script, files) {
  const chunks = [];
  const collect = bytes => {
    if (bytes) chunks.push(Buffer.from(bytes));
  };
  let status = 0;
  try {
    await runYosys(['-p', script], files, { stdout: collect, stderr: collect });
  } catch (error) {
    if (!(error instanceof Exit)) throw error;
    status = error.code;
  }
  return { status, log: Buffer.concat(chunks).toString('utf8') };
}

const results = [];
for (const { name, query } of tasks) {
  for (const [variant, expected] of Object.entries(variants)) {
    const files = {
      'dut.sv': readFileSync(join(root, 'cases', name, variant + '.sv'), 'utf8'),
      'check.sv': readFileSync(join(root, 'cases', name, 'check.sv'), 'utf8'),
    };
    const setup = 'read_verilog -sv dut.sv check.sv; prep -top check -flatten';
    const compile = await run(setup, files);
    let status = 'compile_error';
    if (compile.status === 0) {
      const verify = await run(setup + '; ' + query, files);
      const trace = verify.log;
      if (verify.status !== 0) throw new Error(name + '/' + variant + '\n' + trace);
      if (trace.includes('SAT proof finished - no model found: SUCCESS!')) status = 'pass';
      else if (trace.includes('SAT proof finished - model found: FAIL!')) status = 'counterexample';
      else throw new Error('Unrecognized SAT result\n' + trace);
    } else if (!compile.log.includes('syntax error')) {
      throw new Error('Unexpected tool failure\n' + compile.log);
    }
    console.log(name + '/' + variant + ': ' + status);
    results.push({ task: name, variant, status, expected });
  }
}
const summary = {
  yosys: version,
  total: results.length,
  compiled: results.filter(result => result.status !== 'compile_error').length,
  passed: results.filter(result => result.status === 'pass').length,
  results,
};
writeFileSync(join(root, 'results.json'), JSON.stringify(summary, null, 2) + '\n', 'utf8');
process.exitCode = results.some(result => result.status !== result.expected) ? 1 : 0;
