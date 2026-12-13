export class UserError extends Error {
  constructor(
    readonly problem: string,
    readonly fix: string,
  ) {
    super(`${problem}\n  fix: ${fix}`)
    this.name = 'UserError'
  }
}

export const userError = (problem: string, fix: string): UserError => new UserError(problem, fix)
