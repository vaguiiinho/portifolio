import { NotFoundError } from '../../../shared/domain/errors';
import { Project } from '../domain/entities/project';
import type { IProjectRepository } from '../domain/repositories/i-project-repository';
import { FindProjectBySlug } from './find-project-by-slug';

describe('FindProjectBySlug', () => {
  const findBySlug = jest.fn();
  const service = new FindProjectBySlug({
    findBySlug,
  } as unknown as IProjectRepository);

  it('returns the project published under the slug', async () => {
    const project = new Project(
      '1',
      'Loja Virtual',
      'Description',
      ['NestJS'],
      '',
      '',
      new Date(),
    );
    findBySlug.mockResolvedValue(project);

    const result = await service.execute({ slug: 'loja-virtual' });

    expect(findBySlug).toHaveBeenCalledWith('loja-virtual');
    expect(result).toEqual(project.toJSON());
  });

  it('throws not found for an unknown slug', async () => {
    findBySlug.mockResolvedValue(null);

    await expect(service.execute({ slug: 'nao-existe' })).rejects.toThrow(
      NotFoundError,
    );
  });

  it.each(['Não Existe', '\u0000', '../loja'])(
    'throws not found for the malformed slug %p without querying',
    async (slug) => {
      findBySlug.mockClear();

      await expect(service.execute({ slug })).rejects.toThrow(NotFoundError);
      expect(findBySlug).not.toHaveBeenCalled();
    },
  );
});
