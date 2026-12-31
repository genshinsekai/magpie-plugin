const PROVIDER = "genshinsekai"
const PLUGIN_NAME = "opencode-genshinsekai-auth"
const PLUGIN_VERSION = "0.1.2"
const DEFAULT_API_ORIGIN = "https://api.genshinsekai.pro"
const DEFAULT_WEB_ORIGIN = "https://genshinsekai.pro"
const DEFAULT_TIMEOUT_MS = 15_000
const MIN_POLL_INTERVAL_MS = 1_500
const DEFAULT_POLL_INTERVAL_MS = 2_000
const DEFAULT_DEVICE_EXPIRES_S = 600
const MAX_ERROR_LEN = 500

const ICON_DATA_URI =
  "data:image/png;base64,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"

const DEFAULT_VENDOR_HOSTS = new Set([
  "api.anthropic.com",
  "api.openai.com",
  "generativelanguage.googleapis.com",
])

const IMAGE_GEN_MODEL_RE =
  /^(?:gpt-image|dall-e|flux(?:\.1)?-|imagen-|qwen-image|z-image|wan[\d.]*-(?:image|t2i)|wanx[\d.]*-t2i)/i
const MULTIMODAL_IMAGE_MODEL_RE = /^(?:google\/)?gemini.*-image(?:[-_.]|$)/i
const NON_CHAT_MODEL_RE =
  /^(?:text-embedding|embedding|bge-|rerank|whisper|tts-|midjourney|mj[_-]|suno|kling|sora|veo|omni-moderation|text-moderation|moderation|audio-|speech-|stable-diffusion|sdxl|cogview|cogvideo|wanx|wan2\.)/i

const INVALID_AUTH_RE =
  /invalid_api_key|invalid_token|invalid_key|token_expired|api_key_invalid|unauthorized_token|key\s+is\s+invalid|invalid\s+api\s+key|expired\s+api\s+key|token\s+is\s+invalid|revoked|无效的令牌|无效的密钥|令牌已过期|令牌已禁用|令牌不存在|令牌无效|未提供令牌|密钥无效/i

const KEPT_SIGNIN_RE =
  /insufficient_user_quota|insufficient_quota|quota|insufficient|balance|exceeded|model_not_found|model_not_available|not_available|channel_not_found|no_available_channel|余额|额度|分组|无权|权限不足|不支持该模型|模型不可用|不可用|当前分组|未开启/i

const GEMINI_ACTION_PATH_RE =
  /^\/v1(\/models\/[^/]+:(?:streamGenerateContent|generateContent|countTokens|embedContent|batchEmbedContents))/i

function normalizeOrigin(raw, fallback) {
  if (typeof raw !== "string") return fallback
  const trimmed = raw.trim()
  if (!trimmed) return fallback
  try {
    const u = new URL(trimmed)
    const stripped = `${u.origin}${u.pathname}`.replace(/\/+$/, "").replace(/\/v1(?:beta)?$/i, "")
    return stripped || fallback
  } catch {
    return fallback
  }
}

function truncateError(msg, maxLen = MAX_ERROR_LEN) {
  const text = String(msg ?? "").trim()
  if (!text) return "请求失败，请稍后重试"
  return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text
}

function roundTo(num, decimals) {
  const n = Number(num)
  if (!Number.isFinite(n)) return 0
  const factor = 10 ** decimals
  return Math.round(n * factor) / factor
}

function formatUsd(num) {
  const n = Number(num)
  if (!Number.isFinite(n)) return "$0.00"
  return `$${n.toFixed(2)}`
}

function maskKey(key) {
  const s = String(key ?? "").trim()
  if (s.length <= 10) return "genshinsekai"
  return `${s.slice(0, 6)}…${s.slice(-4)}`
}

function getAuthKey(auth) {
  if (!auth || typeof auth !== "object") return ""
  const k = auth.key || auth.access || ""
  return typeof k === "string" ? k.trim() : ""
}

function accountCacheKey(auth) {
  if (auth?.uid !== undefined && auth?.uid !== null && String(auth.uid).trim()) {
    return `uid:${String(auth.uid).trim()}`
  }
  if (auth?.metadata?.uid !== undefined && auth?.metadata?.uid !== null && String(auth.metadata.uid).trim()) {
    return `uid:${String(auth.metadata.uid).trim()}`
  }
  if (auth?.accountId && String(auth.accountId).trim()) {
    return `acct:${String(auth.accountId).trim()}`
  }
  const key = getAuthKey(auth)
  if (!key) return "anonymous"
  let hash = 2166136261
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return `key:${(hash >>> 0).toString(16)}`
}

function inferProtocolFromModelId(modelId) {
  const id = String(modelId ?? "").trim()
  const bare = id.slice(id.lastIndexOf("/") + 1)
  if (IMAGE_GEN_MODEL_RE.test(bare)) return "image"
  if (/^(?:anthropic\/)?claude(?:[-_.]|$)/i.test(id)) return "anthropic"
  if (/^(?:openai\/)?(?:gpt-5|o3|o4|codex)/i.test(id) || /(?:^|[-_/])codex(?:[-_.]|$)/i.test(id)) {
    return "responses"
  }
  if (/^(?:google\/)?gemini(?:[-_.]|$)/i.test(id)) return "gemini"
  return "chat"
}

