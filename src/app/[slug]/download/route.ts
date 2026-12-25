import { after, NextResponse } from "next/server";
import { profile } from "@/content/profile";
import { findProject, getRelease } from "@/lib/github/projects";
import { countEvent } from "@/lib/stats/event";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const project = await findProject(slug);
    if (!project?.repo) return new NextResponse(null, { status: 404 });
    const { repo, url } = project;
    if (request.method !== "HEAD") after(() => countEvent(request, `download/${slug}`, `download ${repo}`));
    const release = await getRelease(repo);
    return NextResponse.redirect(release?.asset ?? `${url}/releases`, 302);
  } catch (error) {
    console.error(error);
    return NextResponse.redirect(
      `https://github.com/${profile.handle}/${encodeURIComponent(slug)}/releases/latest`,
      302,
    );
  }
}
