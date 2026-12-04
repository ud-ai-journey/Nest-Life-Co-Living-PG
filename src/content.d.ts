declare module 'virtual:nestlife-content' {
  const content: Record<
    import('../content-plugin').ContentBranchId,
    import('../content-plugin').BranchContent
  >;
  export default content;
  export const site: import('../content-plugin').SiteContent;
}
