import { CreateProject } from './create-project';
import { Project } from '../domain/entities/project';
import { IProjectRepository } from '../domain/repositories/i-project-repository';

describe('CreateProject', () => {
  let service: CreateProject;
  let mockRepository: jest.Mocked<IProjectRepository>;
  const idGenerator = { generate: jest.fn(() => 'project-id') };

  beforeEach(() => {
    const mockRepo = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findBySlug: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    service = new CreateProject(mockRepo, idGenerator);
    mockRepository = mockRepo;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a project', async () => {
    const input = {
      title: 'Test Project',
      description: 'A test project',
      techStack: ['TypeScript', 'NestJS'],
      githubUrl: 'https://github.com/test',
      liveUrl: 'https://live.com',
      imageUrl: 'https://images.example.com/project.webp',
      featured: true,
    };

    const mockProject = new Project(
      '123',
      input.title,
      input.description,
      input.techStack,
      input.githubUrl,
      input.liveUrl,
      new Date(),
      true,
    );
    mockProject.updateImageUrl(input.imageUrl);

    mockRepository.create.mockResolvedValue(mockProject);

    const result = await service.execute(input);

    expect(mockRepository.create).toHaveBeenCalled();
    expect(idGenerator.generate).toHaveBeenCalled();
    expect(result).toEqual(expect.objectContaining(mockProject.toJSON()));
    expect(result.title).toBe(input.title);
    expect(result.featured).toBe(true);
    expect(result.imageUrl).toBe(input.imageUrl);
  });

  it('should derive a slug and add a suffix when it is taken', async () => {
    const taken = new Project(
      '1',
      'Loja',
      'Description',
      ['Tech'],
      '',
      '',
      new Date(),
    );
    mockRepository.findBySlug
      .mockResolvedValueOnce(taken)
      .mockResolvedValueOnce(taken)
      .mockResolvedValueOnce(null);
    mockRepository.create.mockImplementation((project) =>
      Promise.resolve(project),
    );

    const result = await service.execute({
      title: 'Loja',
      description: 'Description',
      techStack: ['Tech'],
    });

    expect(mockRepository.findBySlug.mock.calls).toEqual([
      ['loja'],
      ['loja-2'],
      ['loja-3'],
    ]);
    expect(result.slug).toBe('loja-3');
  });

  it('should create project with empty urls if not provided', async () => {
    const input = {
      title: 'Test Project',
      description: 'A test project',
      techStack: ['TypeScript'],
    };

    const mockProject = new Project(
      '123',
      input.title,
      input.description,
      input.techStack,
      '',
      '',
      new Date(),
    );

    mockRepository.create.mockResolvedValue(mockProject);

    const result = await service.execute(input);

    expect(result.githubUrl).toBe('');
    expect(result.liveUrl).toBe('');
  });
});
