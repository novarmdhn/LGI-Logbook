import { assertNode, prepareEnvironment, runNpm } from "./lib.mjs";

try {
  assertNode();
  await prepareEnvironment();
  try {
    runNpm(["run", "db:up"]);
    runNpm(["run", "db:migrate"]);
  } catch (dbError) {
    console.warn(
      `Database belum siap (${dbError.message}). Melanjutkan mode frontend tanpa database.`,
    );
  }
} catch (error) {
  console.error(`Setup needs attention: ${error.message}`);
  process.exitCode = 1;
}
