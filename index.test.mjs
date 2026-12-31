import { describe, test, expect, afterEach } from "bun:test"
import * as pluginModule from "./index.mjs"
import { GenshinsekaiAuthPlugin, _internal } from "./index.mjs"

const activeServers = []

function startMockServer(handler) {
  const server = Bun.serve({
    port: 0,
    hostname: "127.0.0.1",
    fetch: handler,
  })
  activeServers.push(server)
  return {
    server,
    origin: `http://127.0.0.1:${server.port}`,
  }
}

afterEach(() => {
  while (activeServers.length > 0) {
    activeServers.pop().stop(true)
  }
})

describe("module exports & package contract", () => {
  test("exports exactly one top-level plugin function and _internal object", () => {
    const exportedFunctions = Object.entries(pluginModule).filter(
      ([, v]) => typeof v === "function",
    )
    expect(exportedFunctions.map(([k]) => k)).toEqual(["GenshinsekaiAuthPlugin"])
    expect(typeof pluginModule._internal).toBe("object")
    expect(pluginModule._internal.PROVIDER).toBe("genshinsekai")
  })

  test("package.json has zero runtime dependencies and valid magpie metadata", async () => {
    const pkg = await Bun.file(new URL("./package.json", import.meta.url)).json()
    const iconBytes = new Uint8Array(await Bun.file(new URL("./icon.png", import.meta.url)).arrayBuffer())
    const expectedIconUri = `data:image/png;base64,${Buffer.from(iconBytes).toString("base64")}`
    expect(pkg.name).toBe("opencode-genshinsekai-auth")
    expect(pkg.version).toBe("0.1.2")
    expect(_internal.PLUGIN_VERSION).toBe(pkg.version)
    expect(pkg.main).toBe("./index.mjs")
    expect(pkg.exports["."]).toBe("./index.mjs")
    expect(pkg.exports["./server"]).toBe("./index.mjs")
    expect(pkg.files).toContain("icon.png")
    expect(pkg.files).not.toContain("icon.svg")
    expect(pkg.dependencies).toBeUndefined()
    expect(pkg.magpie.name).toBe("元深 API")
    expect(pkg.magpie.maxConcurrency).toBe(16)
    expect(pkg.magpie.icon.startsWith("data:image/png;base64,")).toBe(true)
    expect(pkg.magpie.icon.length).toBeLessThan(30 * 1024)
    expect(pkg.magpie.icon).toBe(_internal.ICON_DATA_URI)
    expect(pkg.magpie.icon).toBe(expectedIconUri)
    expect(pkg.magpie.summary.zh.length).toBeGreaterThan(0)
    expect(pkg.magpie.summary.en.length).toBeGreaterThan(0)
  })
})

describe("config hook", () => {
  test("registers genshinsekai provider with passthrough, searches, and 4-protocol seed models", async () => {
    const hooks = await GenshinsekaiAuthPlugin(
      {},
      { apiBase: "https://api.example.test", webBase: "https://web.example.test" },
    )
    const cfg = {}
    await hooks.config(cfg)

    const prov = cfg.provider.genshinsekai
    expect(prov).toBeDefined()
    expect(prov.name).toBe("元深 API")
    expect(prov.npm).toBe("@ai-sdk/openai-compatible")
    expect(prov.api).toBe("https://api.example.test/v1")
    expect(prov.passthrough).toBe(true)
    expect(prov.searches).toBe(true)

    expect(prov.models["claude-sonnet-4-6"].provider).toEqual({
      npm: "@ai-sdk/anthropic",
      api: "https://api.example.test/v1",
    })
    expect(prov.models["gpt-5.2"].provider).toEqual({
      npm: "@ai-sdk/openai",
      api: "https://api.example.test/v1",
    })
    expect(prov.models["gemini-2.5-pro"].provider).toEqual({
      npm: "@ai-sdk/google",
      api: "https://api.example.test/v1beta",
    })
    expect(prov.models["deepseek-chat"].provider).toEqual({
      npm: "@ai-sdk/openai-compatible",
      api: "https://api.example.test/v1",
    })
  })
})

