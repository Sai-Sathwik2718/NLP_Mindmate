import React, { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface FieldShellProps {
  id: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  labelAction?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const FieldShell: React.FC<FieldShellProps> = ({ id, label, hint, error, labelAction, children, className = "" }) => (
  <div className={className}>
    {(label || labelAction) && (
      <div className="mb-1.5 flex items-center justify-between gap-2">
        {label && (
          <label htmlFor={id} className="text-sm font-medium text-ink">
            {label}
          </label>
        )}
        {labelAction}
      </div>
    )}
    {children}
    {error ? (
      <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
        {error}
      </p>
    ) : hint ? (
      <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-subtle">
        {hint}
      </p>
    ) : null}
  </div>
);

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  icon?: React.ReactNode;
  labelAction?: React.ReactNode;
  containerClassName?: string;
  trailing?: React.ReactNode;
}

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, hint, error, icon, labelAction, containerClassName, trailing, id: idProp, className = "", ...rest }, ref) => {
    const autoId = useId();
    const id = idProp ?? autoId;
    return (
      <FieldShell id={id} label={label} hint={hint} error={error} labelAction={labelAction} className={containerClassName}>
        <div className="relative">
          {icon && <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-ink-subtle [&>svg]:h-4 [&>svg]:w-4">{icon}</span>}
          <input
            ref={ref}
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
            className={`field-control h-11 ${icon ? "pl-10" : ""} ${trailing ? "pr-11" : ""} ${className}`}
            {...rest}
          />
          {trailing && <span className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</span>}
        </div>
      </FieldShell>
    );
  }
);
TextField.displayName = "TextField";

export const PasswordField = React.forwardRef<HTMLInputElement, Omit<TextFieldProps, "type" | "trailing">>((props, ref) => {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      ref={ref}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      }
      {...props}
    />
  );
});
PasswordField.displayName = "PasswordField";

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  containerClassName?: string;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(({ label, hint, error, containerClassName, id: idProp, className = "", ...rest }, ref) => {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} className={containerClassName}>
      <textarea
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`field-control resize-none leading-relaxed ${className}`}
        {...rest}
      />
    </FieldShell>
  );
});
TextArea.displayName = "TextArea";
