---
name: screenshot
description: "Use when the user explicitly asks for a desktop or system screenshot (full screen, specific app or window, or a pixel region), or when tool-specific capture capabilities are unavailable and an OS-level capture is needed."
origin: personal
source_repo: openai/skills
source_slug: screenshot
---


# Screenshot Capture

Follow these save-location rules every time:

1) If the user specifies a path, save there.
2) If the user asks for a screenshot without a path, save to the OS default screenshot location (on macOS, `defaults read com.apple.screencapture location`, else `~/Desktop`).
3) If you need a screenshot for your own inspection, save to the temp directory.

## Tool priority

- Prefer tool-specific screenshot capabilities when available (for example: a Figma MCP/skill for Figma files, or Playwright/agent-browser tools for browsers and Electron apps).
- Use this skill when explicitly asked, for whole-system desktop captures, or when a tool-specific capture cannot get what you need.
- Otherwise, treat this skill as the default for desktop apps without a better-integrated capture tool.

This skill ships no helper scripts; use the OS commands below.

## macOS

`screencapture` is built in; `-x` turns off the shutter sound.

- Full screen to a specific path (with several displays, give one filename per display):

```bash
screencapture -x output/screen.png
```

- Pixel region (x,y,w,h):

```bash
screencapture -x -R100,200,800,600 output/region.png
```

- Specific window id (`-o` drops the window shadow):

```bash
screencapture -x -l12345 output/window.png
```

- Interactive selection or window pick:

```bash
screencapture -x -i output/interactive.png
```

To find window ids for an app, list its on-screen windows (prints id, app, title; substring match):

```bash
cat > "$TMPDIR/winlist.swift" <<'EOF'
import CoreGraphics
let app = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : ""
let info = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as! [[String: Any]]
for w in info where (w[kCGWindowLayer as String] as? Int) == 0 {
  let owner = w[kCGWindowOwnerName as String] as? String ?? ""
  if app.isEmpty || owner.localizedCaseInsensitiveContains(app) {
    print(w[kCGWindowNumber as String] ?? "", owner, w[kCGWindowName as String] ?? "")
  }
}
EOF
swift "$TMPDIR/winlist.swift" "AppName"
```

Capturing other apps' windows needs Screen Recording permission for the host app. If a capture is blank or fails with "could not create image from display", ask the user to grant it in System Settings > Privacy & Security > Screen Recording. If the window list comes back empty, make sure the app is visible on screen.

## Linux

Use the first available tool: `scrot`, then `gnome-screenshot`, then ImageMagick `import`. If none is installed (check with `command -v`), ask the user to install one. Coordinate regions need `scrot` or `import`. Full-screen captures cover the virtual desktop (all monitors in one image); use a region to isolate one display.

- Full screen:

```bash
scrot output/screen.png
```

```bash
gnome-screenshot -f output/screen.png
```

```bash
import -window root output/screen.png
```

- Pixel region:

```bash
scrot -a 100,200,800,600 output/region.png
```

```bash
import -window root -crop 800x600+100+200 output/region.png
```

- Active window:

```bash
scrot -u output/window.png
```

```bash
gnome-screenshot -w -f output/window.png
```

## Windows

No capture command is set up here. Prefer a tool-specific capture, or ask the user for the screenshot.

## After capturing

- When a capture writes several files (several displays or windows), view each path in order with the image viewer tool, and only manipulate images if needed or requested.
- To compare a design with the build ("the Figma design does not match"), capture the design with its own tool first, then the running app, and compare the raw screenshots before any manipulation.
- If a capture or save fails with a permission error, the usual cause is the host app's missing Screen Recording permission: name it and ask the user to grant it (see above). Never disable the sandbox to get around it.
- Report the saved file path in the response.
