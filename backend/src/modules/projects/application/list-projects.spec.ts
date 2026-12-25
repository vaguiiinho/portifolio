import { ListProjects } from './list-projects';
import { Project } from '../domain/entities/project';
import { IProjectRepository } from '../domain/repositories/i-project-repository';

describe('ListProjects', () => {
  let service: ListProjects;
  let mockRepository: jest.Mocked<IProjectRepository>;

  beforeEach(() => {
    const mockRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      findBySlug: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    service = new ListProjects(mockRepo);
    mockRepository = mockRepo;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all projects', async () => {
    const mockProjects = [
      new Project(
        '1',
        'Project 1',
        'Desc 1',
        ['Tech1'],
        'https://github.com/example/one',
        'https://one.example.com',
        new Date(),
      ),
      new Project(
        '2',
        'Project 2',
        'Desc 2',
        ['Tech2'],
        'https://github.com/example/two',
        'https://two.example.com',
        new Date(),
      ),
    ];

    mockRepository.findAll.mockResolvedValue(mockProjects);

    const result = await service.execute();

    expect(mockRepository.findAll).toHaveBeenCalled();
    expect(result).toEqual(mockProjects.map((project) => project.toJSON()));
  });
});
