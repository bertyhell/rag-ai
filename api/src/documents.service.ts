import {Injectable, Logger, OnModuleInit} from '@nestjs/common';
import { Client } from '@elastic/elasticsearch';

type OllamaEmbedResponse = {
	model: string;
	embeddings: number[][];
};

@Injectable()
export class DocumentsService implements OnModuleInit {
	private readonly logger = new Logger(DocumentsService.name);
	private readonly es = new Client({ node: process.env.ES_NODE ?? 'http://localhost:9200' });
	private readonly index = process.env.ES_INDEX ?? 'documents';
	private readonly ollamaUrl = process.env.OLLAMA_URL ?? 'http://localhost:11434';
	private readonly model = process.env.OLLAMA_MODEL ?? 'embeddinggemma';
	private readonly topK = Number(process.env.TOP_K ?? 10);
	private readonly numCandidates = Number(process.env.NUM_CANDIDATES ?? 100);

	private dims?: number;

	async onModuleInit() {
		// Compute embedding dims once so we can create the index mapping with correct dims.
		const v = await this.embedText('init');
		this.dims = v.length;

		await this.ensureIndex();
		this.logger.log(`Ready. index=${this.index} dims=${this.dims}`);
	}

	private async ensureIndex() {
		const exists = await this.es.indices.exists({ index: this.index });
		if (exists) return;

		// Elasticsearch dense_vector mapping w/ cosine similarity and indexing enabled
		// (dense_vector is used for kNN search). :contentReference[oaicite:4]{index=4}
		await this.es.indices.create({
			index: this.index,
			mappings: {
				properties: {
					title: { type: 'keyword' },
					text: { type: 'text' },
					embedding: {
						type: 'dense_vector',
						dims: this.dims!,
						index: true,
						similarity: 'cosine',
					},
				},
			},
		});
	}

	private async embedText(text: string): Promise<number[]> {
		// Ollama embeddings API: POST /api/embed { model, input } -> { embeddings: [[...]] }
		// Vectors are L2-normalized. :contentReference[oaicite:5]{index=5}
		const url = `${this.ollamaUrl.replace(/\/$/, '')}/api/embed`;

		const controller = new AbortController();
		const t = setTimeout(() => controller.abort(), 60_000);

		try {
			const res = await fetch(url, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ model: this.model, input: text }),
				signal: controller.signal,
			});

			if (!res.ok) {
				const msg = await res.text().catch(() => '');
				throw new Error(`Ollama error ${res.status}: ${msg}`);
			}

			const data = (await res.json()) as OllamaEmbedResponse;
			const vec = data.embeddings?.[0];
			if (!vec || !Array.isArray(vec) || vec.length === 0) {
				throw new Error('Ollama returned no embedding');
			}
			return vec;
		} finally {
			clearTimeout(t);
		}
	}

	async store(id: string, title: string, text: string) {
		const embedding = await this.embedText(text);

		await this.es.index({
			index: this.index,
			id,
			refresh: 'wait_for',
			document: { title, text, embedding },
		});
	}

	async findSimilar(text: string): Promise<{ id: string; title: string }[]> {
		const queryVector = await this.embedText(text);

		// Elasticsearch kNN query syntax :contentReference[oaicite:6]{index=6}
		const result = await this.es.search<{ title: string }>({
			index: this.index,
			size: this.topK,
			_source: ['title'],
			query: {
				knn: {
					field: 'embedding',
					query_vector: queryVector,
					k: this.topK,
					num_candidates: this.numCandidates,
				},
			},
		});

		return (result.hits.hits ?? []).map((h) => ({
			id: String(h._id),
			title: h._source?.title ?? '',
		}));
	}

	async delete(id: string) {
		try {
			await this.es.delete({ index: this.index, id, refresh: 'wait_for' });
		} catch (e: any) {
			// ignore "not found"
			if (e?.meta?.statusCode !== 404) throw e;
		}
	}

	async purge() {
		await this.es.deleteByQuery({
			index: this.index,
			refresh: true,
			conflicts: 'proceed',
			query: { match_all: {} },
		});
	}
}
