import a from './ragadv1.js';
import b from './ragadv2.js';
import cc from './ragadv3.js';

export default {
  title: 'Advanced RAG Techniques (A to Z)',
  intro: 'RAG ko naive se production tak: Naive/Advanced/Modular RAG, indexing aur chunking, query rewrite (HyDE, multi-query, decomposition), hybrid search + RRF, reranking, compression, grounded generation, CRAG/Self-RAG/Agentic/GraphRAG, evaluation aur sahi approach chunna. Har chapter me code, diagram aur dry run.',
  chapters: [...a, ...b, ...cc],
};
