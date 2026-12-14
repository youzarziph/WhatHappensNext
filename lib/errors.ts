/** An error whose message is safe to show to the end user. */
export class UserFacingError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
    this.name = "UserFacingError";
  }
}
