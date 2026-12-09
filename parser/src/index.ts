/**
 * WhatsApp Wrapped Parser CLI
 * Usage: npm run parse -- input.txt output.json
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join, resolve } from 'path';
import { parseExport } from './parse.js';
import { analyzeMessages } from './analyze.js';
import type { ParseOptions, WrappedData } from '@whatsapp-wrapped/shared';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface CLIArgs {
  input: string;
  output: string;
  locale?: 'id' | 'en' | 'auto';
  year?: number;
  timezone?: string;
  verbose?: boolean;
  help?: boolean;
}

function parseArgs(args: string[]): CLIArgs {
  const result: CLIArgs = { input: '', output: '' };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    switch (arg) {
      case '-i':
      case '--input':
        result.input = args[++i];
        break;
      case '-o':
      case '--output':
        result.output = args[++i];
        break;
      case '-l':
      case '--locale':
        result.locale = args[++i] as 'id' | 'en' | 'auto';
        break;
      case '-y':
      case '--year':
        result.year = parseInt(args[++i], 10);
        break;
      case '-t':
      case '--timezone':
        result.timezone = args[++i];
        break;
      case '-v':
      case '--verbose':
        result.verbose = true;
        break;
      case '-h':
      case '--help':
        result.help = true;
        break;
      default:
        if (!result.input && !arg.startsWith('-')) {
          result.input = arg;
        } else if (!result.output && !arg.startsWith('-')) {
          result.output = arg;
        }
    }
  }

  return result;
}

function printHelp() {
  console.log(`
WhatsApp Wrapped Parser
=======================

Usage:
  whatsapp-wrapped-parse [options] <input.txt> <output.json>

Options:
  -i, --input <file>      Input WhatsApp export file (.txt)
  -o, --output <file>     Output JSON file (wrapped-data.json)
  -l, --locale <locale>   Locale: id | en | auto (default: auto)
  -y, --year <year>       Filter messages to specific year (e.g., 2026)
  -t, --timezone <tz>     Timezone for parsing (default: system)
  -v, --verbose           Verbose output
  -h, --help              Show this help

Examples:
  whatsapp-wrapped-parse chat.txt wrapped-data.json
  whatsapp-wrapped-parse -i chat.txt -o wrapped-data.json -l id -y 2026
  whatsapp-wrapped-parse chat.txt wrapped-data.json --verbose
`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help || !args.input || !args.output) {
    printHelp();
    process.exit(args.help ? 0 : 1);
  }

  const inputPath = resolve(args.input);
  const outputPath = resolve(args.output);

  if (!existsSync(inputPath)) {
    console.error(`Error: Input file not found: ${inputPath}`);
    process.exit(1);
  }

  if (args.verbose) {
    console.log(`Reading: ${inputPath}`);
    console.log(`Locale: ${args.locale || 'auto'}`);
    if (args.year) console.log(`Filter year: ${args.year}`);
  }

  try {
    // Read and parse
    const content = readFileSync(inputPath, 'utf-8');
    const parseOptions: ParseOptions = {
      input: inputPath,
      output: outputPath,
      locale: args.locale || 'auto',
      filterYear: args.year,
      timezone: args.timezone,
      verbose: args.verbose,
    };

    const parseResult = parseExport(content, parseOptions);

    if (args.verbose) {
      console.log(`Parsed ${parseResult.messages.length} messages`);
      console.log(`Participants: ${parseResult.participants.join(', ')}`);
      console.log(`Date range: ${parseResult.dateRange.start.toISOString().split('T')[0]} to ${parseResult.dateRange.end.toISOString().split('T')[0]}`);
      console.log(`Errors: ${parseResult.errors.length}`);
    }

    if (parseResult.errors.length > 0 && args.verbose) {
      console.log('\nParse errors (first 10):');
      for (const err of parseResult.errors.slice(0, 10)) {
        console.log(`  Line ${err.line}: ${err.reason}`);
      }
    }

    // Analyze
    const wrappedData = analyzeMessages(parseResult.messages, parseResult.userName);

    // Write output
    writeFileSync(outputPath, JSON.stringify(wrappedData, null, 2));

    if (args.verbose) {
      console.log(`\n✓ Analysis complete!`);
      console.log(`  Total messages: ${wrappedData.meta.totalMessages}`);
      console.log(`  Date range: ${wrappedData.meta.dateRange.start} to ${wrappedData.meta.dateRange.end}`);
      console.log(`  Participants: ${wrappedData.meta.participants.length}`);
      console.log(`  Top contact: ${wrappedData.people.topPersonal[0]?.name || 'N/A'}`);
      console.log(`  Top emoji: ${wrappedData.content.topEmojis[0]?.emoji || 'N/A'}`);
      console.log(`  Streak: ${wrappedData.dynamics.streak.current} days current, ${wrappedData.dynamics.streak.longest} days longest`);
      console.log(`\nOutput written to: ${outputPath}`);
    } else {
      console.log(`✓ Done! ${wrappedData.meta.totalMessages} messages analyzed → ${outputPath}`);
    }

  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

main();