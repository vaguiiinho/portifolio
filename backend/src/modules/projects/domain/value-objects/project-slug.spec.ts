import { ProjectSlug } from './project-slug';

describe('ProjectSlug', () => {
  it.each([
    [
      'Catálogo Inteligente com Busca Semântica',
      'catalogo-inteligente-com-busca-semantica',
    ],
    ['  Loja   Virtual!  ', 'loja-virtual'],
    ['API v2.0 / Edição', 'api-v2-0-edicao'],
    ['***', 'projeto'],
  ])('derives a URL-safe slug from the title %p', (title, expected) => {
    expect(ProjectSlug.fromTitle(title).value).toBe(expected);
  });

  it('limits long titles without a trailing hyphen', () => {
    const slug = ProjectSlug.fromTitle(`${'a'.repeat(79)} ${'b'.repeat(50)}`);

    expect(slug.value).toBe('a'.repeat(79));
  });

  it.each(['', 'Com Espaço', 'a--b', '-a', 'a-', 'á', 'a'.repeat(101)])(
    'rejects the invalid slug %p',
    (value) => {
      expect(() => ProjectSlug.create(value)).toThrow('Project slug');
    },
  );

  it('adds a suffix and compares by value', () => {
    const slug = ProjectSlug.create('loja').withSuffix(2);

    expect(slug.equals(ProjectSlug.create('loja-2'))).toBe(true);
    expect(slug.equals(ProjectSlug.create('loja'))).toBe(false);
  });
});