describe("oauth device code sign-in", () => {
  test("polls pending -> approved and supports dual-group keys for the same user", async () => {
    let pollCount = 0
    let startSeq = 0

    const { origin } = startMockServer(async (req) => {
      const url = new URL(req.url)
      if (url.pathname === "/v1/magpie/device/start" && req.method === "POST") {
        startSeq++
        const body = await req.json()
        expect(body.client).toBe("opencode-genshinsekai-auth")
        expect(body.version).toBe(_internal.PLUGIN_VERSION)
        return Response.json({
          success: true,
          data: {
            device_code: `dev-${startSeq}`,
            user_code: `YS-${startSeq}001`,
            verification_uri: "https://genshinsekai.pro/magpie/authorize",
            verification_uri_complete: `https://genshinsekai.pro/magpie/authorize?code=YS-${startSeq}001`,
            expires_in: 300,
            interval: 0.01,
          },
        })
      }
      if (url.pathname === "/v1/magpie/device/poll" && req.method === "POST") {
        const body = await req.json()
        if (body.device_code === "dev-1") {
          pollCount++
          if (pollCount < 2) {
            return Response.json({ success: true, data: { status: "pending" } })
          }
          return Response.json({
            success: true,
            data: {
              status: "approved",
              key: "sk-default-group-key",
              uid: "u42:t101",
              account_id: "alice@example.com (default)",
              email: "alice@example.com",
              username: "alice",
              token_id: 101,
              token_name: "Magpie Default",
              group: "default",
              web_base_url: "https://genshinsekai.pro",
            },
          })
        }
        if (body.device_code === "dev-2") {
          return Response.json({
            success: true,
            data: {
              status: "approved",
              key: "sk-vip-group-key",
              uid: "u42:t202",
              account_id: "alice@example.com (vip)",
              email: "alice@example.com",
              username: "alice",
              token_id: 202,
              token_name: "Magpie VIP",
              group: "vip",
              web_base_url: "https://genshinsekai.pro",
            },
          })
        }
      }
      return new Response("not found", { status: 404 })
    })

    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin, _minPollIntervalMs: 10 })
    const oauthMethod = hooks.auth.methods.find((m) => m.type === "oauth")

    const flow1 = await oauthMethod.authorize()
    expect(flow1.method).toBe("auto")
    expect(flow1.url).toBe("https://genshinsekai.pro/magpie/authorize?code=YS-1001")
    expect(flow1.instructions).toContain("YS-1001")

    const res1 = await flow1.callback()
    expect(pollCount).toBe(2)
    expect(res1.type).toBe("success")
    expect(res1.key).toBe("sk-default-group-key")
    expect(res1.uid).toBe("u42:t101")
    expect(res1.accountId).toBe("alice@example.com (default)")
    expect(res1.email).toBe("alice@example.com")
    expect(res1.metadata.group).toBe("default")
    expect(res1.metadata.tokenId).toBe(101)

    const flow2 = await oauthMethod.authorize()
    const res2 = await flow2.callback()
    expect(res2.type).toBe("success")
    expect(res2.key).toBe("sk-vip-group-key")
    expect(res2.uid).toBe("u42:t202")
    expect(res2.accountId).toBe("alice@example.com (vip)")
    expect(res2.uid).not.toBe(res1.uid)
    expect(res2.accountId).not.toBe(res1.accountId)
  })

  test("handles denied, expired, and AbortSignal cancellation cleanly", async () => {
    let mode = "denied"
    const { origin } = startMockServer(async (req) => {
      const url = new URL(req.url)
      if (url.pathname === "/v1/magpie/device/start") {
        return Response.json({
          success: true,
          data: {
            device_code: `dev-${mode}`,
            user_code: "YS-9999",
            verification_uri_complete: "https://genshinsekai.pro/magpie/authorize?code=YS-9999",
            expires_in: 60,
            interval: 1,
          },
        })
      }
      if (url.pathname === "/v1/magpie/device/poll") {
        if (mode === "denied") {
          return Response.json({ success: true, data: { status: "denied", error: "用户在网页端拒绝了授权" } })
        }
        if (mode === "expired") {
          return Response.json({ success: true, data: { status: "expired" } })
        }
        return Response.json({ success: true, data: { status: "pending" } })
      }
      return new Response("not found", { status: 404 })
    })

    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin, _minPollIntervalMs: 50 })
    const oauthMethod = hooks.auth.methods.find((m) => m.type === "oauth")

    mode = "denied"
    const deniedFlow = await oauthMethod.authorize()
    const deniedRes = await deniedFlow.callback()
    expect(deniedRes.type).toBe("failed")
    expect(deniedRes.error).toContain("拒绝")

    mode = "expired"
    const expiredFlow = await oauthMethod.authorize()
    const expiredRes = await expiredFlow.callback()
    expect(expiredRes.type).toBe("failed")
    expect(expiredRes.error).toContain("过期")

    mode = "pending"
    const abortFlow = await oauthMethod.authorize()
    const ac = new AbortController()
    setTimeout(() => ac.abort(), 30)
    const t0 = Date.now()
    const abortRes = await abortFlow.callback(undefined, { signal: ac.signal })
    expect(Date.now() - t0).toBeLessThan(800)
    expect(abortRes.type).toBe("failed")
    expect(abortRes.error).toContain("取消")
  })

  test("falls back to /magpie/authorize?code=... when verification_uri is omitted", async () => {
    let call = 0
    const { origin } = startMockServer(async (req) => {
      const url = new URL(req.url)
      if (url.pathname === "/v1/magpie/device/start") {
        call++
        if (call === 1) {
          return Response.json({
            success: true,
            data: {
              device_code: "dev-fallback-1",
              user_code: "YS-FALL1",
              expires_in: 60,
              interval: 1,
            },
          })
        }
        return Response.json({
          success: true,
          data: {
            device_code: "dev-fallback-2",
            user_code: "YS-FALL2",
            verification_uri: "https://custom.genshinsekai.pro/magpie/authorize",
            expires_in: 60,
            interval: 1,
          },
        })
      }
      return new Response("not found", { status: 404 })
    })

    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    const oauthMethod = hooks.auth.methods.find((m) => m.type === "oauth")

    const flow1 = await oauthMethod.authorize()
    expect(flow1.url).toBe("https://genshinsekai.pro/magpie/authorize?code=YS-FALL1")

    const flow2 = await oauthMethod.authorize()
    expect(flow2.url).toBe("https://custom.genshinsekai.pro/magpie/authorize?code=YS-FALL2")
  })

  test("returns friendly Chinese guidance when legacy backend returns 404 or Invalid URL", async () => {
    let mode = "invalid_url_json"
    const { origin } = startMockServer(async (req) => {
      const url = new URL(req.url)
      if (url.pathname === "/v1/magpie/device/start") {
        if (mode === "invalid_url_json") {
          return Response.json(
            {
              error: {
                message: "Invalid URL (POST /v1/magpie/device/start)",
                type: "invalid_request_error",
              },
            },
            { status: 400 },
          )
        }
        if (mode === "not_found") {
          return new Response("404 page not found", { status: 404 })
        }
        if (mode === "invalid_url_text") {
          return new Response("Invalid URL (POST /v1/magpie/device/start)", { status: 500 })
        }
        return Response.json({ error: { message: "service busy" } }, { status: 503 })
      }
      return new Response("not found", { status: 404 })
    })

    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    const oauthMethod = hooks.auth.methods.find((m) => m.type === "oauth")
    const expectedMsg =
      "当前服务端暂未启用网页授权，请先在终端运行 magpie plugin login genshinsekai 2 粘贴 API Key 登录"

    mode = "invalid_url_json"
    expect(await oauthMethod.authorize()).toEqual({ type: "failed", error: expectedMsg })

    mode = "not_found"
    expect(await oauthMethod.authorize()).toEqual({ type: "failed", error: expectedMsg })

    mode = "invalid_url_text"
    expect(await oauthMethod.authorize()).toEqual({ type: "failed", error: expectedMsg })

    mode = "other_error"
    expect(await oauthMethod.authorize()).toEqual({ type: "failed", error: "service busy" })
  })
})

