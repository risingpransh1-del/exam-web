export async function fetchCatalog() {
  const res = await fetch('data/papers.json');
  if (!res.ok) throw new Error('Could not load papers.json');
  const data = await res.json();
  return data.papers || [];
}

export async function fetchPaper(meta) {
  const file = meta.file || `data/${meta.id}.json`;
  const res = await fetch(file);
  if (!res.ok) throw new Error(`Could not load ${file}`);
  const paper = await res.json();
  if (!paper || !Array.isArray(paper.questions)) throw new Error(`Invalid paper file ${file}`);
  return { ...paper, id: paper.id || meta.id, file };
}
