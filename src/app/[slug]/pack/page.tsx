import { PackPage, type PackProps, packMetadata, packStaticParams } from "./PackPage";

export const revalidate = 900;

export const generateStaticParams = () => packStaticParams("ru");

export const generateMetadata = async ({ params }: PackProps) => packMetadata((await params).slug, "ru");

export default async function RuPackPage({ params }: PackProps) {
  return <PackPage slug={(await params).slug} lang="ru" />;
}
