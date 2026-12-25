const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_LENGTH = 100;
/** Deixa espaço para o sufixo de desambiguação dentro de MAX_LENGTH. */
const MAX_TITLE_LENGTH = 80;
const FALLBACK = 'projeto';

/** Identificador público do projeto na URL. */
export class ProjectSlug {
  private constructor(readonly value: string) {}

  static isValid(value: string): boolean {
    return value.length <= MAX_LENGTH && SLUG_PATTERN.test(value);
  }

  static create(value: string): ProjectSlug {
    if (!ProjectSlug.isValid(value)) {
      throw new Error(
        'Project slug must contain only lowercase letters, numbers and hyphens',
      );
    }
    return new ProjectSlug(value);
  }

  static fromTitle(title: string): ProjectSlug {
    const slug = title
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, MAX_TITLE_LENGTH + 1)
      .replace(/^-|-$/g, '')
      .slice(0, MAX_TITLE_LENGTH)
      .replace(/-$/, '');
    return ProjectSlug.create(slug || FALLBACK);
  }

  withSuffix(suffix: number): ProjectSlug {
    return ProjectSlug.create(`${this.value}-${suffix}`);
  }

  equals(other: ProjectSlug): boolean {
    return this.value === other.value;
  }
}
