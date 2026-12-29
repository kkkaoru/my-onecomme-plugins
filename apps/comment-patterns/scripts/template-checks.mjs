/* eslint-disable max-lines -- テンプレート描画チェックをまとめる */
// Runs with bun.
// 既定テーマ (basic) の DOM から各パターンの描画結果を読む。
export const SUPER_CHAT_TIERS = [
  ['¥100', 'rgb(30, 136, 229)'],
  ['¥200', 'rgb(0, 184, 212)'],
  ['¥500', 'rgb(0, 191, 165)'],
  ['¥1,000', 'rgb(255, 202, 40)'],
  ['¥2,000', 'rgb(245, 124, 0)'],
  ['¥5,000', 'rgb(194, 24, 91)'],
  ['¥10,000', 'rgb(208, 0, 0)'],
]

export const EXPECTED = [
  ['firstCommentDisplay', 'flex'],
  ['firstCommentFontSize', '24px'],
  ['firstTime', true],
  ['multilineHtml', true],
  ['emoteImage', true],
  ['owner', true],
  ['moderator', true],
  ['memberBadge', true],
  ['memberColor', '#2ba640'],
  ['superchatBg', 'rgb(30, 136, 229)'],
  ['superchatText', 'rgb(255, 255, 255)'],
  ['superchatPaid', true],
  ['superchatTiers', true],
  ['stickerCustom', true],
  ['stickerEmote', true],
  ['stickerSuper', true],
  ['bilibiliSticker', true],
  ['giftImageCount', true],
  ['jewelColor', 'rgb(116, 6, 172)'],
  ['jewelNoCurrency', true],
  ['bitsPaid', true],
  ['channelPointPaid', true],
  ['freeGiftPaid', true],
  ['membershipComment', true],
  ['membershipText', 'プラチナ メンバー'],
  ['giftImage', true],
  ['sourceRoomBadge', true],
  ['allOptions', true],
]

const inspectLayout = (page) =>
  page.evaluate(() => {
    const comments = [...document.querySelectorAll('.comment')]
    const [first] = comments
    return {
      count: comments.length,
      firstCommentDisplay: first ? getComputedStyle(first).display : '',
      firstCommentFontSize: first ? getComputedStyle(first).fontSize : '',
    }
  })

const inspectAttributes = (page) =>
  page.evaluate(() => {
    const comments = [...document.querySelectorAll('.comment')]
    const byText = (text) => comments.find((comment) => comment.textContent.includes(text))
    const member = comments.find((comment) => comment.dataset.member === 'true')
    const multiline = byText('1行目')
    const sourceRoom = comments.find(
      (comment) => comment.querySelector('.badge.source-room img') !== null,
    )
    return {
      emoteImage: document.querySelector('.comment-text .emote-image') !== null,
      firstTime: comments.some(
        (comment) =>
          comment.textContent.includes('はじめまして！') && comment.dataset.isNew === 'true',
      ),
      memberBadge: member?.dataset.member === 'true' && member.querySelector('.badge img') !== null,
      memberColor: member?.style.getPropertyValue('--lcv-membership-color').trim() ?? '',
      moderator: comments.some(
        (comment) =>
          comment.dataset.moderator === 'true' &&
          comment.textContent.includes('落ち着いて楽しもうね'),
      ),
      multilineHtml: multiline?.querySelector('.comment-text b')?.textContent === '2行目',
      owner: comments.some(
        (comment) =>
          comment.dataset.owner === 'true' && comment.textContent.includes('配信おつかれさま！'),
      ),
      sourceRoomBadge: sourceRoom?.querySelector('.badge.source-room img')?.title === '別枠',
    }
  })

const inspectPaid = (page) =>
  page.evaluate(() => {
    const comments = [...document.querySelectorAll('.comment')]
    const byText = (text) => comments.find((comment) => comment.textContent.includes(text))
    const superchat = byText('スパチャで応援します！ ¥100')
    const allOptions = byText('今日も最高の配信！')
    return {
      allOptions:
        allOptions?.dataset.owner === 'true' &&
        allOptions.dataset.moderator === 'true' &&
        allOptions.dataset.member === 'true' &&
        allOptions.dataset.paid === 'true',
      giftImage: byText('プレゼント')?.querySelector('.gift-image') !== null,
      membershipText:
        byText('メンバーシップに加入しました')?.querySelector('.paid-text')?.textContent?.trim() ??
        '',
      superchatBg: superchat ? getComputedStyle(superchat).backgroundColor : '',
      superchatPaid: superchat?.querySelector('.paid-text strong')?.textContent === '¥100',
      superchatText: superchat
        ? getComputedStyle(superchat.querySelector('.comment-text')).color
        : '',
    }
  })

const inspectSuperChats = (page) =>
  page.evaluate((tiers) => {
    const comments = [...document.querySelectorAll('.comment')]
    const byText = (text) => comments.find((comment) => comment.textContent.includes(text))
    return tiers.every(([amount, background]) => {
      const element = byText(`スパチャで応援します！ ${amount}`)
      const paid = element?.querySelector('.paid-text strong')?.textContent === amount
      return (
        element !== undefined && paid && getComputedStyle(element).backgroundColor === background
      )
    })
  }, SUPER_CHAT_TIERS)

const inspectStickers = (page) =>
  page.evaluate(() => {
    const comments = [...document.querySelectorAll('.comment')]
    const byText = (text) => comments.find((comment) => comment.textContent.includes(text))
    return {
      bilibiliSticker: document.querySelector('.comment-text img[alt="スティッカー"]') !== null,
      stickerCustom: byText('かわいいスタンプ')?.querySelector('.comment-text img') !== null,
      stickerEmote: document.querySelector('.comment-text .emote-image') !== null,
      stickerSuper: document.querySelector('.comment-text .gift-sticker') !== null,
    }
  })

const inspectGiftTypes = (page) =>
  page.evaluate(() => {
    const comments = [...document.querySelectorAll('.comment')]
    const byText = (text) => comments.find((comment) => comment.textContent.includes(text))
    const paid = (text) => byText(text)?.querySelector('.paid-text strong')?.textContent
    const giftImages = document.querySelectorAll('.comment-text .gift-image').length
    const jewel = comments.find((comment) => comment.querySelector('img[alt="ジュエル"]') !== null)
    return {
      bitsPaid: paid('Cheer100') === '100 Bits',
      channelPointPaid: paid('いつも応援してるよ！') === '10 CP',
      freeGiftPaid: paid('無料ギフト') === '無料ギフト',
      giftImageCount: giftImages >= 12,
      jewelColor: jewel ? getComputedStyle(jewel).backgroundColor : '',
      jewelNoCurrency: jewel?.querySelector('.paid-text') === null,
      membershipComment:
        byText('記念日おめでとう！')?.querySelector('.paid-text')?.textContent?.trim() ===
        'プラチナ メンバー',
    }
  })

export const inspectTemplate = async (page) => ({
  ...(await inspectLayout(page)),
  ...(await inspectAttributes(page)),
  ...(await inspectPaid(page)),
  ...(await inspectStickers(page)),
  ...(await inspectGiftTypes(page)),
  superchatTiers: await inspectSuperChats(page),
})