function normalizeProtocol(protocol, modelId) {
  const p = String(protocol ?? "").trim().toLowerCase()
  if (p === "image" || p === "image-generation" || p === "images") return "image"
  if (p === "anthropic" || p === "claude" || p === "messages") return "anthropic"
  if (p === "responses" || p === "openai-responses" || p === "codex") return "responses"
  if (p === "gemini" || p === "google") return "gemini"
  if (p === "chat" || p === "openai" || p === "openai-compatible" || p === "chat_completions") {
    return "chat"
  }
  return inferProtocolFromModelId(modelId)
}

function protocolEndpoint(protocol, apiOrigin) {
  switch (protocol) {
    case "image":
      // Magpie routes @ai-sdk/openai to Responses, which excludes Images API models.
      return { protocol: "image", npm: "@ai-sdk/openai-compatible", url: `${apiOrigin}/v1` }
    case "anthropic":
      return { protocol: "anthropic", npm: "@ai-sdk/anthropic", url: `${apiOrigin}/v1` }
    case "responses":
      return { protocol: "responses", npm: "@ai-sdk/openai", url: `${apiOrigin}/v1` }
    case "gemini":
      return { protocol: "gemini", npm: "@ai-sdk/google", url: `${apiOrigin}/v1beta` }
    default:
      return { protocol: "chat", npm: "@ai-sdk/openai-compatible", url: `${apiOrigin}/v1` }
  }
}

function isNonChatModel(modelId) {
  const id = String(modelId ?? "").trim()
  if (!id) return true
  const bare = id.slice(id.lastIndexOf("/") + 1)
  if (IMAGE_GEN_MODEL_RE.test(bare)) return false
  return NON_CHAT_MODEL_RE.test(id) || NON_CHAT_MODEL_RE.test(bare)
}

function inferContextLimit(modelId) {
  const id = String(modelId ?? "").toLowerCase()
  if (id.includes("gemini-2") || id.includes("gemini-3") || id.includes("gemini-1.5")) return 1_048_576
  if (id.includes("gpt-5")) return 400_000
  if (id.includes("claude")) return 200_000
  if (id.includes("o3") || id.includes("o4")) return 200_000
  return 128_000
}

function inferOutputLimit(modelId) {
  const id = String(modelId ?? "").toLowerCase()
  if (id.includes("gpt-5")) return 128_000
  if (id.includes("o3") || id.includes("o4")) return 100_000
  if (id.includes("gemini-2.5") || id.includes("gemini-3")) return 65_536
  if (id.includes("claude-opus-4") || id.includes("claude-sonnet-4")) return 64_000
  if (id.includes("claude")) return 16_384
  if (id.includes("deepseek-reasoner") || id.includes("deepseek-r1")) return 32_768
  return 8_192
}

function inferReasoning(modelId) {
  const id = String(modelId ?? "").toLowerCase()
  return (
    id.includes("claude-opus-4") ||
    id.includes("claude-sonnet-4") ||
    id.includes("claude-3-7") ||
    id.includes("gpt-5") ||
    /(?:^|[-_/])o[134](?:[-_.]|$)/.test(id) ||
    id.includes("gemini-2.5") ||
    id.includes("gemini-3") ||
    id.includes("reasoner") ||
    id.includes("thinking") ||
    /(?:^|[-_/])r1(?:[-_.]|$)/.test(id)
  )
}

function inferVision(modelId) {
  const id = String(modelId ?? "").toLowerCase()
  if (id.includes("deepseek-chat") || id.includes("deepseek-reasoner") || id.includes("deepseek-r1")) {
    return false
  }
  return (
    id.includes("claude") ||
    id.includes("gpt-5") ||
    id.includes("gpt-4o") ||
    id.includes("gpt-4.1") ||
    id.includes("gemini") ||
    id.includes("o3") ||
    id.includes("o4") ||
    id.includes("vl") ||
    id.includes("vision")
  )
}

function buildSeedModels(apiOrigin) {
  const specs = [
    {
      id: "claude-sonnet-4-6",
      name: "Claude Sonnet 4.6",
      protocol: "anthropic",
      context: 200_000,
      output: 64_000,
      reasoning: true,
      toolCall: true,
      vision: true,
      searchTool: true,
    },
    {
      id: "claude-opus-4-6",
      name: "Claude Opus 4.6",
      protocol: "anthropic",
      context: 200_000,
      output: 64_000,
      reasoning: true,
      toolCall: true,
      vision: true,
      searchTool: true,
    },
    {
      id: "gpt-5.2",
      name: "GPT-5.2",
      protocol: "responses",
      context: 400_000,
      output: 128_000,
      reasoning: true,
      toolCall: true,
      vision: true,
      searchTool: true,
    },
    {
      id: "gemini-2.5-pro",
      name: "Gemini 2.5 Pro",
      protocol: "gemini",
      context: 1_048_576,
      output: 65_536,
      reasoning: true,
      toolCall: true,
      vision: true,
      searchTool: false,
    },
    {
      id: "deepseek-chat",
      name: "DeepSeek Chat",
      protocol: "chat",
      context: 128_000,
      output: 8_192,
      reasoning: false,
      toolCall: true,
      vision: false,
      searchTool: false,
    },
  ]

  const out = {}
  for (const s of specs) {
    const ep = protocolEndpoint(s.protocol, apiOrigin)
    out[s.id] = {
      id: s.id,
      name: s.name,
      provider: { npm: ep.npm, api: ep.url },
      limit: { context: s.context, output: s.output },
      reasoning: s.reasoning,
      tool_call: s.toolCall,
      modalities: {
        input: s.vision ? ["text", "image"] : ["text"],
        output: ["text"],
      },
      ...(s.searchTool ? { searchTool: true } : {}),
      ...(s.reasoning ? { variants: { low: {}, medium: {}, high: {} } } : {}),
    }
  }
  return out
}

