# Cairn — Student planner for Android and Windows

Cairn is a free, open-source assignment tracker and notes app for students. Turn Google Classroom assignments and Gmail deadlines into reminders, then see what's due on your Android home screen or Windows desktop.

**Notes and reminders work offline without an account.** Sync, Gmail and Google Classroom are invite-only during the beta.

[**Download Cairn**](#installing) · [Request beta access](https://www.linkedin.com/in/vishalkarun/) · [About](#about-cairn) · [Features](#features) · [Privacy](#privacy) · [Run from source](#development) · [Website](https://getcairn.web.app/)

![Cairn's Android inbox showing an interview email, the interview time and the Add as task button](apps/site/public/assets/og.png)

## About Cairn

Student developer [Vishal Karun](https://github.com/Vishalk1604) built Cairn to keep coursework, personal reminders and deadlines from email on one to-do list.

Say your lab report and a scholarship application are both due Friday. Cairn can add the report automatically from [Google Classroom](#google-classroom-assignment-tracker). Connect [Gmail](#gmail-deadline-reminders) and tap **Add as task** on the scholarship email in Cairn. If your professor moves the lab deadline to Monday, the reminder moves too. On Friday, your [Android and Windows widgets](#android-home-screen-and-windows-desktop-widgets) still show the application deadline.

## Installing

| Platform | Latest download | Getting started |
| --- | --- | --- |
| Android 7.0 or newer | [Download the Android APK](https://github.com/Vishalk1604/Cairn/releases/latest/download/Cairn-android.apk) | Open the APK on your phone. Choose **Skip setup** to start with local notes and reminders. |
| Windows 10 or 11 | [Download the Windows installer](https://github.com/Vishalk1604/Cairn/releases/latest/download/Cairn-windows-setup.exe) | Run the installer for your Windows account. Open Cairn from the system tray next to the clock. |

Android may ask for permission to install apps from your browser. The Windows installer runs without admin rights. Because it isn't code-signed, SmartScreen may show an unknown publisher warning.

[Latest release notes](https://github.com/Vishalk1604/Cairn/releases/latest) · [SHA-256 checksums](https://github.com/Vishalk1604/Cairn/releases/latest/download/SHA256SUMS.txt)

<details>
<summary>Verify a download or update Cairn</summary>

To check the Windows installer, run `Get-FileHash .\Cairn-windows-setup.exe` in PowerShell from your download folder. Compare the result with the entry for that file in `SHA256SUMS.txt` from the same release.

Check **Settings → About** for updates on either device. Windows can install updates from the app. On Android, install the new APK over the existing app.

**Upgrading from Android v0.2.0** requires a one-time uninstall because the signing key changed. Save a copy of any unsynced notes and tasks first. Uninstalling removes local data.

</details>

### Set up sync, Gmail and Google Classroom

1. [Message Vishal Karun on LinkedIn](https://www.linkedin.com/in/vishalkarun/) with the email address of the personal Google account you'll use for sign-in. Only this account needs an invite.
2. Once invited, sign in on Android first. Google may show an unverified app warning during the beta. Review the [permissions Cairn requests](https://getcairn.web.app/privacy) before continuing.
3. Add your college account if you use one. Choose Gmail, Classroom or both for each account. You can skip [AI sorting](#ai-sorting).
4. Sign in on Windows with the same personal account. Your notes, tasks, inbox and Classroom posts sync across devices.

## Features

### Google Classroom assignment tracker

See coursework and announcements by class. Choose **Add as task** to keep an assignment's due date, or turn on **Automatically add tasks**. When a teacher changes a deadline, Cairn updates the linked reminder. When you submit your work, Cairn marks it complete.

If your college blocks the Classroom API, Cairn can use English-language Classroom notification emails when you connect Gmail. These posts have less detail and can't tell Cairn when you've submitted work.

On Windows, open the gear in **Classroom** to save attachments from selected classes. Each class gets its own folder, and Google Docs and Slides download as PDFs.

### Gmail deadline reminders

Cairn flags important mail and looks for deadlines. For an email titled “Registration closes Friday at 5 pm”, choose **Add as task** to save the deadline. Mark a sender **Important** or **Not important** to change how future messages are sorted.

Cairn's server checks connected accounts every 10 minutes, even when your phone is off. Choose **Sync now** to check sooner. Notifications cover important mail, new coursework, announcements and daily summaries of what's due.

### Offline notes and recurring reminders

Type a note or reminder in plain English. On Windows, press <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Space</kbd> from any app to open quick capture.

| What you type | What Cairn saves |
| --- | --- |
| `submit report friday 6pm #dbms !high` | A high-priority reminder for Friday at 6 pm, tagged `#dbms` |
| `review notes every other week` | A recurring reminder every two weeks |
| `gym every mon wed fri 6am` | A reminder that repeats on those three days |
| `pay fees 5/1` | A reminder for 5 January, or May 1 where dates are written month first |
| `read chapter 5 of Sun Tzu` | A note with no deadline |

On Android, share links, text or photos from other apps to Cairn. You can also record a voice note. Deleted notes stay in **Settings → Recycle bin** for 30 days.

### Android home screen and Windows desktop widgets

- **Android** has four home-screen widgets: **Tasks** scrolls through every open task, **Today** shows what is overdue or due today, **Next up** shows the one task to do next, and **Quick add** starts a task or note. Add one from **Settings → Add a widget**. Tap a circle to check off a task or a row to open it. Scheduled reminders can fire offline with the app closed.
- **Windows** opens to **Today**, with upcoming tasks, Classroom posts and important email. Turn on **Pin to desktop** to keep Today on your wallpaper. Closing the window keeps reminders running in the system tray. Choose **Quit** from the tray menu to exit.

<details>
<summary>Urgency at a glance</summary>

The widgets, task list and Windows tray icon use the same urgency colors.

| Color | Meaning |
| --- | --- |
| Red | Overdue |
| Amber | Due within 2 hours, or 24 hours for high-priority tasks |
| Yellow | Due later today |
| Blue | Due in the next week |
| Gray | Due later |
| Green | Done |

</details>

## Privacy

- **Local use** keeps notes and reminders on your device. With sync enabled, Cairn stores notes and tasks in Firestore and photos and recordings in your Google Drive.
- **Gmail and Classroom access is read-only.** Cairn skips Spam and Trash. The synced inbox stores details such as the sender, subject, short preview, summary and deadline. Full email bodies stay out of Firestore.
- **Classroom file downloads** on Windows require additional read-only access to Google Drive and Classroom materials. You choose which classes to save.
- **Server storage** includes encrypted Google refresh tokens and, if you add one, your encrypted NVIDIA key. While a message waits for AI sorting, the server can retain its encrypted text for up to three days.

Read the [privacy policy](https://getcairn.web.app/privacy) for details on Google permissions, data storage and revoking access.

### AI sorting

By default, Cairn uses rules to sort mail. If you add your own NVIDIA API key, Cairn sends the text of new emails and Classroom posts to NVIDIA for summaries, folders, tags and deadline detection.

1. On Android, open **Settings → Inbox & AI → Add an NVIDIA API key**.
2. Select **Open the NVIDIA page** and generate a key on [NVIDIA Build](https://build.nvidia.com/openai/gpt-oss-20b).
3. Paste the `nvapi-` key into Cairn and tap **Check and save**.

Use **What matters to you** to describe which messages to prioritize. **Remove key** deletes the key from your phone and Cairn's server and turns off AI sorting across devices.

## Development

### Preview the desktop app

Use Node.js 22 and pnpm 10, as in [CI](.github/workflows/ci.yml).

```sh
git clone https://github.com/Vishalk1604/Cairn.git
cd Cairn
pnpm install
pnpm dev:desktop
```

Open [the browser preview](http://localhost:1420/?preview) to explore the signed-in screens with sample data. You can also preview [the pinned desktop widget](http://localhost:1420/?preview&desk) or try [local mode](http://localhost:1420/). These previews work without an invite or Google credentials.

### Build the native apps

**Windows** requires stable Rust with the MSVC toolchain and the Visual Studio C++ Build Tools.

```sh
pnpm --filter @cairn/desktop app          # Run the desktop app
pnpm --filter @cairn/desktop app:build    # Build the installer
```

**Android** requires the Android SDK, a JDK, `ANDROID_HOME`, `JAVA_HOME` and your Firebase project's `apps/mobile/google-services.json`. Expo generates the native Android project from [app.json](apps/mobile/app.json) and config plugins.

```sh
pnpm --filter @cairn/mobile prebuild      # Generate the native project
pnpm --filter @cairn/mobile android       # Build and install on a connected device
pnpm dev:mobile                          # Start the Expo dev server for later sessions
```

For Google sign-in, sync and push notifications, follow the [Cloudflare Worker and Firebase setup guide](apps/worker/README.md). See [Releasing Cairn](docs/release.md) for signing, automatic updates and GitHub Releases.

### Run checks

```sh
pnpm typecheck
pnpm test
pnpm test:rules    # Firestore emulator, requires Java
pnpm --filter @cairn/worker exec wrangler deploy --dry-run
```

Date tests run in `America/New_York` to cover daylight saving time transitions.

## Tech stack

Cairn is a TypeScript monorepo managed with pnpm workspaces and Turborepo. Both apps and the server use the same reminder engine. The optional AI sorter uses GPT-OSS 20B on NVIDIA with Nemotron 3.5 Lightning as a fallback.

| Source | What it does |
| --- | --- |
| [Android](apps/mobile) | React Native, Expo and the Android home-screen widget |
| [Windows](apps/desktop) | Tauri 2, Rust, React and Vite, including the tray icon and global shortcut |
| [Worker](apps/worker) | Cloudflare Workers and D1 for Google sign-in, scheduled inbox checks, AI sorting and push via Firebase Cloud Messaging |
| [Website](apps/site) | Static download site, privacy policy and terms on Firebase Hosting |
| [Core](packages/core) | Natural-language dates with `chrono-node`, recurrence with `rrule`, mail sorting and daily summaries |
| [Sync](packages/sync) | Firebase Auth, Firestore sync and clients for Google, NVIDIA and the Worker |
| [Auth](packages/auth) | OAuth redirects, PKCE and token helpers |
| [UI](packages/ui) | Shared inbox logic, actions and design tokens |

## Roadmap

The beta focuses on onboarding, accessibility and testing on Android and Windows. [Report a bug or suggest a feature](https://github.com/Vishalk1604/Cairn/issues).

## License

Cairn is open source under the [MIT License](LICENSE).
