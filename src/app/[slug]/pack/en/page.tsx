import { PackPage, type PackProps, packMetadata, packStaticParams } from "../PackPage";

export const revalidate = 900;

export const generateStaticParams = () => packStaticParams("en");

export const generateMetadata = async ({ params }: PackProps) => packMetadata((await params).slug, "en");

export default async function EnPackPage({ params }: PackProps) {
  return <PackPage slug={(await params).slug} lang="en" />;
}
