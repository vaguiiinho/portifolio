import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UploadedFiles,
  UseInterceptors,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { CreateProject } from '../application/create-project';
import { ListProjects } from '../application/list-projects';
import { FindProject } from '../application/find-project';
import { FindProjectBySlug } from '../application/find-project-by-slug';
import { UpdateProject } from '../application/update-project';
import { DeleteProject } from '../application/delete-project';
import { CreateProjectDto, UpdateProjectDto } from './dtos';
import { AuthGuard } from '../../auth/presentation/guards/auth.guard';
import { RolesGuard } from '../../auth/presentation/guards/roles.guard';
import { Roles } from '../../auth/presentation/decorators/roles.decorator';
import { UserRole } from '../../auth/domain/entities/user';
import { toProjectResponse } from './mappers/project-response.mapper';

const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
type ProjectFiles = {
  videoFile?: Express.Multer.File[];
  imageFile?: Express.Multer.File[];
};

@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly createProject: CreateProject,
    private readonly listProjects: ListProjects,
    private readonly findProject: FindProject,
    private readonly findProjectBySlug: FindProjectBySlug,
    private readonly updateProject: UpdateProject,
    private readonly deleteProject: DeleteProject,
  ) {}

  @Get()
  async list() {
    return (await this.listProjects.execute()).map(toProjectResponse);
  }

  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    return toProjectResponse(await this.findProjectBySlug.execute({ slug }));
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return toProjectResponse(await this.findProject.execute({ id }));
  }

  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.administrador)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'videoFile', maxCount: 1 },
        { name: 'imageFile', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: MAX_VIDEO_SIZE,
        },
      },
    ),
  )
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateProjectDto,
    @UploadedFiles() files?: ProjectFiles,
  ) {
    return toProjectResponse(
      await this.createProject.execute({
        ...dto,
        localizedContent: dto.localizedContent as never,
        captions: dto.captions,
        videoUrl: this.resolveVideoUrl(dto.videoUrl, files?.videoFile?.[0]),
        imageUrl: this.resolveImageUrl(dto.imageUrl, files?.imageFile?.[0]),
      }),
    );
  }

  @Put(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.administrador)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'videoFile', maxCount: 1 },
        { name: 'imageFile', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: MAX_VIDEO_SIZE,
        },
      },
    ),
  )
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @UploadedFiles() files?: ProjectFiles,
  ) {
    return toProjectResponse(
      await this.updateProject.execute({
        id,
        ...dto,
        localizedContent: dto.localizedContent as never,
        captions: dto.captions,
        videoUrl: this.resolveVideoUrl(dto.videoUrl, files?.videoFile?.[0]),
        imageUrl: this.resolveImageUrl(dto.imageUrl, files?.imageFile?.[0]),
      }),
    );
  }

  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.administrador)
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string) {
    return this.deleteProject.execute({ id });
  }

  private resolveVideoUrl(
    videoUrl?: string,
    videoFile?: Express.Multer.File,
  ): string | undefined {
    if (videoFile) {
      if (!videoFile.mimetype.startsWith('video/')) {
        throw new BadRequestException('Video file must be a video MIME type');
      }

      return `data:${videoFile.mimetype};base64,${videoFile.buffer.toString('base64')}`;
    }

    return videoUrl;
  }

  private resolveImageUrl(
    imageUrl?: string,
    imageFile?: Express.Multer.File,
  ): string | undefined {
    if (!imageFile) return imageUrl;
    if (!imageFile.mimetype.startsWith('image/')) {
      throw new BadRequestException('Image file must be an image MIME type');
    }
    if (imageFile.size > MAX_IMAGE_SIZE) {
      throw new BadRequestException('Image file must not exceed 8 MB');
    }
    return `data:${imageFile.mimetype};base64,${imageFile.buffer.toString('base64')}`;
  }
}
