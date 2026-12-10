export function JobTitle({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-medium group-data-[active=false]:text-muted-foreground/50">
      {children}
    </span>
  );
}

export function JobDuration({ children }: { children: React.ReactNode }) {
  return (
    <small className="group-data-[active=true]:text-muted-foreground/70 group-data-[active=false]:text-muted-foreground/50">
      {children}
    </small>
  );
}
