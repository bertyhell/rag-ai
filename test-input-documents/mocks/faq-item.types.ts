export interface ContentPage {
	contentBlockssBycontentId: ContentBlockssBycontentId[]
	content_content_labels: ContentContentLabel[]
	content_type: string
	content_width: string
	created_at: string
	depublish_at: any
	depublished_at: any
	description: string
	id: number
	path: string;
	header_path: any
	enum_content_type: EnumContentType2
	is_deleted: boolean
	is_protected: boolean
	is_public: boolean
	language: string
	meta_description: any
	nl_parent_page_id: any
	publish_at: any
	seo_description: string
	seo_image_path: any
	seo_keywords: any
	seo_title: any
	title: string
	thumbnail_path: any
	updated_at: string
	updated_by_profile_id: any
	user_group_ids: string[]
	user_profile_id: string
}

export interface ContentBlockssBycontentId {
	content_block_type: string
	content_id: number
	created_at: string
	id: number
	position: number
	updated_at: string
	variables: Variables
}

export interface Variables {
	blockState: BlockState
	componentState: any
}

export interface BlockState {
	margin: Margin
	padding: Padding
	userGroupIds: any[]
	backgroundColor: string
	headerBackgroundColor: string
}

export interface Margin {
	top: string
	bottom: string
}

export interface Padding {
	top: string
	bottom: string
}

export interface ContentContentLabel {
	content_label: ContentLabel
}

export interface ContentLabel {
	label: string
	language: string
	enum_content_type: EnumContentType
}

export interface EnumContentType {
	value: string
}

export interface EnumContentType2 {
	value: string
}