describe("api key sign-in (new + legacy fallback)", () => {
  test("validates key via /v1/magpie/quota and enriches uid/accountId/metadata", async () => {
    const { origin } = startMockServer(async (req) => {
      const url = new URL(req.url)
      if (url.pathname === "/v1/magpie/quota") {
        if (req.headers.get("authorization") === "Bearer sk-valid-new") {
          return Response.json({
            success: true,
            data: {
              uid: "u7:t99",
              account_id: "bob@example.com (svip)",
              email: "bob@example.com",
              username: "bob",
              group: "svip",
              token: { id: 99, name: "Work Key" },
              web_base_url: "https://genshinsekai.pro",
            },
          })
        }
        return Response.json({ error: { message: "无效的令牌" } }, { status: 401 })
      }
      return new Response("not found", { status: 404 })
    })

    const hooks = await GenshinsekaiAuthPlugin({ magpie: { cardActions: true } }, { apiBase: origin })
    const apiMethod = hooks.auth.methods.find((m) => m.type === "api")
    expect(apiMethod.prompts?.[0]?.type).toBe("password")
    expect(apiMethod.prompts?.[0]?.key).toBe("key")
    expect(apiMethod.prompts?.[0]?.validate("")).toBeTruthy()
    expect(apiMethod.prompts?.[0]?.validate("sk-123")).toBeUndefined()

    const hooksOpenCode = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    const apiMethodOC = hooksOpenCode.auth.methods.find((m) => m.type === "api")
    expect(apiMethodOC.prompts?.[0]?.type).toBe("text")

    const ok = await apiMethod.authorize({ key: "sk-valid-new" })
    expect(ok.type).toBe("success")
    expect(ok.key).toBe("sk-valid-new")
    expect(ok.uid).toBe("u7:t99")
    expect(ok.accountId).toBe("bob@example.com (svip)")
    expect(ok.email).toBe("bob@example.com")
    expect(ok.metadata.email).toBe("bob@example.com (svip)")
    expect(ok.metadata.userEmail).toBe("bob@example.com")
    expect(ok.metadata.group).toBe("svip")
    expect(ok.metadata.tokenId).toBe(99)

    const bad = await apiMethod.authorize("sk-invalid")
    expect(bad.type).toBe("failed")
    expect(bad.error).toContain("无效的令牌")
  })

  test("falls back to /v1/models when /v1/magpie/quota returns 404 (legacy backend)", async () => {
    const { origin } = startMockServer(async (req) => {
      const url = new URL(req.url)
      if (url.pathname === "/v1/magpie/quota") {
        return new Response("404 page not found", { status: 404 })
      }
      if (url.pathname === "/v1/models") {
        if (req.headers.get("authorization") === "Bearer sk-legacy-1234567890") {
          return Response.json({ data: [{ id: "deepseek-chat" }] })
        }
        return Response.json({ error: { message: "invalid_api_key" } }, { status: 401 })
      }
      return new Response("not found", { status: 404 })
    })

    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    const apiMethod = hooks.auth.methods.find((m) => m.type === "api")

    const ok = await apiMethod.authorize({ key: "sk-legacy-1234567890" })
    expect(ok.type).toBe("success")
    expect(ok.key).toBe("sk-legacy-1234567890")
    expect(ok.accountId).toBe("sk-leg…7890")

    const bad = await apiMethod.authorize({ key: "sk-bad" })
    expect(bad.type).toBe("failed")
    expect(bad.error).toContain("invalid_api_key")
  })
})

