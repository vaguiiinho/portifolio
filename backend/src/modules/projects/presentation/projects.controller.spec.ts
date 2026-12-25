import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsController } from './projects.controller';
import { CreateProject } from '../application/create-project';
import { ListProjects } from '../application/list-projects';
import { FindProject } from '../application/find-project';
import { FindProjectBySlug } from '../application/find-project-by-slug';
import { UpdateProject } from '../application/update-project';
import { DeleteProject } from '../application/delete-project';
import { AuthGuard } from '../../auth/presentation/guards/auth.guard';
import { RolesGuard } from '../../auth/presentation/guards/roles.guard';
import { Reflector } from '@nestjs/core';
import { TOKEN_SERVICE } from '../../../shared/domain/tokens';

describe('ProjectsController', () => {
  let controller: ProjectsController;
  let mockCreateProject: jest.Mocked<CreateProject>;
  let mockListProjects: jest.Mocked<ListProjects>;
  let mockFindProject: jest.Mocked<FindProject>;
  const mockFindBySlug = { execute: jest.fn() };
  let mockUpdateProject: jest.Mocked<UpdateProject>;
  let mockDeleteProject: jest.Mocked<DeleteProject>;

  beforeEach(async () => {
    const mockCreate = { execute: jest.fn() };
    const mockList = { execute: jest.fn() };
    const mockFind = { execute: jest.fn() };
    const mockUpdate = { execute: jest.fn() };
    const mockDelete = { execute: jest.fn() };
    const mockTokenService = {
      sign: jest.fn(),
      verify: jest.fn(),
    };
    const mockReflector = {
      getAllAndOverride: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [
        { provide: CreateProject, useValue: mockCreate },
        { provide: ListProjects, useValue: mockList },
        { provide: FindProject, useValue: mockFind },
        { provide: FindProjectBySlug, useValue: mockFindBySlug },
        { provide: UpdateProject, useValue: mockUpdate },
        { provide: DeleteProject, useValue: mockDelete },
        { provide: TOKEN_SERVICE, useValue: mockTokenService },
        { provide: Reflector, useValue: mockReflector },
        AuthGuard,
        RolesGuard,
      ],
    }).compile();

    controller = module.get<ProjectsController>(ProjectsController);
    mockCreateProject = module.get(CreateProject);
    mockListProjects = module.get(ListProjects);
    mockFindProject = module.get(FindProject);
    mockUpdateProject = module.get(UpdateProject);
    mockDeleteProject = module.get(DeleteProject);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('list', () => {
    it('should return projects', async () => {
      const mockProjects = [
        {
          id: '1',
          slug: 'title',
          title: 'Title',
          description: 'Desc',
          techStack: ['Tech'],
          githubUrl: '',
          liveUrl: '',
          featured: false,
          createdAt: new Date(),
        },
      ];
      mockListProjects.execute.mockResolvedValue(mockProjects);

      const result = await controller.list();

      expect(mockListProjects.execute).toHaveBeenCalled();
      expect(result).toEqual(mockProjects);
    });
  });

  describe('findById', () => {
    it('should return project if found', async () => {
      const mockProject = {
        id: '1',
        slug: 'title',
        title: 'Title',
        description: 'Desc',
        techStack: ['Tech'],
        githubUrl: '',
        liveUrl: '',
        featured: false,
        createdAt: new Date(),
      };
      mockFindProject.execute.mockResolvedValue(mockProject);

      const result = await controller.findById('1');

      expect(mockFindProject.execute).toHaveBeenCalledWith({ id: '1' });
      expect(result).toEqual(mockProject);
    });

    it('should propagate a not found error', async () => {
      mockFindProject.execute.mockRejectedValue(new Error('Project not found'));

      await expect(controller.findById('1')).rejects.toThrow(
        'Project not found',
      );
    });
  });

  describe('findBySlug', () => {
    it('should look the project up by its public slug', async () => {
      const project = { id: '1', slug: 'loja', techStack: ['Tech'] };
      mockFindBySlug.execute.mockResolvedValue(project);

      const result = await controller.findBySlug('loja');

      expect(mockFindBySlug.execute).toHaveBeenCalledWith({ slug: 'loja' });
      expect(result).toEqual(project);
    });
  });

  describe('create', () => {
    it('should create project', async () => {
      const dto = { title: 'Title', description: 'Desc', techStack: ['Tech'] };
      const mockProject = {
        id: '1',
        slug: 'title',
        title: 'Title',
        description: 'Desc',
        techStack: ['Tech'],
        githubUrl: '',
        liveUrl: '',
        featured: false,
        createdAt: new Date(),
      };
      mockCreateProject.execute.mockResolvedValue(mockProject);

      const result = await controller.create(dto);

      expect(mockCreateProject.execute).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockProject);
    });

    it('should map a valid uploaded image into the use case input', async () => {
      const dto = {
        title: 'Title',
        description: 'Description',
        techStack: ['Tech'],
      };
      const imageFile = {
        mimetype: 'image/png',
        buffer: Buffer.from('cover'),
        size: 5,
      } as never;
      const mockProject = {
        id: '1',
        slug: 'title',
        ...dto,
        githubUrl: '',
        liveUrl: '',
        imageUrl: 'stored',
        featured: false,
        createdAt: new Date(),
      };
      mockCreateProject.execute.mockResolvedValue(mockProject);

      await controller.create(dto, { imageFile: [imageFile] });

      expect(mockCreateProject.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          imageUrl: 'data:image/png;base64,Y292ZXI=',
        }),
      );
    });

    it('should reject a non-image cover upload', async () => {
      const dto = {
        title: 'Title',
        description: 'Description',
        techStack: ['Tech'],
      };
      const invalidFile = {
        mimetype: 'text/plain',
        buffer: Buffer.from('cover'),
        size: 5,
      } as never;

      await expect(
        controller.create(dto, { imageFile: [invalidFile] }),
      ).rejects.toThrow('Image file must be an image MIME type');
    });
  });

  describe('update', () => {
    it('should update project', async () => {
      const dto = { title: 'New Title' };
      const mockProject = {
        id: '1',
        slug: 'title',
        title: 'New Title',
        description: 'Desc',
        techStack: ['Tech'],
        githubUrl: '',
        liveUrl: '',
        featured: false,
        createdAt: new Date(),
      };
      mockUpdateProject.execute.mockResolvedValue(mockProject);

      const result = await controller.update('1', dto);

      expect(mockUpdateProject.execute).toHaveBeenCalledWith({
        id: '1',
        ...dto,
      });
      expect(result).toEqual(mockProject);
    });
  });

  describe('delete', () => {
    it('should delete project', async () => {
      mockDeleteProject.execute.mockResolvedValue(undefined);

      const result = await controller.delete('1');

      expect(mockDeleteProject.execute).toHaveBeenCalledWith({ id: '1' });
      expect(result).toBeUndefined();
    });
  });
});
