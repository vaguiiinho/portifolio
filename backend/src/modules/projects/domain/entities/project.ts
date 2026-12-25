import { ProjectSlug, ProjectUrl, TechStack } from '../value-objects';

export interface ProjectDetails {
  title?: string;
  description?: string;
  techStack?: string[];
  githubUrl?: string;
  liveUrl?: string;
  videoUrl?: string;
  imageUrl?: string;
  problemTitle?: string;
  problemDescription?: string;
  solutionTitle?: string;
  solutionDescription?: string;
  resultTitle?: string;
  resultDescription?: string;
  localizedContent?: ProjectLocalizedContent;
  captions?: ProjectCaptions;
  featured?: boolean;
}

export interface ProjectCaseContent {
  title: string;
  description: string;
  problemTitle?: string;
  problemDescription?: string;
  solutionTitle?: string;
  solutionDescription?: string;
  resultTitle?: string;
  resultDescription?: string;
}

export interface ProjectLocalizedContent {
  pt: ProjectCaseContent;
  en: ProjectCaseContent;
}
export interface ProjectCaptions {
  pt?: string;
  en?: string;
}

export class Project {
  private _id: string;
  /** Definido na criação e estável: mudar o título não quebra links. */
  private readonly _slug: ProjectSlug;
  private _title: string;
  private _description: string;
  private _techStack: string[];
  private _githubUrl: string;
  private _liveUrl: string;
  private _videoUrl?: string;
  private _imageUrl?: string;
  private _problemTitle?: string;
  private _problemDescription?: string;
  private _solutionTitle?: string;
  private _solutionDescription?: string;
  private _resultTitle?: string;
  private _resultDescription?: string;
  private _localizedContent?: ProjectLocalizedContent;
  private _captions?: ProjectCaptions;
  private _featured: boolean;
  private _createdAt: Date;

  constructor(
    id: string,
    title: string,
    description: string,
    techStack: string[],
    githubUrl: string,
    liveUrl: string,
    createdAt: Date,
    featured = false,
    videoUrl?: string,
    problemTitle?: string,
    problemDescription?: string,
    solutionTitle?: string,
    solutionDescription?: string,
    resultTitle?: string,
    resultDescription?: string,
    localizedContent?: ProjectLocalizedContent,
    captions?: ProjectCaptions,
    imageUrl?: string,
    slug?: string,
  ) {
    this._id = this.required(id, 'Project id');
    this._title = this.required(title, 'Project title');
    this._slug =
      slug === undefined
        ? ProjectSlug.fromTitle(title)
        : ProjectSlug.create(slug);
    this._description = this.required(description, 'Project description');
    this._techStack = this.normalizeTechStack(techStack);
    this._githubUrl = ProjectUrl.external(githubUrl);
    this._liveUrl = ProjectUrl.external(liveUrl);
    this._createdAt = createdAt;
    this._featured = featured;
    this._videoUrl = ProjectUrl.video(videoUrl);
    this._imageUrl = ProjectUrl.image(imageUrl);
    this._problemTitle = problemTitle;
    this._problemDescription = problemDescription;
    this._solutionTitle = solutionTitle;
    this._solutionDescription = solutionDescription;
    this._resultTitle = resultTitle;
    this._resultDescription = resultDescription;
    this._localizedContent = localizedContent;
    this._captions = captions;
  }

  get id(): string {
    return this._id;
  }

  get slug(): string {
    return this._slug.value;
  }

  get title(): string {
    return this._title;
  }

  get description(): string {
    return this._description;
  }

  get techStack(): string[] {
    return [...this._techStack];
  }

  get githubUrl(): string {
    return this._githubUrl;
  }

  get liveUrl(): string {
    return this._liveUrl;
  }

  get videoUrl(): string | undefined {
    return this._videoUrl;
  }

  get imageUrl(): string | undefined {
    return this._imageUrl;
  }

  get problemTitle(): string | undefined {
    return this._problemTitle;
  }

  get problemDescription(): string | undefined {
    return this._problemDescription;
  }

  get solutionTitle(): string | undefined {
    return this._solutionTitle;
  }

  get solutionDescription(): string | undefined {
    return this._solutionDescription;
  }

  get resultTitle(): string | undefined {
    return this._resultTitle;
  }

  get resultDescription(): string | undefined {
    return this._resultDescription;
  }