function mapMagpieModel(m, apiOrigin) {
  const id = String(m?.id ?? "").trim()
  if (!id) return null
  const protocol = normalizeProtocol(m.protocol, id)
  const isImageOnly = protocol === "image" || String(m.kind ?? "").trim().toLowerCase() === "image"
  const imageOutput =
    isImageOnly ||
    m.image_output === true ||
    (Array.isArray(m.modalities?.output) && m.modalities.output.includes("image")) ||
    MULTIMODAL_IMAGE_MODEL_RE.test(id)
  const ep = protocolEndpoint(isImageOnly ? "image" : protocol, apiOrigin)
  const isFree = m.free === true

  let rate
  if (!isFree) {
    if (typeof m.rate_text === "string" && m.rate_text.trim()) {
      rate = m.rate_text.trim()
    } else if (typeof m.rate === "number" && Number.isFinite(m.rate) && m.rate > 0) {
      rate = m.rate
    } else if (typeof m.rate === "string" && m.rate.trim() && m.rate.trim() !== "0") {
      rate = m.rate.trim()
    }
  }

  let rateWas
  if (typeof m.rate_was === "string" && m.rate_was.trim()) {
    rateWas = m.rate_was.trim()
  } else if (typeof m.rate_was === "number" && Number.isFinite(m.rate_was) && m.rate_was > 0) {
    rateWas = m.rate_was
  }

  let tag
  if (typeof m.tag === "string" && m.tag.trim()) {
    tag = m.tag.trim().slice(0, 16)
  }

  const context =
    Number.isFinite(Number(m.context_window)) && Number(m.context_window) > 0
      ? Number(m.context_window)
      : inferContextLimit(id)
  const output =
    Number.isFinite(Number(m.max_output_tokens)) && Number(m.max_output_tokens) > 0
      ? Number(m.max_output_tokens)
      : inferOutputLimit(id)

  const reasoning =
    typeof m.reasoning === "boolean" ? m.reasoning : !isImageOnly && inferReasoning(id)
  const toolcall =
    typeof m.tool_call === "boolean"
      ? m.tool_call
      : typeof m.toolcall === "boolean"
        ? m.toolcall
        : !isImageOnly
  const vision =
    typeof m.vision === "boolean"
      ? m.vision
      : typeof m.image_input === "boolean"
        ? m.image_input
        : isImageOnly ||
          (Array.isArray(m.modalities?.input) ? m.modalities.input.includes("image") : inferVision(id))

  let cost
  const inputPrice = m.input_usd_per_m ?? m.cost?.input
  const outputPrice = m.output_usd_per_m ?? m.cost?.output
  const cacheRead = m.cache_read_usd_per_m ?? m.cost?.cache?.read ?? m.cost?.cache_read
  const cacheWrite = m.cache_write_usd_per_m ?? m.cost?.cache?.write ?? m.cost?.cache_write
  if (
    (typeof inputPrice === "number" && Number.isFinite(inputPrice) && inputPrice >= 0) ||
    (typeof outputPrice === "number" && Number.isFinite(outputPrice) && outputPrice >= 0)
  ) {
    cost = {
      input: Number.isFinite(Number(inputPrice)) ? Number(inputPrice) : 0,
      output: Number.isFinite(Number(outputPrice)) ? Number(outputPrice) : 0,
      ...(cacheRead != null || cacheWrite != null
        ? {
            cache: {
              ...(Number.isFinite(Number(cacheRead)) ? { read: Number(cacheRead) } : {}),
              ...(Number.isFinite(Number(cacheWrite)) ? { write: Number(cacheWrite) } : {}),
            },
          }
        : {}),
    }
  }

  let variants
  if (m.variants && typeof m.variants === "object" && !Array.isArray(m.variants)) {
    variants = m.variants
  } else if (Array.isArray(m.reasoning_levels) && m.reasoning_levels.length > 0) {
    variants = Object.fromEntries(m.reasoning_levels.map((lvl) => [String(lvl), {}]))
  } else if (reasoning) {
    variants = { low: {}, medium: {}, high: {} }
  }

  const entry = {
    id,
    name: typeof m.name === "string" && m.name.trim() ? m.name.trim() : id,
    api: { id, url: ep.url, npm: ep.npm },
    provider: { npm: ep.npm, api: ep.url },
    limit: { context, output },
    reasoning,
    tool_call: toolcall,
    modalities: {
      input: vision ? ["text", "image"] : ["text"],
      output: isImageOnly ? ["image"] : imageOutput ? ["text", "image"] : ["text"],
    },
    capabilities: {
      reasoning,
      toolcall,
      attachment: vision,
      input: { text: true, image: vision },
      output: imageOutput ? { text: !isImageOnly, image: true } : { text: true },
    },
    status: typeof m.status === "string" && m.status ? m.status : "active",
  }

  if (isFree) entry.free = true
  if (rate !== undefined) entry.rate = rate
  if (rateWas !== undefined) entry.rateWas = rateWas
  if (tag !== undefined) entry.tag = tag
  if (cost !== undefined) entry.cost = cost
  if (variants !== undefined && (!isImageOnly || reasoning)) entry.variants = variants
  if (m.search_tool === true || m.searchTool === true) entry.searchTool = true
  if (Array.isArray(m.service_tiers) && m.service_tiers.length > 0) {
    entry.serviceTiers = m.service_tiers.map(String)
  } else if (Array.isArray(m.serviceTiers) && m.serviceTiers.length > 0) {
    entry.serviceTiers = m.serviceTiers.map(String)
  }

  return entry
}

