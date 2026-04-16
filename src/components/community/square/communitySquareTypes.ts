export type CommunitySquareSideTab = 'community' | 'following' | 'my' | 'saved'

export const COMMUNITY_FEED_TAB_IDS = ['recommend', 'latest', 'signal', 'analysis', 'alpha', 'hot'] as const

export type CommunityFeedTabId = (typeof COMMUNITY_FEED_TAB_IDS)[number]

export const COMMUNITY_SIDE_TAB_IDS: CommunitySquareSideTab[] = ['community', 'following', 'my', 'saved']
