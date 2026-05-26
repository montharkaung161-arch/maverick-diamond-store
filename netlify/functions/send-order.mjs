export default async (req) => {
  const BOT_TOKEN = Netlify.env.get('TELEGRAM_BOT_TOKEN')
  const CHAT_ID = Netlify.env.get('TELEGRAM_CHAT_ID')

  if (!BOT_TOKEN || !CHAT_ID) {
    return Response.json({ error: 'Telegram credentials not configured' }, { status: 500 })
  }

  let body
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { gameId, serverId, packageName, packagePrice, receiptImage, receiptFileName } = body

  if (!gameId || !serverId || !packageName || !packagePrice) {
    return Response.json({ error: 'Missing required order fields' }, { status: 400 })
  }

  const timestamp = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Yangon' })

  const message = [
    '🛒 *New Order — Maverick Diamond Shop*',
    '',
    `👤 *Game ID:* \`${gameId}\``,
    `🖥️ *Server ID:* \`${serverId}\``,
    `💎 *Package:* ${packageName}`,
    `💰 *Amount:* ${packagePrice}`,
    `🕐 *Time:* ${timestamp} (MMT)`,
  ].join('\n')

  const telegramApiBase = `https://api.telegram.org/bot${BOT_TOKEN}`

  // Send text notification
  const textRes = await fetch(`${telegramApiBase}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text: message,
      parse_mode: 'Markdown',
    }),
  })

  if (!textRes.ok) {
    const err = await textRes.json()
    return Response.json({ error: 'Failed to send Telegram message', detail: err }, { status: 502 })
  }

  // Send receipt photo if provided
  if (receiptImage) {
    try {
      const base64Data = receiptImage.replace(/^data:image\/\w+;base64,/, '')
      const imageBuffer = Buffer.from(base64Data, 'base64')

      const formData = new FormData()
      formData.append('chat_id', CHAT_ID)
      formData.append('caption', `📄 Receipt for order: ${packageName} — ${gameId}`)
      formData.append(
        'photo',
        new Blob([imageBuffer], { type: 'image/jpeg' }),
        receiptFileName || 'receipt.jpg',
      )

      await fetch(`${telegramApiBase}/sendPhoto`, {
        method: 'POST',
        body: formData,
      })
    } catch {
      // Photo send failed — text message already delivered, continue without error
    }
  }

  return Response.json({ success: true })
}
