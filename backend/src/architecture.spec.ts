import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      return sourceFiles(path);
    }

    return entry.isFile() && path.endsWith('.ts') && !path.endsWith('.spec.ts')
      ? [path]
      : [];
  });
}

function existingDirectory(directory: string): boolean {
  try {
    readdirSync(directory);
    return true;
  } catch {
    return false;
  }
}

function layerDirectories(layer: 'domain' | 'application'): string[] {
  const modulesDirectory = join(__dirname, 'modules');
  const moduleLayers = readdirSync(modulesDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(modulesDirectory, entry.name, layer));

  return [
    ...(layer === 'domain' ? [join(__dirname, 'shared/domain')] : []),
    ...moduleLayers,
  ].filter(existingDirectory);
}

const FORBIDDEN_IN_PURE_LAYERS = [
  '@nestjs/',
  '@prisma/',
  'generated/prisma',
  'express',
  'class-validator',
];

function importsOf(file: string): string[] {
  const source = readFileSync(file, 'utf8');
  return [...source.matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)].map(
    (match) => match[1],
  );
}

describe('Architecture boundaries', () => {
  it('does not allow the domain layer to import infrastructure', () => {
    const violations = layerDirectories('domain')
      .flatMap(sourceFiles)
      .filter((file) =>
        importsOf(file).some((path) => path.includes('infrastructure')),
      );

    expect(violations).toEqual([]);
  });

  it.each(['domain', 'application'] as const)(
    'keeps the %s layer free of framework and ORM imports',
    (layer) => {
      const violations = layerDirectories(layer)
        .flatMap(sourceFiles)
        .flatMap((file) =>
          importsOf(file)
            .filter((path) =>
              FORBIDDEN_IN_PURE_LAYERS.some((forbidden) =>
                path.includes(forbidden),
              ),
            )
            .map((path) => `${file.replace(__dirname, 'src')} -> ${path}`),
        );

      expect(violations).toEqual([]);
    },
  );
});
