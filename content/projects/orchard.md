---
order: 2.5
title: "Orchard"
description: "Free, open-source Magic Keyboard, Trackpad and Mouse support for Windows"
url: "https://orchard.jiaweing.com"
github: "https://github.com/jiaweing/orchard"
techStack: ["open source",".net","c#"]
badges: [{"name":"Preview","color":"green"}]
status: "Active"
year: "2026"
logo: "/content/projects/orchard/logo.webp"
cover: "/content/projects/orchard/cover.webp"
screenshots: ["/content/projects/orchard/screenshot-1.webp","/content/projects/orchard/screenshot-2.webp","/content/projects/orchard/screenshot-3.webp","/content/projects/orchard/screenshot-4.webp"]
lastEdited: "2026-12-05T08:00:00.000Z"
---

**Apple's keyboard, trackpad and mouse, made to feel right on Windows.**
Orchard is a small Windows tray app for people who use a Magic Keyboard, Magic Trackpad or Magic Mouse with a PC. It is free, open source and has no account or telemetry.
### The problem
Apple's input devices pair with Windows, but they do not feel right there. Command and Control are the wrong way round, the top row and Mac shortcuts do nothing useful, the trackpad has no gestures, and you cannot see the battery. The usual fix is a paid utility.
### What Orchard does
- **Keyboard:** Command and Control swapped, Mac shortcuts like Command+Tab and Command+Space that also work in admin windows, the top row as media keys, the globe key and an Fn layer. Only keys from the Apple keyboard are changed.
- **Trackpad:** one button installs an open-source Precision Touchpad driver, with Mac-style gesture presets.
- **Magic Mouse:** pointer, clicks and battery.
- **Battery:** click the tray icon for a small panel with every device's level and charging state, plus an alert before one runs out.
### Design
The settings window is black and white, with no borders: spacing and soft fills do the separating. It follows the Windows light or dark setting, and the battery panel opens against the taskbar wherever the taskbar is. The logo, Keycap bloom, is a four-petal blossom around a key-shaped centre, drawn separately for light and dark taskbars.
### Status
Orchard is a preview, version 0.4.0, for Windows 10 and 11. The mapping logic is covered by unit tests, and a Magic Keyboard (USB-C, 2024) has been seen detected with its battery level, but most features still need testing on real Apple hardware. Magic Mouse scrolling needs a signed driver that does not exist yet, and Touch ID cannot work on Windows.
### Tech
- C# and .NET 10, WPF settings window and tray panel, single-file exe for x64 and Arm
- Low-level keyboard hook and Raw Input, so only Apple devices are remapped
- MIT licence

Orchard is an independent project and is not affiliated with Apple or Magic Utilities.