  get localizedContent(): ProjectLocalizedContent | undefined {
    return this._localizedContent;
  }
  get captions(): ProjectCaptions | undefined {
    return this._captions;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get featured(): boolean {
    return this._featured;
  }

  updateTitle(title: string): void {
    this._title = this.required(title, 'Project title');
  }

  updateDescription(description: string): void {
    this._description = this.required(description, 'Project description');
  }

  updateTechStack(techStack: string[]): void {
    this._techStack = this.normalizeTechStack(techStack);
  }

  updateGithubUrl(githubUrl: string): void {
    this._githubUrl = ProjectUrl.external(githubUrl);
  }

  updateLiveUrl(liveUrl: string): void {
    this._liveUrl = ProjectUrl.external(liveUrl);
  }

  updateVideoUrl(videoUrl?: string): void {
    this._videoUrl = ProjectUrl.video(videoUrl);
  }

  updateImageUrl(imageUrl?: string): void {
    this._imageUrl = ProjectUrl.image(imageUrl);
  }

  updateProblemTitle(problemTitle?: string): void {
    this._problemTitle = problemTitle;
  }

  updateProblemDescription(problemDescription?: string): void {
    this._problemDescription = problemDescription;
  }

  updateSolutionTitle(solutionTitle?: string): void {
    this._solutionTitle = solutionTitle;
  }

  updateSolutionDescription(solutionDescription?: string): void {
    this._solutionDescription = solutionDescription;
  }

  updateResultTitle(resultTitle?: string): void {
    this._resultTitle = resultTitle;
  }

  updateResultDescription(resultDescription?: string): void {
    this._resultDescription = resultDescription;
  }

  updateLocalizedContent(localizedContent?: ProjectLocalizedContent): void {
    this._localizedContent = localizedContent;
  }
  updateCaptions(captions?: ProjectCaptions): void {
    this._captions = captions;
  }

  updateFeatured(featured: boolean): void {
    this._featured = featured;
  }

  updateDetails(details: ProjectDetails): void {
    if (details.title !== undefined) this.updateTitle(details.title);
    if (details.description !== undefined) {
      this.updateDescription(details.description);
    }
    if (details.techStack !== undefined)
      this.updateTechStack(details.techStack);
    if (details.githubUrl !== undefined)
      this.updateGithubUrl(details.githubUrl);
    if (details.liveUrl !== undefined) this.updateLiveUrl(details.liveUrl);
    if (details.videoUrl !== undefined) this.updateVideoUrl(details.videoUrl);
    if (details.imageUrl !== undefined) this.updateImageUrl(details.imageUrl);
    if (details.problemTitle !== undefined) {
      this.updateProblemTitle(details.problemTitle);
    }
    if (details.problemDescription !== undefined) {
      this.updateProblemDescription(details.problemDescription);
    }
    if (details.solutionTitle !== undefined) {
      this.updateSolutionTitle(details.solutionTitle);
    }
    if (details.solutionDescription !== undefined) {
      this.updateSolutionDescription(details.solutionDescription);
    }
    if (details.resultTitle !== undefined) {
      this.updateResultTitle(details.resultTitle);
    }
    if (details.resultDescription !== undefined) {
      this.updateResultDescription(details.resultDescription);
    }
    if (details.localizedContent !== undefined)
      this.updateLocalizedContent(details.localizedContent);
    if (details.captions !== undefined) this.updateCaptions(details.captions);
    if (details.featured !== undefined) this.updateFeatured(details.featured);
  }

  toJSON() {
    return {
      id: this.id,
      slug: this.slug,
      title: this.title,
      description: this.description,
      techStack: this.techStack,
      githubUrl: this.githubUrl,
      liveUrl: this.liveUrl,
      videoUrl: this.videoUrl,
      imageUrl: this.imageUrl,
      problemTitle: this.problemTitle,
      problemDescription: this.problemDescription,
      solutionTitle: this.solutionTitle,
      solutionDescription: this.solutionDescription,
      resultTitle: this.resultTitle,
      resultDescription: this.resultDescription,
      localizedContent: this.localizedContent,
      captions: this.captions,
      featured: this.featured,
      createdAt: this.createdAt,
    };
  }

  private required(value: string, field: string): string {
    const normalized = value.trim();
    if (!normalized) {
      throw new Error(`${field} must not be empty`);
    }
    return normalized;
  }

  private normalizeTechStack(techStack: string[]): string[] {
    return TechStack.create(techStack).toArray();
  }
}