describe("provider.models", () => {
  test("maps 4 protocols, free/rate/cost/searchTool/tag from /v1/magpie/models", async () => {
    const { origin } = startMockServer(async (req) => {
      const url = new URL(req.url)
      if (url.pathname === "/v1/magpie/models") {
        return Response.json({
          success: true,
          data: {
            models: [
              {
                id: "claude-sonnet-4-6",
                name: "Claude Sonnet 4.6",
                protocol: "anthropic",
                rate: 1.0,
                rate_text: "x1",
                input_usd_per_m: 3,
                output_usd_per_m: 15,
                cache_read_usd_per_m: 0.3,
                context_window: 200000,
                max_output_tokens: 64000,
                reasoning: true,
                tool_call: true,
                vision: true,
                search_tool: true,
                tag: "官方直连",
              },
              {
                id: "gpt-5.2",
                name: "GPT-5.2",
                protocol: "responses",
                rate: 0.5,
                rate_text: "x0.5",
                input_usd_per_m: 1.25,
                output_usd_per_m: 10,
                context_window: 400000,
                max_output_tokens: 128000,
                reasoning: true,
                search_tool: true,
              },
              {
                id: "gemini-2.5-pro",
                name: "Gemini 2.5 Pro",
                protocol: "gemini",
                free: true,
                rate: 0,
                context_window: 1048576,
                max_output_tokens: 65536,
                reasoning: true,
              },
              {
                id: "deepseek-chat",
                name: "DeepSeek Chat",
                protocol: "chat",
                rate: 0.2,
                context_window: 128000,
                max_output_tokens: 8192,
                reasoning: false,
                vision: false,
              },
            ],
          },
        })
      }
      return new Response("not found", { status: 404 })
    })

    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    const models = await hooks.provider.models(
      { models: {} },
      { auth: { type: "api", key: "sk-test" } },
    )

    expect(models["claude-sonnet-4-6"].api).toEqual({
      id: "claude-sonnet-4-6",
      url: `${origin}/v1`,
      npm: "@ai-sdk/anthropic",
    })
    expect(models["claude-sonnet-4-6"].rate).toBe("x1")
    expect(models["claude-sonnet-4-6"].free).toBeUndefined()
    expect(models["claude-sonnet-4-6"].searchTool).toBe(true)
    expect(models["claude-sonnet-4-6"].tag).toBe("官方直连")
    expect(models["claude-sonnet-4-6"].cost).toEqual({
      input: 3,
      output: 15,
      cache: { read: 0.3 },
    })

    expect(models["gpt-5.2"].api).toEqual({
      id: "gpt-5.2",
      url: `${origin}/v1`,
      npm: "@ai-sdk/openai",
    })
    expect(models["gpt-5.2"].rate).toBe("x0.5")

    expect(models["gemini-2.5-pro"].api).toEqual({
      id: "gemini-2.5-pro",
      url: `${origin}/v1beta`,
      npm: "@ai-sdk/google",
    })
    expect(models["gemini-2.5-pro"].free).toBe(true)
    expect(models["gemini-2.5-pro"].rate).toBeUndefined()

    expect(models["deepseek-chat"].api).toEqual({
      id: "deepseek-chat",
      url: `${origin}/v1`,
      npm: "@ai-sdk/openai-compatible",
    })
    expect(models["deepseek-chat"].rate).toBe(0.2)
    expect(models["deepseek-chat"].variants).toBeUndefined()
  })

  test("maps dedicated and multimodal image models from /v1/magpie/models", async () => {
    const imageIds = ["gpt-image-2.6-flare", "gpt-image-2.6-sunburst", "custom-painter-v1"]
    const { origin } = startMockServer((req) => {
      if (new URL(req.url).pathname !== "/v1/magpie/models") return new Response(null, { status: 404 })
      return Response.json({
        data: {
          models: [
            ...imageIds.map((id) => ({
              id,
              protocol: "image",
              kind: "image",
              image_output: true,
              rate_text: "x0.45",
              input_usd_per_m: 33.75,
              output_usd_per_m: 67.5,
            })),
            { id: "gemini-2.5-flash-image", protocol: "gemini", image_output: true },
          ],
        },
      })
    })
    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    const models = await hooks.provider.models({ models: {} }, { auth: { type: "api", key: "sk-test" } })

    for (const id of imageIds) {
      const model = models[id]
      expect(model.api).toEqual({ id, npm: "@ai-sdk/openai-compatible", url: `${origin}/v1` })
      expect(model.modalities).toEqual({ input: ["text", "image"], output: ["image"] })
      expect(model.capabilities).toEqual({
        reasoning: false,
        toolcall: false,
        attachment: true,
        input: { text: true, image: true },
        output: { text: false, image: true },
      })
      expect(model.reasoning).toBe(false)
      expect(model.tool_call).toBe(false)
      expect(model.variants).toBeUndefined()
      expect(model.serves).toBeUndefined()
      expect(model.rate).toBe("x0.45")
      expect(model.cost).toEqual({ input: 33.75, output: 67.5 })
    }

    const gemini = models["gemini-2.5-flash-image"]
    expect(gemini.api.npm).toBe("@ai-sdk/google")
    expect(gemini.modalities.output).toEqual(["text", "image"])
    expect(gemini.capabilities.output).toEqual({ text: true, image: true })
  })

  test("honors explicit image capabilities, protocol aliases and output hints", () => {
    const map = (fields) =>
      _internal.mapMagpieModel({ id: "custom-painter-v1", ...fields }, "https://api.example.test")
    for (const protocol of ["image", "images", "image-generation"]) {
      const model = map({ protocol, image_input: false, reasoning_levels: ["high"] })
      expect(model.modalities).toEqual({ input: ["text"], output: ["image"] })
      expect(model.capabilities.attachment).toBe(false)
      expect(model.variants).toBeUndefined()
    }
    const custom = map({ kind: " IMAGE ", reasoning: true, toolcall: true, vision: false })
    expect(custom.capabilities.output).toEqual({ text: false, image: true })
    expect(custom.capabilities.input.image).toBe(false)
    expect(custom.reasoning).toBe(true)
    expect(custom.tool_call).toBe(true)
    expect(custom.variants.high).toEqual({})
    for (const hint of [{ image_output: true }, { modalities: { output: ["image"] } }]) {
      expect(map(hint).modalities.output).toEqual(["text", "image"])
    }
  })

  test("falls back to /v1/models on 404 and retains chat and image models", async () => {
    const imageIds = [
      "gpt-image-1",
      "gpt-image-2.6-flare",
      "codex/gpt-image-2.6-sunburst",
      "dall-e-3",
      "flux-pro",
      "flux.1-dev",
      "imagen-3",
      "qwen-image",
      "z-image",
      "wan2.6-image",
      "wan2.5-t2i-preview",
      "wanx2.1-t2i-turbo",
    ]
    const { origin } = startMockServer(async (req) => {
      const url = new URL(req.url)
      if (url.pathname === "/v1/magpie/models") {
        return new Response("not found", { status: 404 })
      }
      if (url.pathname === "/v1/models") {
        return Response.json({
          data: [
            { id: "claude-sonnet-4-5" },
            { id: "gpt-5.1-codex" },
            { id: "o4-mini" },
            { id: "gemini-2.5-flash" },
            { id: "deepseek-chat" },
            { id: "text-embedding-3-large" },
            { id: "whisper-1" },
            { id: "tts-1" },
            ...imageIds.map((id) => ({ id })),
            { id: "google/gemini-2.5-flash-image-preview" },
            { id: "wanx-v1" },
            { id: "wan2.1-t2v" },
            { id: "sora-2" },
            { id: "midjourney-v6" },
            { id: "bge-reranker-v2" },
          ],
        })
      }
      return new Response("not found", { status: 404 })
    })

    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    const models = await hooks.provider.models(
      { models: {} },
      { auth: { type: "api", key: "sk-legacy" } },
    )

    expect(Object.keys(models).sort()).toEqual([
      ...imageIds,
      "google/gemini-2.5-flash-image-preview",
      "claude-sonnet-4-5",
      "deepseek-chat",
      "gemini-2.5-flash",
      "gpt-5.1-codex",
      "o4-mini",
    ].sort())
    for (const id of imageIds) {
      expect(models[id].api.npm).toBe("@ai-sdk/openai-compatible")
      expect(models[id].modalities.output).toEqual(["image"])
    }
    expect(models["google/gemini-2.5-flash-image-preview"].modalities.output).toEqual(["text", "image"])
    expect(models["claude-sonnet-4-5"].api.npm).toBe("@ai-sdk/anthropic")
    expect(models["gpt-5.1-codex"].api.npm).toBe("@ai-sdk/openai")
    expect(models["o4-mini"].api.npm).toBe("@ai-sdk/openai")
    expect(models["gemini-2.5-flash"].api.npm).toBe("@ai-sdk/google")
    expect(models["gemini-2.5-flash"].api.url).toBe(`${origin}/v1beta`)
    expect(models["deepseek-chat"].api.npm).toBe("@ai-sdk/openai-compatible")
  })

  test("throws error with signIn: 'expired' on 401", async () => {
    const { origin } = startMockServer(() =>
      Response.json({ error: { message: "invalid_api_key" } }, { status: 401 }),
    )

    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    let caught
    try {
      await hooks.provider.models({ models: {} }, { auth: { type: "api", key: "sk-dead" } })
    } catch (err) {
      caught = err
    }
    expect(caught).toBeDefined()
    expect(caught.signIn).toBe("expired")
  })
})

