import * as fs from 'node:fs';
import * as path from 'node:path';

type FaqItem = {
	title: string;
	text: string;
};

const API_URL = 'http://localhost:3000/store';

async function insertFaqsIntoElasticsearch() {
	const faqStringsPath = path.join(__dirname, './mocks/faq-items-usable-strings.json');
	const faqStrings = JSON.parse(fs.readFileSync(faqStringsPath, 'utf-8')) as Record<string, FaqItem>;

	const entries = Object.entries(faqStrings);
	console.log(`Inserting ${entries.length} FAQ items into Elasticsearch...`);

	let successCount = 0;
	let errorCount = 0;

	for (const [id, { title, text }] of entries) {
		try {
			const response = await fetch(API_URL, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id, title, text }),
			});

			if (response.ok) {
				successCount++;
				console.log(`[OK] ${id}`);
			} else {
				errorCount++;
				console.error(`[FAIL] ${id}: ${response.status} ${response.statusText}`);
			}
		} catch (error) {
			errorCount++;
			console.error(`[ERROR] ${id}:`, error);
		}
	}

	console.log(`\nDone. Success: ${successCount}, Errors: ${errorCount}`);
}

insertFaqsIntoElasticsearch();