function normalizeRequestUrl(rawUrl, effectiveApiOrigin) {
  let u
  try {
    u = new URL(String(rawUrl))
  } catch {
    return String(rawUrl)
  }

  if (DEFAULT_VENDOR_HOSTS.has(u.hostname.toLowerCase())) {
    const target = new URL(effectiveApiOrigin)
    u.protocol = target.protocol
    u.host = target.host
  }

  const geminiMatch = u.pathname.match(GEMINI_ACTION_PATH_RE)
  if (geminiMatch) {
    u.pathname = `/v1beta${geminiMatch[1]}`
  }

  if (u.searchParams.has("key")) {
    u.searchParams.delete("key")
  }

  return u.toString()
}

function shouldKeepSignIn(status, bodyText) {
  if (status !== 401 && status !== 403) return false
  const text = String(bodyText ?? "")
  if (!text) return false
  if (INVALID_AUTH_RE.test(text)) return false
  return KEPT_SIGNIN_RE.test(text)
}

function extractUpstreamError(body) {
  if (!body || typeof body !== "object") return ""
  const candidates = [
    body?.error?.message,
    typeof body?.error === "string" ? body.error : "",
    body?.data?.error,
    body?.message,
    body?.msg,
  ]
  for (const c of candidates) {
    if (typeof c === "string" && c.trim()) return c.trim()
  }
  return ""
}

function combineSignal(externalSignal, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const signals = []
  if (externalSignal) signals.push(externalSignal)
  if (timeoutMs > 0 && typeof AbortSignal.timeout === "function") {
    signals.push(AbortSignal.timeout(timeoutMs))
  }
  if (signals.length === 0) return undefined
  if (signals.length === 1) return signals[0]
  if (typeof AbortSignal.any === "function") return AbortSignal.any(signals)
  return externalSignal
}

function sleepWithSignal(ms, signal) {
  if (signal?.aborted) return Promise.resolve(false)
  return new Promise((resolve) => {
    const onAbort = () => {
      clearTimeout(timer)
      resolve(false)
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener?.("abort", onAbort)
      resolve(true)
    }, ms)
    signal?.addEventListener?.("abort", onAbort, { once: true })
  })
}

async function readJsonSafe(res) {
  try {
    return await res.json()
  } catch {
    return null
  }
}

function ensureHttpsUrl(candidate, fallbackHttps) {
  if (typeof candidate === "string") {
    const trimmed = candidate.trim()
    try {
      const u = new URL(trimmed)
      if (u.protocol === "https:") return u.toString()
    } catch {
      // fall through
    }
  }
  return fallbackHttps
}

function appendUserCode(verificationUri, userCode) {
  if (!userCode) return verificationUri
  try {
    const u = new URL(verificationUri)
    if (!u.searchParams.has("code") && !u.searchParams.has("user_code")) {
      u.searchParams.set("code", userCode)
    }
    return u.toString()
  } catch {
    return verificationUri
  }
}

function buildUsagePayload(d, auth, cardActionsEnabled) {
  const currency = typeof d?.currency === "string" && d.currency.trim() ? d.currency.trim() : "USD"
  const userBalanceRaw = Number(d?.user_balance ?? 0)
  const userBalance = Number.isFinite(userBalanceRaw) ? userBalanceRaw : 0
  const userBalanceText =
    typeof d?.user_balance_text === "string" && d.user_balance_text.trim()
      ? d.user_balance_text.trim()
      : formatUsd(userBalance)

  const token = d?.token && typeof d.token === "object" ? d.token : {}
  const unlimitedQuota = token.unlimited_quota === true
  const limitQuotaUsd = Number(token.limit_quota_usd ?? 0)
  const hasFiniteLimit = !unlimitedQuota && Number.isFinite(limitQuotaUsd) && limitQuotaUsd > 0

  const windows = []

  if (!hasFiniteLimit) {
    windows.push({
      name: "账户余额",
      balance: roundTo(Math.max(0, userBalance), 2),
      unit: currency,
      balanceText: userBalanceText,
    })
  } else {
    const usedUsd = roundTo(Math.max(0, Number(token.used_quota_usd ?? 0)), 2)
    const limitUsd = roundTo(limitQuotaUsd, 2)
    const rawPct =
      typeof token.used_percent === "number" && Number.isFinite(token.used_percent)
        ? token.used_percent
        : limitUsd > 0
          ? (usedUsd / limitUsd) * 100
          : 0
    const usedPct = roundTo(Math.max(0, rawPct), 1)

    const tokenWindow = {
      name: token.resets_at ? "令牌周期额度" : "令牌额度",
      amount: usedUsd,
      limit: limitUsd,
      unit: currency,
      used: usedPct,
      display: `$${usedUsd.toFixed(2)} / $${limitUsd.toFixed(2)}`,
      ...(token.resets_at ? { resetsAt: token.resets_at } : {}),
      ...(Number.isFinite(Number(token.span_seconds)) && Number(token.span_seconds) > 0
        ? { span: Number(token.span_seconds) }
        : {}),
    }
    windows.push(tokenWindow)

    if (userBalance <= 0) {
      windows.push({
        name: "账户总余额",
        balance: 0,
        unit: currency,
        balanceText: userBalanceText,
      })
    } else {
      windows.push({
        name: "账户总余额",
        display: userBalanceText,
        aside: true,
      })
    }
  }

  const plan =
    (typeof d?.plan === "string" && d.plan.trim()) ||
    (typeof d?.group === "string" && d.group.trim() ? d.group.trim().toUpperCase() : "元深 API")

  const user =
    (typeof d?.account_id === "string" && d.account_id.trim()) ||
    (typeof d?.user === "string" && d.user.trim()) ||
    (typeof d?.email === "string" && d.email.trim()) ||
    (typeof d?.username === "string" && d.username.trim()) ||
    auth?.accountId ||
    auth?.email ||
    undefined

  const result = {
    plan,
    ...(user ? { user } : {}),
    balance: userBalanceText,
    ...(token.expired_at ? { until: token.expired_at } : {}),
    windows,
    signIn: "kept",
  }

  if (cardActionsEnabled) {
    result.actions = [
      { id: "top-up", label: "充值", labels: { zh: "充值", en: "Top up" } },
      { id: "invoice", label: "开票中心", labels: { zh: "开票中心", en: "Invoices" } },
      { id: "tokens", label: "令牌管理", labels: { zh: "令牌管理", en: "API Keys" } },
    ]
  }

  return result
}

