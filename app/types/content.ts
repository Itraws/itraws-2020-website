export interface PageContentItem {
  type?: string
  headline?: string
  text?: string
  button_url?: string
  button_value?: string
  button_display?: boolean
  image_url?: string
  image_display?: boolean
  alt_text?: string
  link_url?: string
  image?: string
  link_name?: string
  products?: PageContentItem[]
}

export interface PageContent {
  language?: string
  title?: string
  content_list: PageContentItem[]
  content_markdown?: string
}

export interface NavigationItem {
  type?: string
  link_name?: string
  link_url?: string
  link_display?: boolean
}

export interface NavigationContent {
  language?: string
  title?: string
  navigation_list: NavigationItem[]
}