describe("loader.fetch multi-protocol routing & X-Magpie-Sign-In protection", () => {
  test("forwards Images API JSON and multipart bytes with the account key", async () => {
    const received = []
    const { origin } = startMockServer(async (req) => {
      received.push({
        path: new URL(req.url).pathname,
        method: req.method,
        auth: req.headers.get("authorization"),
        type: req.headers.get("content-type"),
        body: Buffer.from(await req.arrayBuffer()),
      })
      return Response.json({ data: [] })
    })
    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    const loaded = await hooks.auth.loader(async () => ({ type: "api", key: "sk-test-codex" }))
    const json = JSON.stringify({ model: "gpt-image-2.6-flare", prompt: "a red apple" })
    const form = new FormData()
    form.set("model", "gpt-image-2.6-sunburst")
    form.set("prompt", "turn it blue")
    form.set("image", Bun.file(new URL("./icon.png", import.meta.url)), "reference.png")
    const multipart = new Response(form)
    const type = multipart.headers.get("content-type")
    const bytes = Buffer.from(await multipart.arrayBuffer())
    expect(type).toContain("multipart/form-data; boundary=")

    await loaded.fetch(`${origin}/v1/images/generations`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer stale" },
      body: json,
    })
    await loaded.fetch(`${origin}/v1/images/edits`, {
      method: "POST",
      headers: { "content-type": type },
      body: bytes,
    })
    const common = { method: "POST", auth: "Bearer sk-test-codex" }
    expect(received).toEqual([
      { ...common, path: "/v1/images/generations", type: "application/json", body: Buffer.from(json) },
      { ...common, path: "/v1/images/edits", type, body: bytes },
    ])
  })

  test("preserves 4 protocol paths, fixes /v1 Gemini path + strips fake ?key=, syncs auth headers", async () => {
    const received = []
    const { origin } = startMockServer(async (req) => {
      const url = new URL(req.url)
      received.push({
        path: url.pathname,
        search: url.search,
        auth: req.headers.get("authorization"),
        xApiKey: req.headers.get("x-api-key"),
        xGoogApiKey: req.headers.get("x-goog-api-key"),
        anthropicBeta: req.headers.get("anthropic-beta"),
      })
      return Response.json({ ok: true })
    })

    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    const loaded = await hooks.auth.loader(async () => ({ type: "api", key: "sk-real-key" }))
    expect(loaded.baseURL).toBeUndefined()

    // 1. Anthropic Messages with passthrough beta query & header
    await loaded.fetch(`${origin}/v1/messages?beta=true`, {
      method: "POST",
      headers: {
        "x-api-key": "stale-placeholder",
        "anthropic-beta": "claude-code-20250219",
      },
      body: JSON.stringify({ model: "claude-sonnet-4-6" }),
    })

    // 2. OpenAI Responses
    await loaded.fetch(`${origin}/v1/responses`, {
      method: "POST",
      headers: { authorization: "Bearer stale" },
      body: JSON.stringify({ model: "gpt-5.2" }),
    })

    // 3. Gemini mistakenly routed to /v1 with ?key=fake&alt=sse -> normalized to /v1beta without key
    await loaded.fetch(`${origin}/v1/models/gemini-2.5-pro:streamGenerateContent?key=fake&alt=sse`, {
      method: "POST",
      headers: { "x-goog-api-key": "stale-goog" },
      body: JSON.stringify({ contents: [] }),
    })

    // 4. Chat completions
    await loaded.fetch(`${origin}/v1/chat/completions`, {
      method: "POST",
      headers: {},
      body: JSON.stringify({ model: "deepseek-chat" }),
    })

    expect(received).toEqual([
      {
        path: "/v1/messages",
        search: "?beta=true",
        auth: "Bearer sk-real-key",
        xApiKey: "sk-real-key",
        xGoogApiKey: null,
        anthropicBeta: "claude-code-20250219",
      },
      {
        path: "/v1/responses",
        search: "",
        auth: "Bearer sk-real-key",
        xApiKey: null,
        xGoogApiKey: null,
        anthropicBeta: null,
      },
      {
        path: "/v1beta/models/gemini-2.5-pro:streamGenerateContent",
        search: "?alt=sse",
        auth: "Bearer sk-real-key",
        xApiKey: null,
        xGoogApiKey: "sk-real-key",
        anthropicBeta: null,
      },
      {
        path: "/v1/chat/completions",
        search: "",
        auth: "Bearer sk-real-key",
        xApiKey: null,
        xGoogApiKey: null,
        anthropicBeta: null,
      },
    ])
  })

  test("marks quota/balance/group 401/403 with X-Magpie-Sign-In: kept, but leaves invalid_api_key unmarked", async () => {
    const { origin } = startMockServer(async (req) => {
      const url = new URL(req.url)
      if (url.pathname === "/v1/quota-err") {
        return Response.json(
          { error: { message: "insufficient_user_quota: 用户余额不足" } },
          { status: 403 },
        )
      }
      if (url.pathname === "/v1/group-401") {
        return Response.json(
          { error: { message: "当前分组无权使用此模型" } },
          { status: 401 },
        )
      }
      if (url.pathname === "/v1/invalid-key") {
        return Response.json(
          { error: { message: "无效的令牌 (invalid_api_key)" } },
          { status: 401 },
        )
      }
      return new Response("ok")
    })

    const hooks = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    const loaded = await hooks.auth.loader(async () => ({ type: "api", key: "sk-test" }))

    const r1 = await loaded.fetch(`${origin}/v1/quota-err`, { method: "POST" })
    expect(r1.status).toBe(403)
    expect(r1.headers.get("X-Magpie-Sign-In")).toBe("kept")
    expect(await r1.text()).toContain("用户余额不足")

    const r2 = await loaded.fetch(`${origin}/v1/group-401`, { method: "POST" })
    expect(r2.status).toBe(401)
    expect(r2.headers.get("X-Magpie-Sign-In")).toBe("kept")

    const r3 = await loaded.fetch(`${origin}/v1/invalid-key`, { method: "POST" })
    expect(r3.status).toBe(401)
    expect(r3.headers.get("X-Magpie-Sign-In")).toBeNull()
  })
})

