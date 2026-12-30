import { buttonVariants } from "@/components/ui/button";

export function DocsLink() {
  return (
    <a href="/docs" className={buttonVariants({ variant: "outline" })}>
      Read the docs
    </a>
  );
}
