// node tools/img-find.mjs  -> prints candidate Wikimedia Commons images per topic
const Q = {
  osi: 'OSI model layers diagram', tcp: 'TCP three-way handshake diagram', dns: 'DNS resolution diagram',
  tls: 'TLS handshake diagram', btree: 'B-tree diagram', hash: 'hash table diagram', heap: 'binary heap max-heap diagram',
  mem: 'memory hierarchy pyramid', proc: 'process states diagram operating system', k8s: 'Kubernetes architecture diagram',
  docker: 'Docker containers vs virtual machines', cicd: 'CI CD pipeline diagram', nn: 'artificial neural network diagram',
  transformer: 'Transformer model architecture', cnn: 'convolutional neural network diagram', gd: 'gradient descent diagram',
  lb: 'load balancer diagram', cdn: 'content delivery network diagram', rest: 'REST API diagram client server',
  bst: 'binary search tree diagram', graph: 'graph data structure diagram', linked: 'linked list diagram',
  sorting: 'quicksort diagram', git: 'git branching merge diagram', ovf: 'overfitting underfitting diagram',
  cpu: 'von Neumann architecture diagram', virt: 'virtual memory paging diagram', sql: 'SQL joins venn diagram',
  oauth: 'OAuth 2 flow diagram', mvc: 'MVC pattern diagram', micro: 'microservices architecture diagram',
};
const OK = /^(CC0|CC BY|CC BY-SA|Public domain|PD|GFDL)/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(q) {
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=900&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap|drawing');
  for (let i = 0; i < 5; i++) {
    const r = await fetch(u, { headers: { 'User-Agent': 'roadmaps-study-app/1.0 (educational)' } });
    const j = await r.json().catch(() => ({}));
    if (j.query) return Object.values(j.query.pages).sort((a, b) => a.index - b.index);
    await sleep(2500);
  }
  return [];
}
const only = process.argv.slice(2);
for (const [k, q] of Object.entries(Q)) {
  if (only.length && !only.includes(k)) continue;
  const pages = await api(q);
  console.log('## ' + k);
  for (const p of pages) {
    const ii = p.imageinfo?.[0]; if (!ii) continue;
    const m = ii.extmetadata || {};
    const lic = m.LicenseShortName?.value || '?';
    if (!OK.test(lic)) continue;
    console.log(`${p.title} | ${lic} | ${ii.width}x${ii.height} | ${ii.thumburl}`);
  }
  await sleep(1200);
}
