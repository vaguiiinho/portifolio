import { NotFoundError } from '../../../shared/domain/errors';
import { Project } from '../domain/entities/project';
import type { IProjectRepository } from '../domain/repositories/i-project-repository';
import { FindProject } from './find-project';

describe('FindProject', () => {
  let service: FindProject;
  let repository: jest.Mocked<IProjectRepository>;

  beforeEach(() => {
    repository = {
      findById: jest.fn(),
    } as unknown as jest.Mocked<IProjectRepository>;
    service = new FindProject(repository);
  });

  it('maps a project found by id to an application result', async () => {
    const project = new Project(
      '1',
      'Title',
      'Description',
      ['NestJS'],
      '',
      '',
      new Date(),
    );
    repository.findById.mockResolvedValue(project);

    await expect(service.execute({ id: '1' })).resolves.toEqual(
      project.toJSON(),
    );
  });

  it('throws a HTTP-safe error when the project does not exist', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.execute({ id: '1' })).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
