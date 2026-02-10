export const SEARCH_QUERY = `
  query (
    $search: SearchInput
    $limit: Int
    $page: Int
    $translationType: VaildTranslationTypeEnumType!
  ) {
    shows(
      search: $search
      limit: $limit
      page: $page
      translationType: $translationType
    ) {
      edges {
        _id
        name
        availableEpisodes
      }
    }
  }
`;

export const EPISODE_EMBED_QUERY = `
  query (
    $showId: String!
    $episodeString: String!
    $translationType: VaildTranslationTypeEnumType!
  ) {
    episode(
      showId: $showId
      episodeString: $episodeString
      translationType: $translationType
    ) {
      episodeString
      sourceUrls
    }
  }
`;

export const SHOW_INFO_QUERY = `
  query ($showId: String!) {
    show(_id: $showId) {
      _id
      name
      availableEpisodes
      description
      status
    }
  }
`;
