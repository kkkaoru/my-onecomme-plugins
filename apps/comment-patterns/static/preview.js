// 既定テンプレート (basic) と同じ DOM とスタイル変数でコメントを描画する。
const setStyle = (element, name, value) => {
  if (typeof value === 'string' && value !== '') {
    element.style.setProperty(name, value)
  }
}

const applyCommentStyle = (element, comment) => {
  const { colors } = comment
  if (colors !== undefined && colors !== null) {
    setStyle(element, '--lcv-background-color', colors.bodyBackgroundColor)
    setStyle(element, '--lcv-text-color', colors.bodyTextColor)
    setStyle(element, '--lcv-comment-shadow', 'none')
  }
  if (comment.isMember === true) {
    setStyle(element, '--lcv-membership-color', '#2ba640')
  }
}

const createBadge = (badge, extraClass = '') => {
  const element = document.createElement('div')
  element.className = extraClass === '' ? 'badge' : `badge ${extraClass}`
  const label = typeof badge.label === 'string' ? badge.label : ''
  if (typeof badge.url === 'string' && badge.url !== '') {
    const image = document.createElement('img')
    image.alt = label
    image.src = badge.url
    image.title = label
    element.append(image)
  } else {
    const span = document.createElement('span')
    span.textContent = label
    element.append(span)
  }
  return element
}

const buildAvatar = (comment) => {
  if (typeof comment.profileImage !== 'string' || comment.profileImage === '') {
    return null
  }
  const avatar = document.createElement('div')
  avatar.className = 'avatar'
  const image = document.createElement('img')
  image.alt = ''
  image.src = comment.profileImage
  avatar.append(image)
  return avatar
}

const buildName = (comment) => {
  const name = document.createElement('div')
  name.className = 'name'
  const { sourceRoom } = comment
  if (
    sourceRoom !== undefined &&
    sourceRoom !== null &&
    typeof sourceRoom.profileImage === 'string'
  ) {
    name.append(
      createBadge({ label: sourceRoom.name, url: sourceRoom.profileImage }, 'source-room'),
    )
  }
  name.append(document.createTextNode(comment.displayName ?? comment.name ?? ''))
  for (const badge of comment.badges ?? []) {
    name.append(createBadge(badge))
  }
  return name
}

const buildBody = (comment) => {
  const body = document.createElement('div')
  body.className = 'comment-body'
  if (typeof comment.paidText === 'string' && comment.paidText !== '') {
    const paid = document.createElement('div')
    paid.className = 'paid-text'
    const strong = document.createElement('strong')
    strong.textContent = comment.paidText
    paid.append(strong)
    body.append(paid)
  }
  if (comment.membership !== undefined && comment.membership !== null) {
    const membership = document.createElement('div')
    membership.className = 'paid-text'
    membership.textContent = `${comment.membership.sub} ${comment.membership.primary}`
    body.append(membership)
  }
  const text = document.createElement('div')
  text.className = 'comment-text'
  text.innerHTML = comment.comment ?? ''
  body.append(text)
  return body
}

const applyDataset = (root, comment) => {
  root.dataset.service = 'youtube'
  root.dataset.user = comment.name ?? ''
  root.dataset.gift = String(comment.hasGift === true)
  root.dataset.owner = String(comment.isOwner === true)
  root.dataset.moderator = String(comment.isModerator === true)
  root.dataset.member = String(comment.isMember === true)
  root.dataset.isNew = String(comment.isFirstTime === true)
  root.dataset.serviceName = 'YouTube'
  root.dataset.serviceId = comment.id ?? ''
  root.dataset.paid = String(typeof comment.paidText === 'string' && comment.paidText !== '')
}

export const renderPreview = (comment) => {
  const root = document.createElement('div')
  root.className = 'comment even'
  applyDataset(root, comment)
  const block = document.createElement('div')
  block.className = 'comment-block'
  block.append(buildName(comment), buildBody(comment))
  const avatar = buildAvatar(comment)
  if (avatar !== null) {
    root.append(avatar)
  }
  root.append(block)
  applyCommentStyle(root, comment)
  return root
}
