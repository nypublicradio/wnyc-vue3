import type Image from "./Image"
import type { ArticlePage } from "./Page"

export interface BlockQuoteBlock {
  id: string
  type: "block_quote"
  value: { blockQuote: string }
}

export interface CodeBlock {
  id: string
  type: "code"
  value: { code: string }
}

export interface ContentCollectionBlock {
  id: string
  type: "content_collection"
  value: { pages: ArticlePage[] }
}

export interface EmbedBlock {
  id: string
  type: "embed"
  value: { embed: string }
}

export interface HeadingBlock {
  id: string
  type: "heading"
  value: string
}

export interface ImageBlock {
  id: string
  type: "image"
  value: { heading: string; image: Image; imageFit: string }
}

export interface ParagraphBlock {
  id: string
  type: "paragraph"
  value: string
}

export interface DocumentBlock {
  id: string
  type: "document"
  value: string
}

export interface PullQuoteBlock {
  id: string
  type: "pull_quote"
  value: { pullQuote: string; attribution: string }
}

// Factbox blocks
export interface TextBlock {
  id: string
  type: "text"
  value: string
}

export interface CustomListBlock {
  id: string
  type: "custom_list"
  value: { listItemLabel: string; listItemText: string }[]
}

export type FactboxBodyBlock = TextBlock | CustomListBlock

export interface FactboxBlock {
  id: string
  type: "factbox"
  value: {
    heading: string
    image: { image: Image; caption: string }
    caption: string
    body: FactboxBodyBlock[]
  }
}

export interface CuratedListBlock {
  id: string
  type: "curated_list"
  value: {
    label: string
    layout: string
    list: {
      listItems: any[]
      title?: string
    }
    seeMoreLink?: {
      url: string
      label: string
    }
  }
}

export type StreamfieldBlock =
  | BlockQuoteBlock
  | CodeBlock
  | ContentCollectionBlock
  | EmbedBlock
  | HeadingBlock
  | ImageBlock
  | ParagraphBlock
  | PullQuoteBlock
  | FactboxBlock
  | DocumentBlock
  | CuratedListBlock

// About Module blocks
export interface RichTextBlock {
  id: string
  type: "rich_text"
  value: string
}

export interface AboutModuleCodeBlock {
  id: string
  type: "code"
  value: {
    title: string
    code: string
  }
}

export type AboutModule = RichTextBlock | AboutModuleCodeBlock

// Linked Data Source blocks
export interface SimplecastShowBlock {
  id: string
  type: "simplecast_show"
  value: {
    id: string
    title: string
    image_url: string
  }
}

export type LinkedDataSource = SimplecastShowBlock


export interface ctaBlock {
  id: string
  type: "cta_block"
  value: {
    url: string
    image: Image
  }
}