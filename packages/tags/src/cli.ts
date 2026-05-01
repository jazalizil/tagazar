import { program } from "commander";
import fs from "node:fs";
import path from "node:path";
import { Tagazar } from "./tagazar";

// Get package version for CLI
const packageJson = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../package.json"), "utf8"),
);

program
  .name("tagazar")
  .description(
    "Tagazar. Generates ASCII art from text using FIGlet fonts. Thanks to figlet.js",
  )
  .version(packageJson.version)
  .argument("[text]", "text to convert to ASCII art")
  .option("-f, --file <file>", "file to generate", "./tags.h")
  .option("-w, --width <width>", "output width", "80")
  .option("-h, --horizontalLayout <layout>", "horizontal layout", "default")
  .option("-v, --verticalLayout <layout>", "vertical layout", "default")
  .action(async (text, options) => {
    try {
      if (!text) {
        program.help();
      }

      // Generate ASCII art
      const figletOptions = {
        file: options.file,
        horizontalLayout: options.horizontalLayout,
        verticalLayout: options.verticalLayout,
        width: parseInt(options.width, 10),
      };

      const tagazar = new Tagazar(
        text,
        figletOptions.width,
        figletOptions.horizontalLayout,
        figletOptions.verticalLayout,
      );

      await tagazar.work();
      await tagazar.saveHeader();
    } catch (error: unknown) {
      if (!isError(error)) {
        console.error("Unknown error:", JSON.stringify(error));
        process.exit(42);
      }
      if (error.code === "ENOENT") {
        console.error(`Font '${options.font}' not found.`);
        console.error("Use --list to see available fonts.");
      } else {
        console.error("Error:", error.message);
      }
      process.exit(1);
    }
  });

// Handle uncaught errors
process.on("uncaughtException", (error) => {
  console.error("Unexpected error:", error.message);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
  process.exit(1);
});

// Parse command line arguments
program.parse();

const isError = (
  error: unknown,
): error is {
  code?: string;
  message: string;
} => error !== null && typeof error === "object" && "message" in error;
