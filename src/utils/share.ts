import { copy } from "../constants/copy";
import type { CurrentUser } from "../types/feed";

export function buildProfileShareText(user: CurrentUser): string {
  return [
    `${user.companyName} — ${user.district}`,
    `${user.companyCategory} · ${user.verified ? copy.share.verified : copy.share.unverified}`,
    copy.share.capabilities(user.capabilities.join(", ")),
    copy.share.contact(user.name, user.phone, user.zalo),
    copy.share.submittedBy(user.name, user.companyName),
    copy.share.via,
  ].join("\n");
}

export function buildPostShareLink(postId: string): string {
  return `https://netnet.app/post/${postId}`;
}
