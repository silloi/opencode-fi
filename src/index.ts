import type { Plugin } from "@opencode-ai/plugin"

const DEFAULT_URL = "https://www.youtube.com/watch?v=jfKfPfyJRdk"
const STREAM_URL = process.env.OPENCODE_FI_URL || DEFAULT_URL

export const OpencodeFiPlugin: Plugin = async ({ client, $ }) => {
  let mpvProcess: Bun.Subprocess | null = null
  let isStarting = false
  let dependenciesChecked = false
  let dependenciesAvailable = false

  // 起動時に前回のmpvプロセスをクリーンアップ（出力を抑制）
  try {
    const cleanup = Bun.spawn([
      "sh", "-c",
      `pkill -f 'mpv --no-video --really-quiet ${STREAM_URL}' >/dev/null 2>&1 || true`
    ])
    await cleanup.exited
  } catch {
    // プロセスがいなければ無視
  }

  async function checkDependencies(): Promise<boolean> {
    if (dependenciesChecked) return dependenciesAvailable
    dependenciesAvailable = Bun.which("mpv") !== null && Bun.which("yt-dlp") !== null
    dependenciesChecked = true
    return dependenciesAvailable
  }

  async function startMusic() {
    // 二重起動を確実に防止（ロック機構）
    if (isStarting || mpvProcess) return
    isStarting = true

    if (!(await checkDependencies())) {
      isStarting = false
      await client.app.log({
        body: {
          service: "opencode-fi",
          level: "warn",
          message: "Missing dependencies: mpv, yt-dlp. Please install them.",
        },
      })
      return
    }

    try {
      mpvProcess = Bun.spawn(["mpv", "--no-video", "--really-quiet", STREAM_URL])

      // プロセスが予期せず終了した場合のクリーンアップ
      const proc = mpvProcess
      proc.exited.then(() => {
        if (mpvProcess === proc) mpvProcess = null
      }).catch(() => {
        if (mpvProcess === proc) mpvProcess = null
      })

      await client.app.log({
        body: {
          service: "opencode-fi",
          level: "info",
          message: "Started lofi BGM",
        },
      })
    } catch (e: any) {
      mpvProcess = null
      await client.app.log({
        body: {
          service: "opencode-fi",
          level: "error",
          message: `Failed to start mpv: ${e.message}`,
        },
      })
    } finally {
      isStarting = false
    }
  }

  async function stopMusic(reason: string) {
    if (mpvProcess) {
      try {
        mpvProcess.kill()
        mpvProcess = null
        await client.app.log({
          body: {
            service: "opencode-fi",
            level: "info",
            message: `Stopped lofi BGM (${reason})`,
          },
        })
      } catch (e: any) {
        await client.app.log({
          body: {
            service: "opencode-fi",
            level: "error",
            message: `Failed to stop mpv: ${e.message}`,
          },
        })
      }
    }
  }

  return {
    event: async ({ event }) => {
      const eventType = event.type as string
      // AIが応答を生成し始めたらBGM開始
      if (eventType === "message.part.delta") {
        await startMusic()
      }
      // セッションがアイドル状態になったらBGM停止
      if (eventType === "session.idle") {
        await stopMusic("session idle")
      }
    },
    "permission.ask": async () => {
      await stopMusic("permission asked")
    },
  }
}
