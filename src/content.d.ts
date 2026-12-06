declare module 'virtual:nestlife-content' {
  const content: Record<
    import('../content-plugin').ContentBranchId,
    import('../content-plugin').BranchContent
  >;
  export default content;
  export const site: import('../content-plugin').SiteContent;
  export const articles: import('../content-plugin').ArticleMeta[];
}

declare module 'virtual:nestlife-articles' {
  /** Article body HTML by web address. */
  const bodies: Record<string, string>;
  export default bodies;
}
