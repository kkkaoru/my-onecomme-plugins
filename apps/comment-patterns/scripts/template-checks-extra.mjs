// Runs with bun.
// モデレーション・翻訳・リスナーアイコンの描画結果を読む。
export const EXPECTED_EXTRA = [
  ['moderationHeld', true],
  ['moderationApproved', true],
  ['moderationHidden', true],
  ['translated', true],
  ['iconNoneDefault', true],
  ['iconVariants', true],
  ['membershipGift', true],
  ['nameEnglish', true],
  ['nameJapanese', true],
  ['nameVariants', true],
  ['jewelVariants', true],
  ['systemNotices', true],
  ['badgeVariants', true],
  ['badgeImageCount', true],
  ['noConsecutiveDuplicates', true],
  ['noConsecutiveSameText', true],
  ['maxLength', true],
  ['lengthVariants', true],
]

const inspectModeration = (page) =>
  page.evaluate(() => {
    const comments = [...document.querySelectorAll('.comment')]
    const texts = comments.map((comment) => comment.textContent)
    const has = (text) => texts.some((item) => item.includes(text))
    return {
      moderationApproved: has('配信楽しみにしてたよ！'),
      moderationHeld: has('こんばんは、みなさん！'),
      moderationHidden: !has('ないしょの応援メッセージ'),
      systemNotices:
        has('コメントはモデレーターにより削除されました') &&
        has('コメントはモデレーターによりタイムアウトしました') &&
        has('コメントはモデレーターにより保留されました'),
      translated:
        has('こんにちは') &&
        has('Hello') &&
        document.querySelector('.origin') !== null &&
        document.querySelector('.t') !== null,
    }
  })

const inspectIcons = (page) =>
  page.evaluate(() => {
    const comments = [...document.querySelectorAll('.comment')]
    const iconNone = comments.find(
      (comment) =>
        comment.textContent.includes('なるほど！') && comment.querySelector('.avatar img') === null,
    )
    const avatarSources = new Set(
      [...document.querySelectorAll('.comment .avatar img')].map((image) => image.src),
    )
    const membershipGift = comments.find((comment) =>
      comment.textContent.includes('メンバーシップ ギフトを 2 個贈りました'),
    )
    const badgeImages = [...document.querySelectorAll('.comment .badge img')]
    const jewelSources = new Set(
      [...document.querySelectorAll('.comment-text img[alt="ジュエル"]')].map((image) => image.src),
    )
    return {
      badgeImageCount: badgeImages.length >= 12,
      badgeVariants: new Set(badgeImages.map((image) => image.src)).size >= 8,
      iconNoneDefault:
        iconNone?.querySelector('.avatar') !== null &&
        iconNone?.querySelector('.avatar img') === null,
      jewelVariants: jewelSources.size >= 5,
      iconVariants: avatarSources.size >= 6,
      membershipGift:
        membershipGift?.querySelector('.paid-text')?.textContent?.trim() === 'プラチナ メンバー',
    }
  })

const inspectNames = (page) =>
  page.evaluate(() => {
    const names = [...document.querySelectorAll('.comment .name')].map((element) =>
      element.textContent.trim(),
    )
    return {
      nameEnglish:
        names.some((name) => name.includes('Mia')) &&
        names.some((name) => name.includes('Alex Rivera')),
      nameJapanese:
        names.some((name) => name.includes('みなと')) &&
        names.some((name) => name.includes('ミナト')) &&
        names.some((name) => name.includes('湊')),
      nameVariants: new Set(names).size >= 12,
    }
  })

const inspectConsecutive = (page) =>
  page.evaluate(() => {
    const comments = [...document.querySelectorAll('.comment')]
    const signatures = comments.map((comment) =>
      [
        comment.querySelector('.comment-text')?.textContent ?? '',
        comment.querySelector('.name')?.textContent.trim() ?? '',
        comment.querySelector('.avatar img')?.src ?? '',
      ].join('\u0000'),
    )
    const texts = comments.map(
      (comment) => comment.querySelector('.comment-text')?.textContent ?? '',
    )
    return {
      noConsecutiveDuplicates: signatures.every(
        (value, index) => index === 0 || value !== signatures[index - 1],
      ),
      noConsecutiveSameText: texts.every(
        (value, index) => index === 0 || value !== texts[index - 1],
      ),
    }
  })

const inspectLengths = (page) =>
  page.evaluate(() => {
    const lengths = [...document.querySelectorAll('.comment .comment-text')].map(
      (element) => (element.textContent ?? '').length,
    )
    return {
      maxLength: Math.max(...lengths) <= 200,
      lengthVariants: [1, 5, 10, 30, 80, 150, 200].every((length) => lengths.includes(length)),
    }
  })

export const inspectExtra = async (page) => ({
  ...(await inspectModeration(page)),
  ...(await inspectIcons(page)),
  ...(await inspectNames(page)),
  ...(await inspectConsecutive(page)),
  ...(await inspectLengths(page)),
})
