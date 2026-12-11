import PageHeader from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <PageHeader eyebrow="404" title="This page drifted away on the wind." intro="The page you're looking for doesn't exist or has moved.">
      <div className="mt-10 pb-24">
        <ButtonLink href="/">Back to home</ButtonLink>
      </div>
    </PageHeader>
  );
}
