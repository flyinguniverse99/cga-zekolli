import { existsSync } from "node:fs"
import { join } from "node:path"
import chromium from "@sparticuz/chromium"
import puppeteer from "puppeteer-core"

const defaultArgs = ["--lang=en-US,en"]

function getWindowsChromePath(): string {
  const configuredPath = process.env.CHROME_EXECUTABLE_PATH
  const candidates = configuredPath
    ? [configuredPath]
    : [
        process.env.ProgramFiles && join(process.env.ProgramFiles, "Google", "Chrome", "Application", "chrome.exe"),
        process.env["ProgramFiles(x86)"] &&
          join(process.env["ProgramFiles(x86)"], "Google", "Chrome", "Application", "chrome.exe"),
        process.env.LOCALAPPDATA &&
          join(process.env.LOCALAPPDATA, "Google", "Chrome", "Application", "chrome.exe"),
      ].filter((candidate): candidate is string => Boolean(candidate))

  const chromePath = candidates.find(existsSync)
  if (!chromePath) {
    throw new Error(
      "Chrome was not found. Install Google Chrome or set CHROME_EXECUTABLE_PATH to the chrome.exe location.",
    )
  }

  return chromePath
}

export async function launchPuppeteerBrowser(args: string[] = defaultArgs) {
  let executablePath: string
  let launchArgs = args

  if (process.env.CHROME_EXECUTABLE_PATH) {
    executablePath = process.env.CHROME_EXECUTABLE_PATH
  } else if (process.platform === "win32") {
    executablePath = getWindowsChromePath()
  } else if (process.platform === "linux") {
    executablePath = await chromium.executablePath()
    launchArgs = [...chromium.args, ...args]
  } else {
    throw new Error(`Puppeteer browser launch is not configured for ${process.platform}.`)
  }

  return puppeteer.launch({
    args: launchArgs,
    executablePath,
    headless: true,
  })
}
