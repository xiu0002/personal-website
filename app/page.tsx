import { HomePage } from "@/components/home-page";
import { getSiteContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export default async function Page() {
  const content = await getSiteContent();

  return <HomePage content={content} />;
}

