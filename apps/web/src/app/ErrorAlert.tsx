export function ErrorAlert({ message }: { message: string | undefined }) {
  return message ? <p className="error" role="alert">{message}</p> : null;
}
