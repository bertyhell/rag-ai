import {ApiProperty} from "@nestjs/swagger";

export class StoreDto {
	@ApiProperty({ type: String })
	id!: string;

	@ApiProperty({ type: String })
	title!: string;

	@ApiProperty({ type: String })
	text!: string;
}

export class FindSimilarDto {
	@ApiProperty({ type: String })
	text!: string;
}

export class SimilarDocumentDto {
	@ApiProperty({ type: String })
	id!: string;

	@ApiProperty({ type: String })
	title!: string;
}
