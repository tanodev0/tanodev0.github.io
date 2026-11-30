// Runs the tests of one compiled program, starting at test `from`. The page kills this
// worker if a test overruns its time limit and starts a new one at the next test.
import { runTest } from "./runner-core.js";

onmessage = async ({ data }) => {
  const module = await WebAssembly.compile(data.wasm);
  for (let i = data.from; ; i++) {
    const r = runTest(module, i, { onStart: (secs, name) => postMessage({ type: "start", idx: i, secs, name }) });
    postMessage({ type: "test", idx: i, r });
    if (r.end) break;
  }
};