function buildAuthSuccessFromData(data, key, apiOrigin, webOrigin) {
  const uid =
    data?.uid !== undefined && data?.uid !== null && String(data.uid).trim() !== ""
      ? String(data.uid).trim()
      : undefined
  const email = typeof data?.email === "string" && data.email.trim() ? data.email.trim() : undefined
  const username =
    typeof data?.username === "string" && data.username.trim() ? data.username.trim() : undefined
  const group = typeof data?.group === "string" && data.group.trim() ? data.group.trim() : undefined
  const baseIdentity = email || username || maskKey(key)
  const accountId =
    (typeof data?.account_id === "string" && data.account_id.trim()) ||
    (typeof data?.user === "string" && data.user.trim()) ||
    (group && baseIdentity !== maskKey(key) ? `${baseIdentity} (${group})` : baseIdentity)
  const tokenId = data?.token_id ?? data?.token?.id
  const tokenName = data?.token_name ?? data?.token?.name
  const webBaseUrl = normalizeOrigin(data?.web_base_url, webOrigin)

  return {
    type: "success",
    key,
    ...(uid ? { uid } : {}),
    accountId,
    ...(email ? { email } : {}),
    metadata: {
      ...(uid ? { uid } : {}),
      accountId,
      // Magpie stores type:"api" entries as { type, key, metadata } and uses
      // metadata.email as the account label and deduplication key. Storing
      // accountId here lets multiple group keys for the same user coexist.
      email: accountId,
      ...(email && email !== accountId ? { userEmail: email } : {}),
      ...(username ? { username } : {}),
      ...(tokenId !== undefined && tokenId !== null ? { tokenId } : {}),
      ...(typeof tokenName === "string" && tokenName.trim() ? { tokenName: tokenName.trim() } : {}),
      ...(group ? { group } : {}),
      webBaseUrl,
      apiOrigin,
    },
  }
}

