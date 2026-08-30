import { Test, TestingModule } from '@nestjs/testing';
import { UpdateProject } from './update-project';
import { PROJECT_REPOSITORY } from '../../../shared/domain/tokens';
import { Project } from '../domain/entities/project';
import { IProjectRepository } from '../domain/repositories/i-project-repository';

describe('UpdateProject', () => {
  let service: UpdateProject;
  let mockRepository: jest.Mocked<IProjectRepository>;

  beforeEach(async () => {
    const mockRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateProject,
        {
          provide: PROJECT_REPOSITORY,
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<UpdateProject>(UpdateProject);
    mockRepository = module.get(PROJECT_REPOSITORY);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should update a project', async () => {
    const existingProject = new Project(
      '1',
      'Old Title',
      'Old Desc',
      ['Old Tech'],
      'https://github.com/example/old',
      'https://old.example.com',
      new Date(),
      true,
    );

    const input = {
      id: '1',
      title: 'New Title',
      description: 'New Desc',
      techStack: ['New Tech'],
    };

    const updatedProject = new Project(
      '1',
      'New Title',
      'New Desc',
      ['New Tech'],
      'https://github.com/example/old',
      'https://old.example.com',
      existingProject.createdAt,
      false,
    );

    mockRepository.findById.mockResolvedValue(existingProject);
    mockRepository.update.mockResolvedValue(updatedProject);

    const result = await service.execute(input);

    expect(mockRepository.findById).toHaveBeenCalledWith('1');
    expect(mockRepository.update).toHaveBeenCalledWith(existingProject);
    expect(result.title).toBe('New Title');
  });

  it('should throw error if project not found', async () => {
    mockRepository.findById.mockResolvedValue(null);

    await expect(service.execute({ id: '1' })).rejects.toThrow(
      'Project not found',
    );
  });

  it('should keep existing values if not provided', async () => {
    const existingProject = new Project(
      '1',
      'Title',
      'Desc',
      ['Tech'],
      'https://github.com/example/project',
      'https://example.com',
      new Date(),
      true,
    );

    const updatedProject = new Project(
      '1',
      'New Title',
      'Desc',
      ['Tech'],
      'https://github.com/example/project',
      'https://example.com',
      existingProject.createdAt,
      true,
    );

    mockRepository.findById.mockResolvedValue(existingProject);
    mockRepository.update.mockResolvedValue(updatedProject);

    const result = await service.execute({ id: '1', title: 'New Title' });

    expect(result.description).toBe('Desc');
    expect(result.techStack).toEqual(['Tech']);
    expect(result.featured).toBe(true);
  });

  it('should update and return the project cover image', async () => {
    const existingProject = new Project(
      '1',
      'Title',
      'Description',
      ['Tech'],
      '',
      '',
      new Date(),
    );
    const imageUrl = '/uploads/projects/new-cover.webp';

    mockRepository.findById.mockResolvedValue(existingProject);
    mockRepository.update.mockImplementation(async (project) => project);

    const result = await service.execute({ id: '1', imageUrl });

    expect(mockRepository.update).toHaveBeenCalledWith(existingProject);
    expect(result.imageUrl).toBe(imageUrl);
  });
});
