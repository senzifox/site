import { after, NextResponse } from "next/server";
import { profile } from "@/content/profile";
import { findProject, getRelease } from "@/lib/github/projects";
import { countEvent } from "@/lib/stats/event";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const project = await findProject(slug);
    if (!project?.repo && !project?.pack) return new NextResponse(null, { status: 404 });
    const { name, repo, url, pack } = project;
    if (request.method !== "HEAD")
      after(() => countEvent(request, `download/${slug}`, `download ${repo ?? name}`));
    if (pack) return NextResponse.redirect(pack.file, 302);
    const release = repo ? await getRelease(repo) : null;
    return NextResponse.redirect(release?.asset ?? `${url}/releases`, 302);
  } catch (error) {
    console.error(error);
    return NextResponse.redirect(
      `https://github.com/${profile.handle}/${encodeURIComponent(slug)}/releases/latest`,
      302,
    );
  }
}