describe("auth.usage & auth.action", () => {
  test("renders unlimited wallet window and cyclic token window + per-account action URLs", async () => {
    const { origin } = startMockServer(async (req) => {
      const auth = req.headers.get("authorization")
      if (auth === "Bearer sk-unlimited") {
        return Response.json({
          success: true,
          data: {
            plan: "VIP",
            account_id: "alice@example.com (vip)",
            group: "vip",
            currency: "USD",
            user_balance: 128.5,
            user_balance_text: "$128.50",
            token: {
              unlimited_quota: true,
              expired_at: "2027-01-01T00:00:00Z",
            },
            links: {
              top_up: "https://genshinsekai.pro/wallet?from=magpie",
              invoice: "https://genshinsekai.pro/invoices",
              tokens: "https://genshinsekai.pro/keys",
            },
          },
        })
      }
      if (auth === "Bearer sk-cyclic") {
        return Response.json({
          success: true,
          data: {
            plan: "PRO",
            account_id: "bob@example.com (pro)",
            group: "pro",
            currency: "USD",
            user_balance: 45.2,
            user_balance_text: "$45.20",
            token: {
              unlimited_quota: false,
              used_quota_usd: 12.5,
              limit_quota_usd: 50,
              used_percent: 25,
              resets_at: "2026-12-16T00:00:00Z",
              span_seconds: 86400,
            },
          },
        })
      }
      if (auth === "Bearer sk-empty-wallet") {
        return Response.json({
          success: true,
          data: {
            group: "default",
            currency: "USD",
            user_balance: 0,
            user_balance_text: "$0.00",
            token: {
              unlimited_quota: false,
              used_quota_usd: 5,
              limit_quota_usd: 20,
              used_percent: 25,
            },
          },
        })
      }
      return Response.json({ error: { message: "invalid" } }, { status: 401 })
    })

    const hooks = await GenshinsekaiAuthPlugin(
      { magpie: { cardActions: true } },
      { apiBase: origin },
    )

    // Scenario A: unlimited token -> prepaid wallet window
    const authA = async () => ({ type: "api", key: "sk-unlimited", uid: "u1:t1" })
    const usageA = await hooks.auth.usage(authA)
    expect(usageA.plan).toBe("VIP")
    expect(usageA.user).toBe("alice@example.com (vip)")
    expect(usageA.balance).toBe("$128.50")
    expect(usageA.until).toBe("2027-01-01T00:00:00Z")
    expect(usageA.windows).toEqual([
      { name: "账户余额", balance: 128.5, unit: "USD", balanceText: "$128.50" },
    ])
    expect(usageA.actions.map((a) => a.id)).toEqual(["top-up", "invoice", "tokens"])

    expect(await hooks.auth.action(authA, null, { id: "top-up" })).toEqual({
      url: "https://genshinsekai.pro/wallet?from=magpie",
    })
    expect(await hooks.auth.action(authA, null, { id: "invoice" })).toEqual({
      url: "https://genshinsekai.pro/invoices",
    })
    expect(await hooks.auth.action(authA, null, { id: "tokens" })).toEqual({
      url: "https://genshinsekai.pro/keys",
    })

    // Uncached fallback action URLs (before usage() populates linksByAccount, and non-HTTPS webBase fallback)
    const authUncached = async () => ({ type: "api", key: "sk-uncached", uid: "u999:t999" })
    expect(await hooks.auth.action(authUncached, null, { id: "top-up" })).toEqual({
      url: "https://genshinsekai.pro/wallet",
    })
    expect(await hooks.auth.action(authUncached, null, { id: "invoice" })).toEqual({
      url: "https://genshinsekai.pro/invoices",
    })
    expect(await hooks.auth.action(authUncached, null, { id: "tokens" })).toEqual({
      url: "https://genshinsekai.pro/keys",
    })

    const hooksHttpWeb = await GenshinsekaiAuthPlugin(
      { magpie: { cardActions: true } },
      { apiBase: origin, webBase: "http://127.0.0.1:3000" },
    )
    expect(await hooksHttpWeb.auth.action(authUncached, null, { id: "top-up" })).toEqual({
      url: "https://genshinsekai.pro/wallet",
    })
    expect(await hooksHttpWeb.auth.action(authUncached, null, { id: "invoice" })).toEqual({
      url: "https://genshinsekai.pro/invoices",
    })
    expect(await hooksHttpWeb.auth.action(authUncached, null, { id: "tokens" })).toEqual({
      url: "https://genshinsekai.pro/keys",
    })

    // Scenario B: finite cyclic token + positive wallet balance -> aside wallet window
    const authB = async () => ({ type: "api", key: "sk-cyclic", uid: "u2:t2" })
    const usageB = await hooks.auth.usage(authB)
    expect(usageB.windows).toEqual([
      {
        name: "令牌周期额度",
        amount: 12.5,
        limit: 50,
        unit: "USD",
        used: 25,
        display: "$12.50 / $50.00",
        resetsAt: "2026-12-16T00:00:00Z",
        span: 86400,
      },
      {
        name: "账户总余额",
        display: "$45.20",
        aside: true,
      },
    ])

    // Scenario B2: finite token + zero wallet balance -> non-aside balance: 0 window
    const authC = async () => ({ type: "api", key: "sk-empty-wallet", uid: "u3:t3" })
    const usageC = await hooks.auth.usage(authC)
    expect(usageC.windows[1]).toEqual({
      name: "账户总余额",
      balance: 0,
      unit: "USD",
      balanceText: "$0.00",
    })

    // OpenCode / older magpie without cardActions -> actions omitted
    const hooksNoActions = await GenshinsekaiAuthPlugin({}, { apiBase: origin })
    const usageNoActions = await hooksNoActions.auth.usage(authA)
    expect(usageNoActions.actions).toBeUndefined()

    // 401 -> signIn: "expired"
    const usageDead = await hooks.auth.usage(async () => ({ type: "api", key: "sk-dead" }))
    expect(usageDead.signIn).toBe("expired")
    expect(usageDead.windows).toEqual([])
  })
})
