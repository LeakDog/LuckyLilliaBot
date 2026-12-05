// Written by scripts/gen-sdk-internal.mts from the code that makes these methods; do not edit by hand.
import type { Bot } from './universal.js'

type Call = (...args: any[]) => Promise<any>

/**
 * Native capability groups live directly on internal; import the NTQQ plugin's /native types for their signatures.
 * Deprecated root methods retain their OneBot parameters and results; message_id also accepts session.messageId.
 */
export interface NTQQInternal extends NTQQNativeAPI {
  /** @deprecated Legacy OneBot `batch_delete_group_member`. Use native capability groups on internal (messages, groups, etc.). */
  batchDeleteGroupMember(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `can_send_image`. Use native capability groups on internal (messages, groups, etc.). */
  canSendImage(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `can_send_record`. Use native capability groups on internal (messages, groups, etc.). */
  canSendRecord(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `clean_cache`. Use native capability groups on internal (messages, groups, etc.). */
  cleanCache(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `create_group_album`. Use native capability groups on internal (messages, groups, etc.). */
  createGroupAlbum(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `create_group_file_folder`. Use native capability groups on internal (messages, groups, etc.). */
  createGroupFileFolder(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `delete_essence_msg`. Use native capability groups on internal (messages, groups, etc.). */
  deleteEssenceMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `delete_friend`. Use native capability groups on internal (messages, groups, etc.). */
  deleteFriend(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `delete_group_album`. Use native capability groups on internal (messages, groups, etc.). */
  deleteGroupAlbum(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `delete_group_file`. Use native capability groups on internal (messages, groups, etc.). */
  deleteGroupFile(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `delete_group_folder`. Use native capability groups on internal (messages, groups, etc.). */
  deleteGroupFolder(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `_delete_group_notice`. Use native capability groups on internal (messages, groups, etc.). */
  deleteGroupNotice(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `delete_msg`. Use native capability groups on internal (messages, groups, etc.). */
  deleteMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `download_file`. Use native capability groups on internal (messages, groups, etc.). */
  downloadFile(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `download_flash_file`. Use native capability groups on internal (messages, groups, etc.). */
  downloadFlashFile(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `fetch_custom_face`. Use native capability groups on internal (messages, groups, etc.). */
  fetchCustomFace(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `fetch_emoji_like`. Use native capability groups on internal (messages, groups, etc.). */
  fetchEmojiLike(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `forward_friend_single_msg`. Use native capability groups on internal (messages, groups, etc.). */
  forwardFriendSingleMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `forward_group_single_msg`. Use native capability groups on internal (messages, groups, etc.). */
  forwardGroupSingleMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `friend_poke`. Use native capability groups on internal (messages, groups, etc.). */
  friendPoke(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_ai_characters`. Use native capability groups on internal (messages, groups, etc.). */
  getAiCharacters(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_config`. Use native capability groups on internal (messages, groups, etc.). */
  getConfig(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_cookies`. Use native capability groups on internal (messages, groups, etc.). */
  getCookies(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_credentials`. Use native capability groups on internal (messages, groups, etc.). */
  getCredentials(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_csrf_token`. Use native capability groups on internal (messages, groups, etc.). */
  getCsrfToken(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_doubt_friends_add_request`. Use native capability groups on internal (messages, groups, etc.). */
  getDoubtFriendsAddRequest(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_essence_msg_list`. Use native capability groups on internal (messages, groups, etc.). */
  getEssenceMsgList(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_file`. Use native capability groups on internal (messages, groups, etc.). */
  getFile(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_flash_file_download_urls`. Use native capability groups on internal (messages, groups, etc.). */
  getFlashFileDownloadUrls(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_flash_file_info`. Use native capability groups on internal (messages, groups, etc.). */
  getFlashFileInfo(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_forward_msg`. Use native capability groups on internal (messages, groups, etc.). */
  getForwardMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_friend_list`. Use native capability groups on internal (messages, groups, etc.). */
  getFriendList(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_friend_msg_history`. Use native capability groups on internal (messages, groups, etc.). */
  getFriendMsgHistory(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_friends_with_category`. Use native capability groups on internal (messages, groups, etc.). */
  getFriendsWithCategory(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_album_list`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupAlbumList(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_album_media_list`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupAlbumMediaList(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_at_all_remain`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupAtAllRemain(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_file_system_info`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupFileSystemInfo(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_file_url`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupFileUrl(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_files_by_folder`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupFilesByFolder(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_honor_info`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupHonorInfo(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_ignore_add_request`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupIgnoreAddRequest(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_info`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupInfo(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_list`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupList(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_member_info`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupMemberInfo(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_member_list`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupMemberList(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_msg_history`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupMsgHistory(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `_get_group_notice`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupNotice(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `_get_group_notice_acklist`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupNoticeAcklist(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_root_files`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupRootFiles(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_shut_list`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupShutList(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_signed_list`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupSignedList(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_group_system_msg`. Use native capability groups on internal (messages, groups, etc.). */
  getGroupSystemMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_guild_list`. Use native capability groups on internal (messages, groups, etc.). */
  getGuildList(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_image`. Use native capability groups on internal (messages, groups, etc.). */
  getImage(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_login_info`. Use native capability groups on internal (messages, groups, etc.). */
  getLoginInfo(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_msg`. Use native capability groups on internal (messages, groups, etc.). */
  getMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_private_file_url`. Use native capability groups on internal (messages, groups, etc.). */
  getPrivateFileUrl(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_profile_like`. Use native capability groups on internal (messages, groups, etc.). */
  getProfileLike(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_profile_like_count`. Use native capability groups on internal (messages, groups, etc.). */
  getProfileLikeCount(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_profile_like_me`. Use native capability groups on internal (messages, groups, etc.). */
  getProfileLikeMe(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_qq_avatar`. Use native capability groups on internal (messages, groups, etc.). */
  getQqAvatar(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_recommend_face`. Use native capability groups on internal (messages, groups, etc.). */
  getRecommendFace(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_record`. Use native capability groups on internal (messages, groups, etc.). */
  getRecord(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_rkey`. Use native capability groups on internal (messages, groups, etc.). */
  getRkey(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_robot_uin_range`. Use native capability groups on internal (messages, groups, etc.). */
  getRobotUinRange(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_status`. Use native capability groups on internal (messages, groups, etc.). */
  getStatus(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_stranger_info`. Use native capability groups on internal (messages, groups, etc.). */
  getStrangerInfo(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `get_version_info`. Use native capability groups on internal (messages, groups, etc.). */
  getVersionInfo(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `group_poke`. Use native capability groups on internal (messages, groups, etc.). */
  groupPoke(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `llonebot_debug`. Use native capability groups on internal (messages, groups, etc.). */
  llonebotDebug(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `mark_msg_as_read`. Use native capability groups on internal (messages, groups, etc.). */
  markMsgAsRead(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `move_group_file`. Use native capability groups on internal (messages, groups, etc.). */
  moveGroupFile(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `ocr_image`. Use native capability groups on internal (messages, groups, etc.). */
  ocrImage(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `rename_group_file`. Use native capability groups on internal (messages, groups, etc.). */
  renameGroupFile(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `rename_group_file_folder`. Use native capability groups on internal (messages, groups, etc.). */
  renameGroupFileFolder(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `reshare_flash_file`. Use native capability groups on internal (messages, groups, etc.). */
  reshareFlashFile(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `scan_qrcode`. Use native capability groups on internal (messages, groups, etc.). */
  scanQrcode(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `send_forward_msg`. Use native capability groups on internal (messages, groups, etc.). */
  sendForwardMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `send_group_ai_record`. Use native capability groups on internal (messages, groups, etc.). */
  sendGroupAiRecord(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `send_group_forward_msg`. Use native capability groups on internal (messages, groups, etc.). */
  sendGroupForwardMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `send_group_msg`. Use native capability groups on internal (messages, groups, etc.). */
  sendGroupMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `_send_group_notice`. Use native capability groups on internal (messages, groups, etc.). */
  sendGroupNotice(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `send_group_sign`. Use native capability groups on internal (messages, groups, etc.). */
  sendGroupSign(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `send_like`. Use native capability groups on internal (messages, groups, etc.). */
  sendLike(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `send_msg`. Use native capability groups on internal (messages, groups, etc.). */
  sendMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `send_pb`. Use native capability groups on internal (messages, groups, etc.). */
  sendPb(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `send_poke`. Use native capability groups on internal (messages, groups, etc.). */
  sendPoke(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `send_private_forward_msg`. Use native capability groups on internal (messages, groups, etc.). */
  sendPrivateForwardMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `send_private_msg`. Use native capability groups on internal (messages, groups, etc.). */
  sendPrivateMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_config`. Use native capability groups on internal (messages, groups, etc.). */
  setConfig(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_doubt_friends_add_request`. Use native capability groups on internal (messages, groups, etc.). */
  setDoubtFriendsAddRequest(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_essence_msg`. Use native capability groups on internal (messages, groups, etc.). */
  setEssenceMsg(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_friend_add_request`. Use native capability groups on internal (messages, groups, etc.). */
  setFriendAddRequest(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_friend_category`. Use native capability groups on internal (messages, groups, etc.). */
  setFriendCategory(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_friend_remark`. Use native capability groups on internal (messages, groups, etc.). */
  setFriendRemark(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_add_request`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupAddRequest(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_admin`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupAdmin(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_ban`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupBan(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_card`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupCard(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_file_forever`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupFileForever(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_kick`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupKick(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_leave`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupLeave(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_msg_mask`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupMsgMask(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_name`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupName(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_portrait`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupPortrait(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_remark`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupRemark(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_special_title`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupSpecialTitle(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_group_whole_ban`. Use native capability groups on internal (messages, groups, etc.). */
  setGroupWholeBan(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_input_status`. Use native capability groups on internal (messages, groups, etc.). */
  setInputStatus(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_msg_emoji_like`. Use native capability groups on internal (messages, groups, etc.). */
  setMsgEmojiLike(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_online_status`. Use native capability groups on internal (messages, groups, etc.). */
  setOnlineStatus(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_qq_avatar`. Use native capability groups on internal (messages, groups, etc.). */
  setQqAvatar(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_qq_profile`. Use native capability groups on internal (messages, groups, etc.). */
  setQqProfile(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `set_restart`. Use native capability groups on internal (messages, groups, etc.). */
  setRestart(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `unset_msg_emoji_like`. Use native capability groups on internal (messages, groups, etc.). */
  unsetMsgEmojiLike(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `upload_flash_file`. Use native capability groups on internal (messages, groups, etc.). */
  uploadFlashFile(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `upload_group_album`. Use native capability groups on internal (messages, groups, etc.). */
  uploadGroupAlbum(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `upload_group_file`. Use native capability groups on internal (messages, groups, etc.). */
  uploadGroupFile(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `upload_private_file`. Use native capability groups on internal (messages, groups, etc.). */
  uploadPrivateFile(params?: Record<string, unknown>): Promise<any>
  /** @deprecated Legacy OneBot `voice_msg_to_text`. Use native capability groups on internal (messages, groups, etc.). */
  voiceMsgToText(params?: Record<string, unknown>): Promise<any>
}

/** Extended by @luckylillia-dev/plugin-nt-protocol/native; type-only, no protocol startup. */
export interface NTQQNativeAPI {}

/** @deprecated Use NTQQInternal. The NTQQ platform is named `ntqq`. */
export type LuckyLilliaInternal = NTQQInternal

/**
 * Group, C2C, media, menu and panel endpoints on `bot.internal.group` of the QQ official bot (`qq`).
 * Path parameters are raw Tencent IDs, in order; then the body, or the query for GET and DELETE.
 */
export interface QQGroupInternal {
  acknowledgeInteraction: Call
  approveJoinRequest: Call
  batchRemoveGroupMembers: Call
  completeMediaImage: Call
  completeUploadGuild: Call
  completeUploadPrivate: Call
  createJoinApprovalStrategy: Call
  createPanel: Call
  deleteJoinApprovalStrategy: Call
  deleteMediaImage: Call
  deleteMessage: Call
  deletePanel: Call
  deletePrivateMessage: Call
  executeJoinApprovalStrategy: Call
  generateUrlLink: Call
  getBotGroupState: Call
  getGateway: Call
  getGatewayBot: Call
  getGroupInfo: Call
  getGroupMember: Call
  getGroupMemberBlacklist: Call
  getGroupMembers: Call
  getJoinApprovalStrategyList: Call
  getJoinRequestList: Call
  getMediaImages: Call
  getMenu: Call
  getPanel: Call
  getPanels: Call
  getRestrictChatSetting: Call
  modifyGroupMemberBlacklist: Call
  modifyJoinApprovalStrategy: Call
  modifyJoinApprovalStrategyWhitelist: Call
  modifyPanel: Call
  modifyPanelTarget: Call
  prepareMediaImage: Call
  sendFileGuild: Call
  sendFilePrivate: Call
  sendMessage: Call
  sendPrivateMessage: Call
  setMenu: Call
  setRestrictChatSetting: Call
  uploadPartFinishGuild: Call
  uploadPartFinishPrivate: Call
  uploadPrepareGuild: Call
  uploadPreparePrivate: Call
}

/**
 * Guild, channel and guild-DM endpoints on `bot.internal.guild` of the QQ official bot (`qq`).
 * Path parameters are raw Tencent IDs (without the neutral API's `qqguild:` prefix), in order; then the body, or
 * the query for GET and DELETE.
 */
export interface QQGuildInternal {
  addGuildMemberRole: Call
  controlChannelAudio: Call
  createDMS: Call
  createGuildAnnounce: Call
  createGuildApiPermissionDemand: Call
  createGuildChannel: Call
  createGuildRole: Call
  createPinsMessage: Call
  createPost: Call
  createReaction: Call
  createSchedule: Call
  deleteChannel: Call
  deleteDM: Call
  deleteMessage: Call
  deleteReaction: Call
  getChannel: Call
  getChannelMemberPermissions: Call
  getChannelOnlineNums: Call
  getChannelRole: Call
  getChannels: Call
  getGuild: Call
  getGuildApiPermissions: Call
  getGuildMember: Call
  getGuildMembers: Call
  getGuildRoleMembers: Call
  getGuildRoles: Call
  getGuilds: Call
  getMe: Call
  getMessage: Call
  getMessageSetting: Call
  getPinsMessage: Call
  getReactions: Call
  getSchedule: Call
  getSchedules: Call
  getThread: Call
  listThreads: Call
  modifyChannel: Call
  modifyChannelMemberPermissions: Call
  modifyChannelRole: Call
  modifyGuildRole: Call
  modifySchedule: Call
  muteGuildMember: Call
  muteGuildOrMembers: Call
  removeChannelMic: Call
  removeGuildAnnounce: Call
  removeGuildMember: Call
  removeGuildMemberRole: Call
  removeGuildRole: Call
  removePinsMessage: Call
  removePost: Call
  removeSchedule: Call
  sendDM: Call
  sendMessage: Call
  setChannelMic: Call
}

/**
 * `bot.internal` of the QQ official bot (`qq`): grouped under `group` and `guild` (also reachable through Satori
 * `/v1/internal/<group>/<method>`). Root methods are deprecated aliases kept for source compatibility.
 */
export interface QQInternal {
  readonly group: QQGroupInternal
  readonly guild: QQGuildInternal
  /** @deprecated Use `group.acknowledgeInteraction` on internal. */
  acknowledgeInteraction: Call
  /** @deprecated Use `guild.addGuildMemberRole` on internal. */
  addGuildMemberRole: Call
  /** @deprecated Use `group.approveJoinRequest` on internal. */
  approveJoinRequest: Call
  /** @deprecated Use `group.batchRemoveGroupMembers` on internal. */
  batchRemoveGroupMembers: Call
  /** @deprecated Use `group.completeMediaImage` on internal. */
  completeMediaImage: Call
  /** @deprecated Use `group.completeUploadGuild` on internal. */
  completeUploadGuild: Call
  /** @deprecated Use `group.completeUploadPrivate` on internal. */
  completeUploadPrivate: Call
  /** @deprecated Use `guild.controlChannelAudio` on internal. */
  controlChannelAudio: Call
  /** @deprecated Use `guild.createDMS` on internal. */
  createDMS: Call
  /** @deprecated Use `guild.createGuildAnnounce` on internal. */
  createGuildAnnounce: Call
  /** @deprecated Use `guild.createGuildApiPermissionDemand` on internal. */
  createGuildApiPermissionDemand: Call
  /** @deprecated Use `guild.createGuildChannel` on internal. */
  createGuildChannel: Call
  /** @deprecated Use `guild.createGuildRole` on internal. */
  createGuildRole: Call
  /** @deprecated Use `group.createJoinApprovalStrategy` on internal. */
  createJoinApprovalStrategy: Call
  /** @deprecated Use `group.createPanel` on internal. */
  createPanel: Call
  /** @deprecated Use `guild.createPinsMessage` on internal. */
  createPinsMessage: Call
  /** @deprecated Use `guild.createPost` on internal. */
  createPost: Call
  /** @deprecated Use `guild.createReaction` on internal. */
  createReaction: Call
  /** @deprecated Use `guild.createSchedule` on internal. */
  createSchedule: Call
  /** @deprecated Use `guild.deleteChannel` on internal. */
  deleteChannel: Call
  /** @deprecated Use `guild.deleteDM` on internal. */
  deleteDM: Call
  /** @deprecated Use `guild.deleteMessage` on internal. */
  deleteGuildMessage: Call
  /** @deprecated Use `group.deleteJoinApprovalStrategy` on internal. */
  deleteJoinApprovalStrategy: Call
  /** @deprecated Use `group.deleteMediaImage` on internal. */
  deleteMediaImage: Call
  /** @deprecated Use `group.deleteMessage` on internal. */
  deleteMessage: Call
  /** @deprecated Use `group.deletePanel` on internal. */
  deletePanel: Call
  /** @deprecated Use `group.deletePrivateMessage` on internal. */
  deletePrivateMessage: Call
  /** @deprecated Use `guild.deleteReaction` on internal. */
  deleteReaction: Call
  /** @deprecated Use `group.executeJoinApprovalStrategy` on internal. */
  executeJoinApprovalStrategy: Call
  /** @deprecated Use `group.generateUrlLink` on internal. */
  generateUrlLink: Call
  /** @deprecated Use `group.getBotGroupState` on internal. */
  getBotGroupState: Call
  /** @deprecated Use `guild.getChannel` on internal. */
  getChannel: Call
  /** @deprecated Use `guild.getChannelMemberPermissions` on internal. */
  getChannelMemberPermissions: Call
  /** @deprecated Use `guild.getChannelOnlineNums` on internal. */
  getChannelOnlineNums: Call
  /** @deprecated Use `guild.getChannelRole` on internal. */
  getChannelRole: Call
  /** @deprecated Use `guild.getChannels` on internal. */
  getChannels: Call
  /** @deprecated Use `group.getGateway` on internal. */
  getGateway: Call
  /** @deprecated Use `group.getGatewayBot` on internal. */
  getGatewayBot: Call
  /** @deprecated Use `group.getGroupInfo` on internal. */
  getGroupInfo: Call
  /** @deprecated Use `group.getGroupMember` on internal. */
  getGroupMember: Call
  /** @deprecated Use `group.getGroupMemberBlacklist` on internal. */
  getGroupMemberBlacklist: Call
  /** @deprecated Use `group.getGroupMembers` on internal. */
  getGroupMembers: Call
  /** @deprecated Use `guild.getGuild` on internal. */
  getGuild: Call
  /** @deprecated Use `guild.getGuildApiPermissions` on internal. */
  getGuildApiPermissions: Call
  /** @deprecated Use `guild.getGuildMember` on internal. */
  getGuildMember: Call
  /** @deprecated Use `guild.getGuildMembers` on internal. */
  getGuildMembers: Call
  /** @deprecated Use `guild.getGuildRoleMembers` on internal. */
  getGuildRoleMembers: Call
  /** @deprecated Use `guild.getGuildRoles` on internal. */
  getGuildRoles: Call
  /** @deprecated Use `guild.getGuilds` on internal. */
  getGuilds: Call
  /** @deprecated Use `group.getJoinApprovalStrategyList` on internal. */
  getJoinApprovalStrategyList: Call
  /** @deprecated Use `group.getJoinRequestList` on internal. */
  getJoinRequestList: Call
  /** @deprecated Use `guild.getMe` on internal. */
  getMe: Call
  /** @deprecated Use `group.getMediaImages` on internal. */
  getMediaImages: Call
  /** @deprecated Use `group.getMenu` on internal. */
  getMenu: Call
  /** @deprecated Use `guild.getMessage` on internal. */
  getMessage: Call
  /** @deprecated Use `guild.getMessageSetting` on internal. */
  getMessageSetting: Call
  /** @deprecated Use `group.getPanel` on internal. */
  getPanel: Call
  /** @deprecated Use `group.getPanels` on internal. */
  getPanels: Call
  /** @deprecated Use `guild.getPinsMessage` on internal. */
  getPinsMessage: Call
  /** @deprecated Use `guild.getReactions` on internal. */
  getReactions: Call
  /** @deprecated Use `group.getRestrictChatSetting` on internal. */
  getRestrictChatSetting: Call
  /** @deprecated Use `guild.getSchedule` on internal. */
  getSchedule: Call
  /** @deprecated Use `guild.getSchedules` on internal. */
  getSchedules: Call
  /** @deprecated Use `guild.getThread` on internal. */
  getThread: Call
  /** @deprecated Use `guild.listThreads` on internal. */
  listThreads: Call
  /** @deprecated Use `guild.modifyChannel` on internal. */
  modifyChannel: Call
  /** @deprecated Use `guild.modifyChannelMemberPermissions` on internal. */
  modifyChannelMemberPermissions: Call
  /** @deprecated Use `guild.modifyChannelRole` on internal. */
  modifyChannelRole: Call
  /** @deprecated Use `group.modifyGroupMemberBlacklist` on internal. */
  modifyGroupMemberBlacklist: Call
  /** @deprecated Use `guild.modifyGuildRole` on internal. */
  modifyGuildRole: Call
  /** @deprecated Use `group.modifyJoinApprovalStrategy` on internal. */
  modifyJoinApprovalStrategy: Call
  /** @deprecated Use `group.modifyJoinApprovalStrategyWhitelist` on internal. */
  modifyJoinApprovalStrategyWhitelist: Call
  /** @deprecated Use `group.modifyPanel` on internal. */
  modifyPanel: Call
  /** @deprecated Use `group.modifyPanelTarget` on internal. */
  modifyPanelTarget: Call
  /** @deprecated Use `guild.modifySchedule` on internal. */
  modifySchedule: Call
  /** @deprecated Use `guild.muteGuildMember` on internal. */
  muteGuildMember: Call
  /** @deprecated Use `guild.muteGuildOrMembers` on internal. */
  muteGuildOrMembers: Call
  /** @deprecated Use `group.prepareMediaImage` on internal. */
  prepareMediaImage: Call
  /** @deprecated Use `guild.removeChannelMic` on internal. */
  removeChannelMic: Call
  /** @deprecated Use `guild.removeGuildAnnounce` on internal. */
  removeGuildAnnounce: Call
  /** @deprecated Use `guild.removeGuildMember` on internal. */
  removeGuildMember: Call
  /** @deprecated Use `guild.removeGuildMemberRole` on internal. */
  removeGuildMemberRole: Call
  /** @deprecated Use `guild.removeGuildRole` on internal. */
  removeGuildRole: Call
  /** @deprecated Use `guild.removePinsMessage` on internal. */
  removePinsMessage: Call
  /** @deprecated Use `guild.removePost` on internal. */
  removePost: Call
  /** @deprecated Use `guild.removeSchedule` on internal. */
  removeSchedule: Call
  /** @deprecated Use `guild.sendDM` on internal. */
  sendDM: Call
  /** @deprecated Use `group.sendFileGuild` on internal. */
  sendFileGuild: Call
  /** @deprecated Use `group.sendFilePrivate` on internal. */
  sendFilePrivate: Call
  /** @deprecated Use `guild.sendMessage` on internal. */
  sendGuildMessage: Call
  /** @deprecated Use `group.sendMessage` on internal. */
  sendMessage: Call
  /** @deprecated Use `group.sendPrivateMessage` on internal. */
  sendPrivateMessage: Call
  /** @deprecated Use `guild.setChannelMic` on internal. */
  setChannelMic: Call
  /** @deprecated Use `group.setMenu` on internal. */
  setMenu: Call
  /** @deprecated Use `group.setRestrictChatSetting` on internal. */
  setRestrictChatSetting: Call
  /** @deprecated Use `group.uploadPartFinishGuild` on internal. */
  uploadPartFinishGuild: Call
  /** @deprecated Use `group.uploadPartFinishPrivate` on internal. */
  uploadPartFinishPrivate: Call
  /** @deprecated Use `group.uploadPrepareGuild` on internal. */
  uploadPrepareGuild: Call
  /** @deprecated Use `group.uploadPreparePrivate` on internal. */
  uploadPreparePrivate: Call
}

export interface PlatformInternals {
  ntqq: NTQQInternal
  qq: QQInternal
}

/**
 * The bot's `internal` with the methods of its platform typed, when the bot is on that platform; undefined otherwise:
 * `internalOf(session.bot, 'qq')?.group.getGroupInfo(groupOpenid)`.
 */
export function internalOf<P extends keyof PlatformInternals>(bot: Bot, platform: P): PlatformInternals[P] | undefined {
  return bot.platform === platform ? bot.internal as unknown as PlatformInternals[P] : undefined
}
