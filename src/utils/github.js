export async function syncGitHubProjects(username, baseProjects, signal) {
  if (!username) {
    return { projects: baseProjects, synced: false };
  }

  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
      { signal }
    );
    if (!res.ok) {
      return { projects: baseProjects, synced: false };
    }

    const repos = await res.json();
    const byName = new Map(repos.map((repo) => [repo.name.toLowerCase(), repo]));

    const merged = baseProjects.map((project) => {
      const match = byName.get(project.repoName.toLowerCase());
      if (!match) return project;
      return {
        ...project,
        stars: match.stargazers_count,
        forks: match.forks_count,
        language: match.language || project.language,
        description: project.preserveDescription
          ? project.description
          : match.description || project.description,
        repoUrl: match.html_url,
      };
    });

    return { projects: merged, synced: true };
  } catch {
    return { projects: baseProjects, synced: false };
  }
}