export const GenshinsekaiAuthPlugin = async (pluginInput, options) => {
  const explicitApiBase =
    options?.apiBase ||
    pluginInput?.magpie?.options?.apiBase ||
    process.env.GENSHINSEKAI_API_BASE ||
    ""
  const explicitWebBase =
    options?.webBase ||
    pluginInput?.magpie?.options?.webBase ||
    process.env.GENSHINSEKAI_WEB_BASE ||
    ""

  const configuredApiOrigin = normalizeOrigin(explicitApiBase, DEFAULT_API_ORIGIN)
  const configuredWebOrigin = normalizeOrigin(explicitWebBase, DEFAULT_WEB_ORIGIN)
  const minPollIntervalMs =
    typeof options?._minPollIntervalMs === "number" && options._minPollIntervalMs >= 0
      ? options._minPollIntervalMs
      : MIN_POLL_INTERVAL_MS

  const resolveApiOrigin = (auth) => {
    if (explicitApiBase) return configuredApiOrigin
    return normalizeOrigin(auth?.metadata?.apiOrigin, configuredApiOrigin)
  }

  const resolveWebOrigin = (auth) => {
    if (explicitWebBase) return configuredWebOrigin
    return normalizeOrigin(auth?.metadata?.webBaseUrl, configuredWebOrigin)
  }

  const linksByAccount = new Map()

  const requestHeaders = (key) => {
    const h = {
      accept: "application/json",
      "user-agent": `${PLUGIN_NAME}/${PLUGIN_VERSION}`,
    }
    if (key) h.authorization = `Bearer ${key}`
    return h
  }

  return {
    config: async (cfg) => {
      cfg.provider ??= {}
      cfg.provider[PROVIDER] ??= {
        name: "元深 API",
        npm: "@ai-sdk/openai-compatible",
        api: `${configuredApiOrigin}/v1`,
        passthrough: true,
        searches: true,
        models: buildSeedModels(configuredApiOrigin),
      }
    },

    auth: {
      provider: PROVIDER,
      icon: ICON_DATA_URI,
      maxConcurrency: 16,
      methods: [
        {
          type: "oauth",
          label: "通过元深 API 网页登录",
          async authorize(_inputs, { signal } = {}) {
            const apiOrigin = configuredApiOrigin
            const webOrigin = configuredWebOrigin
            let res
            try {
              res = await fetch(`${apiOrigin}/v1/magpie/device/start`, {
                method: "POST",
                headers: {
                  ...requestHeaders(),
                  "content-type": "application/json",
                },
                body: JSON.stringify({
                  client: PLUGIN_NAME,
                  version: PLUGIN_VERSION,
                }),
                signal: combineSignal(signal),
              })
            } catch (err) {
              if (signal?.aborted) return { type: "failed", error: "已取消登录" }
              return {
                type: "failed",
                error: truncateError(`无法连接元深 API 授权服务：${err?.message || err}`),
              }
            }

            const rawText = await res.text().catch(() => "")
            let body = null
            if (rawText) {
              try {
                body = JSON.parse(rawText)
              } catch {
                body = null
              }
            }
            if (!res.ok || body?.success === false || !body?.data?.device_code) {
              const detail = extractUpstreamError(body)
              if (res.status === 404 || /invalid url/i.test(detail) || /invalid url/i.test(rawText)) {
                return {
                  type: "failed",
                  error:
                    "当前服务端暂未启用网页授权，请先在终端运行 magpie plugin login genshinsekai 2 粘贴 API Key 登录",
                }
              }
              return {
                type: "failed",
                error: truncateError(
                  detail || `发起网页授权失败（HTTP ${res.status}），请稍后重试或改用 API Key 登录`,
                ),
              }
            }

            const startData = body.data
            const deviceCode = String(startData.device_code)
            const userCode = startData.user_code ? String(startData.user_code) : ""
            const expiresIn = Math.max(30, Number(startData.expires_in) || DEFAULT_DEVICE_EXPIRES_S)
            const initialIntervalMs = Math.max(
              minPollIntervalMs,
              Math.round((Number(startData.interval) || DEFAULT_POLL_INTERVAL_MS / 1000) * 1000),
            )
            const url =
              startData.verification_uri_complete ||
              (startData.verification_uri
                ? appendUserCode(String(startData.verification_uri), userCode)
                : appendUserCode(`${webOrigin}/magpie/authorize`, userCode))
            const instructions = userCode
              ? `请在浏览器确认设备授权码：${userCode}`
              : "请在浏览器中完成元深 API 网页授权"

            return {
              url,
              instructions,
              method: "auto",
              async callback(_code, { signal: pollSignal } = {}) {
                const deadline = Date.now() + expiresIn * 1000
                let intervalMs = initialIntervalMs
                let consecutiveErrors = 0

                while (!pollSignal?.aborted && Date.now() < deadline) {
                  let pollRes
                  try {
                    pollRes = await fetch(`${apiOrigin}/v1/magpie/device/poll`, {
                      method: "POST",
                      headers: {
                        ...requestHeaders(),
                        "content-type": "application/json",
                      },
                      body: JSON.stringify({ device_code: deviceCode }),
                      signal: combineSignal(pollSignal),
                    })
                  } catch (err) {
                    if (pollSignal?.aborted) {
                      return { type: "failed", error: "已取消登录" }
                    }
                    consecutiveErrors++
                    if (consecutiveErrors >= 5) {
                      return {
                        type: "failed",
                        error: truncateError(`轮询授权状态失败：${err?.message || err}`),
                      }
                    }
                    const waited = await sleepWithSignal(intervalMs, pollSignal)
                    if (!waited) return { type: "failed", error: "已取消登录" }
                    continue
                  }

                  const pollBody = await readJsonSafe(pollRes)
                  const data = pollBody?.data ?? pollBody ?? {}
                  const status = typeof data?.status === "string" ? data.status.toLowerCase() : ""

                  if (status === "approved") {
                    const key = typeof data.key === "string" ? data.key.trim() : ""
                    if (!key) {
                      return { type: "failed", error: "授权成功但未返回有效 API Key，请重试" }
                    }
                    return buildAuthSuccessFromData(data, key, apiOrigin, webOrigin)
                  }

                  if (status === "denied" || status === "cancelled" || status === "rejected") {
                    return {
                      type: "failed",
                      error: truncateError(data.error || extractUpstreamError(pollBody) || "已取消网页授权"),
                    }
                  }

                  if (status === "expired" || pollRes.status === 410) {
                    return {
                      type: "failed",
                      error: truncateError(
                        data.error || extractUpstreamError(pollBody) || "授权码已过期，请重新登录",
                      ),
                    }
                  }

                  if (status === "slow_down") {
                    intervalMs = Math.min(intervalMs + 1_000, 10_000)
                    consecutiveErrors = 0
                    const waited = await sleepWithSignal(intervalMs, pollSignal)
                    if (!waited) return { type: "failed", error: "已取消登录" }
                    continue
                  }

                  if (status === "pending" || (pollRes.ok && !status)) {
                    consecutiveErrors = 0
                    const waited = await sleepWithSignal(intervalMs, pollSignal)
                    if (!waited) return { type: "failed", error: "已取消登录" }
                    continue
                  }

                  if (pollRes.status >= 400 && pollRes.status < 500) {
                    return {
                      type: "failed",
                      error: truncateError(
                        extractUpstreamError(pollBody) || `授权轮询失败（HTTP ${pollRes.status}）`,
                      ),
                    }
                  }

                  consecutiveErrors++
                  if (consecutiveErrors >= 5) {
                    return {
                      type: "failed",
                      error: truncateError(
                        extractUpstreamError(pollBody) || `授权服务异常（HTTP ${pollRes.status}）`,
                      ),
                    }
                  }
                  const waited = await sleepWithSignal(intervalMs, pollSignal)
                  if (!waited) return { type: "failed", error: "已取消登录" }
                }

                if (pollSignal?.aborted) {
                  return { type: "failed", error: "已取消登录" }
                }
                return { type: "failed", error: "授权码已过期，请重新登录" }
              },
            }
          },
        },
        {
          type: "api",
          label: "粘贴元深 API Key",
          placeholder: "sk-...",
          prompts: [
            {
              type: pluginInput?.magpie ? "password" : "text",
              key: "key",
              message: "元深 API Key",
              placeholder: "sk-...",
              validate: (v) => (String(v ?? "").trim() ? undefined : "请输入有效的元深 API Key"),
            },
          ],
          async authorize(inputs, { signal } = {}) {
            const rawKey =
              typeof inputs === "string"
                ? inputs
                : inputs?.key ?? inputs?.apiKey ?? inputs?.token ?? ""
            const key = String(rawKey ?? "").trim()
            if (!key) {
              return { type: "failed", error: "请输入有效的元深 API Key" }
            }

            const apiOrigin = configuredApiOrigin
            const webOrigin = configuredWebOrigin

            let quotaRes
            try {
              quotaRes = await fetch(`${apiOrigin}/v1/magpie/quota`, {
                method: "GET",
                headers: requestHeaders(key),
                signal: combineSignal(signal),
              })
            } catch (err) {
              if (signal?.aborted) return { type: "failed", error: "已取消登录" }
              return {
                type: "failed",
                error: truncateError(`无法连接元深 API 校验密钥：${err?.message || err}`),
              }
            }

            if (quotaRes.ok) {
              const body = await readJsonSafe(quotaRes)
              const data = body?.data ?? body ?? {}
              return buildAuthSuccessFromData(data, key, apiOrigin, webOrigin)
            }

            if (quotaRes.status === 401) {
              const body = await readJsonSafe(quotaRes)
              return {
                type: "failed",
                error: truncateError(extractUpstreamError(body) || "元深 API Key 无效或已失效，请检查后重试"),
              }
            }

            if (quotaRes.status === 404) {
              let modelsRes
              try {
                modelsRes = await fetch(`${apiOrigin}/v1/models`, {
                  method: "GET",
                  headers: requestHeaders(key),
                  signal: combineSignal(signal),
                })
              } catch (err) {
                if (signal?.aborted) return { type: "failed", error: "已取消登录" }
                return {
                  type: "failed",
                  error: truncateError(`无法连接元深 API 校验密钥：${err?.message || err}`),
                }
              }

              if (modelsRes.ok) {
                return buildAuthSuccessFromData({}, key, apiOrigin, webOrigin)
              }

              const mBody = await readJsonSafe(modelsRes)
              if (modelsRes.status === 401 || modelsRes.status === 403) {
                return {
                  type: "failed",
                  error: truncateError(extractUpstreamError(mBody) || "元深 API Key 无效或无权访问"),
                }
              }
              return {
                type: "failed",
                error: truncateError(extractUpstreamError(mBody) || `校验 API Key 失败（HTTP ${modelsRes.status}）`),
              }
            }

            const qBody = await readJsonSafe(quotaRes)
            return {
              type: "failed",
              error: truncateError(extractUpstreamError(qBody) || `校验 API Key 失败（HTTP ${quotaRes.status}）`),
            }
          },
        },
      ],

      async loader(getAuth) {
        const auth = await getAuth()
        const key = getAuthKey(auth)
        if (!key) return {}

        const effectiveApiOrigin = resolveApiOrigin(auth)

        return {
          apiKey: key,
          async fetch(input, init) {
            const isReq = typeof Request !== "undefined" && input instanceof Request
            const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url
            const targetUrl = normalizeRequestUrl(rawUrl, effectiveApiOrigin)

            const headers = new Headers(init?.headers ?? (isReq ? input.headers : undefined))
            headers.set("authorization", `Bearer ${key}`)
            if (headers.has("x-api-key")) {
              headers.set("x-api-key", key)
            }
            if (headers.has("x-goog-api-key")) {
              headers.set("x-goog-api-key", key)
            }

            const fetchInit = isReq
              ? {
                  method: init?.method ?? input.method,
                  body: init?.body !== undefined ? init.body : input.body,
                  signal: init?.signal ?? input.signal,
                  ...init,
                  headers,
                }
              : { ...init, headers }

            const res = await fetch(targetUrl, fetchInit)

            if (res.status === 401 || res.status === 403) {
              const ct = (res.headers.get("content-type") || "").toLowerCase()
              if (!ct.includes("text/event-stream")) {
                const buf = await res.arrayBuffer()
                const text = new TextDecoder().decode(buf)
                const outHeaders = new Headers(res.headers)
                if (shouldKeepSignIn(res.status, text)) {
                  outHeaders.set("X-Magpie-Sign-In", "kept")
                }
                return new Response(buf, {
                  status: res.status,
                  statusText: res.statusText,
                  headers: outHeaders,
                })
              }
            }

            return res
          },
        }
      },

      async usage(getAuth) {
        const auth = await getAuth()
        const key = getAuthKey(auth)
        if (!key) {
          return { error: "尚未登录元深 API", windows: [] }
        }

        const effectiveApiOrigin = resolveApiOrigin(auth)
        const effectiveWebOrigin = resolveWebOrigin(auth)

        let res
        try {
          res = await fetch(`${effectiveApiOrigin}/v1/magpie/quota`, {
            method: "GET",
            headers: requestHeaders(key),
            signal: combineSignal(undefined),
          })
        } catch (err) {
          return {
            error: truncateError(`额度查询网络异常：${err?.message || err}`),
            windows: [],
            signIn: "kept",
          }
        }

        if (res.status === 401) {
          return {
            error: "API Key 已失效，请重新登录",
            windows: [],
            signIn: "expired",
          }
        }

        if (res.status === 404) {
          return {
            plan: "元深 API",
            ...(auth?.accountId || auth?.email ? { user: auth.accountId || auth.email } : {}),
            error: "当前服务端暂不支持额度查询接口",
            windows: [],
            signIn: "kept",
          }
        }

        const body = await readJsonSafe(res)
        if (!res.ok || body?.success === false) {
          return {
            error: truncateError(extractUpstreamError(body) || `额度查询失败（HTTP ${res.status}）`),
            windows: [],
            signIn: "kept",
          }
        }

        const data = body?.data ?? body ?? {}
        const cacheKey = accountCacheKey(auth)
        linksByAccount.set(cacheKey, {
          webBaseUrl: normalizeOrigin(data.web_base_url, effectiveWebOrigin),
          links: data.links && typeof data.links === "object" ? data.links : {},
        })

        return buildUsagePayload(data, auth, Boolean(pluginInput?.magpie?.cardActions))
      },

      async action(getAuth, _provider, { id } = {}) {
        const auth = await getAuth()
        const cacheKey = accountCacheKey(auth)
        const cached = linksByAccount.get(cacheKey)
        const webOrigin = cached?.webBaseUrl || resolveWebOrigin(auth)
        const links = cached?.links || {}

        switch (id) {
          case "top-up":
            return {
              url: ensureHttpsUrl(
                links.top_up || links.topup || `${webOrigin}/wallet`,
                `${DEFAULT_WEB_ORIGIN}/wallet`,
              ),
            }
          case "invoice":
            return {
              url: ensureHttpsUrl(
                links.invoice || links.invoices || `${webOrigin}/invoices`,
                `${DEFAULT_WEB_ORIGIN}/invoices`,
              ),
            }
          case "tokens":
            return {
              url: ensureHttpsUrl(
                links.tokens || links.token || `${webOrigin}/keys`,
                `${DEFAULT_WEB_ORIGIN}/keys`,
              ),
            }
          default:
            throw new Error(`不支持的操作：${id || "unknown"}`)
        }
      },
    },

    provider: {
      id: PROVIDER,
      async models(provider, { auth } = {}) {
        const key = getAuthKey(auth)
        if (!key) return provider.models

        const effectiveApiOrigin = resolveApiOrigin(auth)

        let res
        try {
          res = await fetch(`${effectiveApiOrigin}/v1/magpie/models`, {
            method: "GET",
            headers: requestHeaders(key),
            signal: combineSignal(undefined),
          })
        } catch {
          return provider.models
        }

        if (res.status === 401) {
          throw Object.assign(new Error("元深 API Key 无效或已失效，请重新登录"), {
            signIn: "expired",
          })
        }

        if (res.ok) {
          const body = await readJsonSafe(res)
          const rawList = Array.isArray(body?.data?.models)
            ? body.data.models
            : Array.isArray(body?.data)
              ? body.data
              : Array.isArray(body?.models)
                ? body.models
                : null

          if (rawList && rawList.length > 0) {
            const mapped = {}
            for (const item of rawList) {
              const entry = mapMagpieModel(item, effectiveApiOrigin)
              if (entry) mapped[entry.id] = entry
            }
            if (Object.keys(mapped).length > 0) return mapped
          }
          return provider.models
        }

        if (res.status === 404) {
          let fallbackRes
          try {
            fallbackRes = await fetch(`${effectiveApiOrigin}/v1/models`, {
              method: "GET",
              headers: requestHeaders(key),
              signal: combineSignal(undefined),
            })
          } catch {
            return provider.models
          }

          if (fallbackRes.status === 401) {
            throw Object.assign(new Error("元深 API Key 无效或已失效，请重新登录"), {
              signIn: "expired",
            })
          }

          if (!fallbackRes.ok) return provider.models

          const fallbackBody = await readJsonSafe(fallbackRes)
          const list = Array.isArray(fallbackBody?.data) ? fallbackBody.data : []
          const mapped = {}
          for (const item of list) {
            const id = String(item?.id ?? "").trim()
            if (!id || isNonChatModel(id)) continue
            const entry = mapMagpieModel(
              {
                id,
                name: item?.name || id,
                protocol: inferProtocolFromModelId(id),
              },
              effectiveApiOrigin,
            )
            if (entry) mapped[entry.id] = entry
          }
          return Object.keys(mapped).length > 0 ? mapped : provider.models
        }

        return provider.models
      },
    },
  }
}

export const _internal = {
  PROVIDER,
  PLUGIN_NAME,
  PLUGIN_VERSION,
  DEFAULT_API_ORIGIN,
  DEFAULT_WEB_ORIGIN,
  ICON_DATA_URI,
  normalizeOrigin,
  truncateError,
  maskKey,
  getAuthKey,
  accountCacheKey,
  inferProtocolFromModelId,
  normalizeProtocol,
  protocolEndpoint,
  isNonChatModel,
  buildSeedModels,
  mapMagpieModel,
  normalizeRequestUrl,
  shouldKeepSignIn,
  extractUpstreamError,
  ensureHttpsUrl,
  buildUsagePayload,
  buildAuthSuccessFromData,
}
