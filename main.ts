import { fileURLToPath } from 'url';
import * as fs from 'fs/promises';
import * as path from 'path';

// This program copies the entry.png file from the current directory to an output directory.
// The output directory is determined by the MAKEFUN_OUTPUT_DIR environment variable; if it is not set, the default will be /output.
// The script will use the import.meta.url to resolve the source path of entry.png, ensuring that it is copied exactly as is, byte-for-byte, to the output directory.
// If entry.png is not found, the script will throw an error with a clear message.

async function main() {
  // Resolve the source path of entry.png relative to this module
  const sourceUrl = new URL('./entry.png', import.meta.url);
  const sourcePath = fileURLToPath(sourceUrl);

  // Determine the output directory
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

  // Create the output directory if it does not exist
  await fs.mkdir(outputDir, { recursive: true });

  // Check if the source file exists
  try {
    await fs.access(sourcePath, fs.constants.F_OK);
  } catch (err) {
    throw new Error(`Source file not found: ${sourcePath}`);
  }

  // Copy the source file to the output directory
  const destPath = path.join(outputDir, 'entry.png');
  await fs.copyFile(sourcePath, destPath);

  // Check that the destination file exists and has the same byte length as the source file
  try {
    await fs.access(destPath, fs.constants.F_OK);
  } catch (err) {
    throw new Error(`Destination file not found: ${destPath}`);
  }

  const sourceStats = await fs.stat(sourcePath);
  const destStats = await fs.stat(destPath);

  if (sourceStats.size !== destStats.size) {
    throw new Error(`Destination file size mismatch: expected ${sourceStats.size} bytes, got ${destStats.size} bytes`);
  }
}

main();