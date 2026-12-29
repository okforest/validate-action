// Written by scripts/pin-betterleaks.mjs (`pnpm pin:betterleaks`); do not edit by hand.

/** The Betterleaks release the action downloads, and the checksums it must match. */
export const BETTERLEAKS_PIN = {
  version: "2.0.3",
  archives: {
    "darwin-arm64": {
      url: "https://github.com/betterleaks/betterleaks/releases/download/v2.0.3/betterleaks_2.0.3_darwin_arm64.tar.gz",
      sha256: "66b4ee570aeb0a8183503c89f39c5f619a526756ddc07ceaf67e7903754b7fce",
    },
    "darwin-x64": {
      url: "https://github.com/betterleaks/betterleaks/releases/download/v2.0.3/betterleaks_2.0.3_darwin_x64.tar.gz",
      sha256: "3a6dd8b2ccef0d6afedb5cffa32b5fcdafd19dda249f4df6a7366ab3f3c364a4",
    },
    "linux-arm64": {
      url: "https://github.com/betterleaks/betterleaks/releases/download/v2.0.3/betterleaks_2.0.3_linux_arm64.tar.gz",
      sha256: "8790663ed57553f56aa8b750773c745fc900a5bf88055a224317fea37f096927",
    },
    "linux-x64": {
      url: "https://github.com/betterleaks/betterleaks/releases/download/v2.0.3/betterleaks_2.0.3_linux_x64.tar.gz",
      sha256: "08300905d9c526a19712779ba05084a734ed9fdcc633da72a8ec4a708a6ba2ac",
    },
    "win32-arm64": {
      url: "https://github.com/betterleaks/betterleaks/releases/download/v2.0.3/betterleaks_2.0.3_windows_arm64.zip",
      sha256: "c53585ba82ebcf6e04a02e9e0fa79b9742038c8d64d0449659c2ab3559aa95be",
    },
    "win32-x64": {
      url: "https://github.com/betterleaks/betterleaks/releases/download/v2.0.3/betterleaks_2.0.3_windows_x64.zip",
      sha256: "16a54819cfa171e42f71ff2814ae88c4bd6d29761b53d2c62b0d0b50f059b2f6",
    },
  },
}
