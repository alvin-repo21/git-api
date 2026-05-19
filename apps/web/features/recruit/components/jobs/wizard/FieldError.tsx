interface FieldErrorProps {
  error?: { message?: string } | undefined;
}

export function FieldError({ error }: FieldErrorProps) {
  if (!error?.message) return null;
  return <p className="text-xs text-red-500 font-medium">{error.message}</p>;
}
