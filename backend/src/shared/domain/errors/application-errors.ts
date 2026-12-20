/** Erros neutros de framework; a camada de apresentação os traduz para HTTP. */
export abstract class ApplicationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends ApplicationError {}
export class ConflictError extends ApplicationError {}
export class UnauthorizedError extends ApplicationError {}
