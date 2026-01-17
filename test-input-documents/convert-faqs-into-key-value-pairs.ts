import * as fs from 'node:fs';
import * as path from 'node:path';
import {ContentPage} from "./mocks/faq-item.types";
import {get} from 'es-toolkit/compat';
import {stripHtml} from 'string-strip-html';

type FaqItem = {
	title: string;
	text: string;
};

function getAllFaqUsableStrings() {
	const faqItemsString = fs.readFileSync(path.join(__dirname, './mocks/faq-items.json'), 'utf-8');
	const faqItemFile = JSON.parse(faqItemsString) as {data: {app_content: ContentPage[]}};
	const faqItems = faqItemFile.data.app_content;

	const usableContentPageFields = [
		'description',
		'seo_description',
		'title',
		'seo_title',
		'seo_keywords',
	]

	const usableContentBlockFields = [
		// TODO expand list of useful fields from other content block types
		'variables.componentState.content',
	];

	const allContentPageUsableStrings: Record<string, FaqItem> = {};
	for (const contentPage of faqItems) {
		const contentPageUsableStrings: string[] = [];
		for (const field of usableContentPageFields) {
			const value = get(contentPage, field);
			if (value) {
				contentPageUsableStrings.push(value);
			}
		}

		for (const contentBlock of contentPage.contentBlockssBycontentId) {
			for (const field of usableContentBlockFields) {
				const value = get(contentBlock, field);
				if (value) {
					contentPageUsableStrings.push(field + ': ' + value + '.  ');
				}
			}

		}

		allContentPageUsableStrings[contentPage.path] = {
			title: stripHtml(contentPage.title || '').result,
			text: stripHtml(contentPageUsableStrings.join(' ')).result,
		};
	}

	return allContentPageUsableStrings;
}

function writeFaqUsableStringsToFile() {
	const allFaqUsableStrings = getAllFaqUsableStrings();
	const outputString = JSON.stringify(allFaqUsableStrings, null, 2);
	fs.writeFileSync(path.join(__dirname, './mocks/faq-items-usable-strings.json'), outputString, 'utf-8');
}

writeFaqUsableStringsToFile();
