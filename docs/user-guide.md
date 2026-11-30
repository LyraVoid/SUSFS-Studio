# SUSFS Studio User Guide

Follow the [browser preview instructions](../README.md#browser-preview) to open SUSFS Studio. **Demo data** identifies simulated results. **Host diagnostics** identifies a session using a host bridge. Demo scenarios are available in the standalone browser preview.

## Read the diagnostic overview

1. Open **Home** to see the interface activation state, diagnostic summary, and device facts.
2. Select **Status** to see the implementation, kernel type, and capability information. The diagnostic details identify whether the page uses a standalone case source, an injected interface, or the fixed KernelSU command bridge. A host that is present but provides no compatible fixed diagnostic interface is reported separately from a device with no SUSFS provider.
3. Select **Refresh diagnostics** to repeat the current query. The previous result remains visible while the refresh is pending and is identified as such.

Open **Rules** for the complete SUSFS surface. Its six tabs are **Overview**, **Basic settings**, **Path hiding**, **File disguise**, **Redirect**, and **Extensions**. The global **Refresh** action rereads diagnostics and the private archive.

Swipe left or right across the Rules content to move to the next or previous category. Vertical scrolling, edge gestures, and controls inside dialogs are unaffected.

| Home state | Meaning |
| --- | --- |
| Active | The current diagnostic result reports a confirmed interface response. The SUSFS version is shown below the label. |
| Reading | A query is pending. The Reading demo scenario intentionally stays in this state. |
| Not detected | The diagnostic result reports no SUSFS interface. |
| Unknown protocol | The response protocol could not be confirmed. |
| Connection failed | The diagnostic result could not be read. |

If a detected host provides neither a dedicated diagnostic bridge nor a compatible command API, the status card explains that the host diagnostic interface is unavailable. The page does not substitute demo data in that case.

An active result displays a badge when the implementation is known. **Built-In** means the implementation is compiled into the kernel. **LKM** means it is provided as a loadable kernel module. **GKI** describes the kernel type and appears separately in diagnostic details.

Use **Settings → Demo scenario** to switch between simulated outcomes. The default is GKI-LKM with SUSFS 2.3. The built-in sample uses SUSFS 2.4. Rules shows capability labels derived from the selected sample. An unconfirmed capability is displayed separately from an unavailable capability.

**Full workflow (simulation)** adds a separate in-memory archive, fictional applications and boot slots, and simulated application reports. Review and save the sample draft before choosing an accepted, partial, rejected, unknown, or pending-reboot outcome. Each report records the archive revision and a case run instance. An unknown result blocks another attempt until Refresh rereads diagnostics and the archive. Simulated acceptance and simulated effect verification are separate actions. Reloading clears the case. It does not read from or write to the device and is not available in a host session.

The **Rules → Overview** control section shows the host channel, raw feature tokens returned by the provider, adapter confirmation, and protocol audit result separately from the provider version and implementation. Each capability row then states why an operation is or is not eligible. `Support not reported`, explicit lack of support, unknown protocol, unknown implementation, unconfirmed adapter, missing proc extension, stale evidence, and missing write authorization are different results. `Reported as unaudited` is an evidence warning, not an automatic rejection for a known Built-In or LKM implementation. A confirmed Provider may authorize writes and effect verification; a reported feature is still checked per item.

The capability list includes priority UID filtering, hide-mounts, logging, AVC spoofing, uname, cmdline, paths, Map, dynamic and static kstat, full clone, redirect, hidden modules, and mount prefixes. Static field names and redirect UID schemes are shown only when the provider reports them. Archive fields remain a separate editable set and are not device support evidence.

## Preview a configuration archive

1. Open **Rules → Overview → Offline preview**.
2. Select a UTF-8 JSON file up to 128 KiB. The top-level JSON value must be an object.
3. Review the source file, declared numeric schema, rule count, unknown-field warning, original JSON text, and structural validation result.
4. Compare the selection with the archive already saved on the device. Optionally select a second archive for a separate comparison. The dialog lists added, removed, and changed JSON Pointer paths. Arrays are compared by position and numeric formatting differences count as changes. Both original texts remain unchanged.

Previewing validates file size, encoding, JSON syntax, [Studio schema 1 or 2](archive-format.md), duplicate keys, path boundaries, redirect constraints, and exact static kstat strings. It does not apply rules or prove device compatibility. Unknown fields and exact numeric tokens remain in the original text.

If the system picker returns a file the WebView cannot read, Studio reports a file-read failure rather than invalid JSON. Try copying the file to local Downloads and selecting it again. Studio does not send an unreadable selection to the host or fall back to privileged file access. An error here is not evidence that the file contains invalid JSON. On the tested Android 17 PKX110 host, Android DocumentsUI returned a local Schema 2 file successfully without `NotReadableError`; other OEM pickers remain separate evidence.

In archive preview, **Preview upgrade to Schema 2** prepares a candidate from a compatible saved version-1 archive. Review the difference before confirming the save. **SUSFS configuration exchange** converts supported configurations independently of the current provider. Review the original, mapped archive, and device diff before confirming an import. Configuration export refuses values that cannot be represented in the exchange format.

## Save and export a device archive

Open **Rules → Path hiding**, **File disguise**, or **Redirect** to edit the saved archive without selecting a file. File disguise separates Map and kstat rules. Select a path to view or edit it, or use the add action. **Update draft** and **Remove rule** affect only the session draft. **Cancel** closes the form without applying its changes; return to **Overview** to review, discard, or save the draft. The draft follows you between rule and extension tabs but is not kept across a WebUI reload. Redirect choices describe archive values; the provider's reported UID schemes appear separately.

**Rules → Basic settings** edits the Schema 2 tri-state settings and manual uname and command-line values. A reset records its intent in the draft; saving it does not apply it. The uname and cmdline editors include a **Boot slot source** tab backed by bounded active-runtime facts: current slot, uname release and version, cmdline, and bootconfig, each with its source and confidence. Selecting a source fills only the draft. Studio reads inactive A/B `boot`, `init_boot`, and `vendor_boot` images without writing them; image-derived values are labelled `boot-image`, while empty or invalid images are shown as unavailable rather than synthesized. Priority UID distinguishes an empty managed list from an unmanaged value. Its protected-app picker keeps package names and UIDs from Studio's trusted query, adds optional host labels and icons, supports app-name or package search, preserves archived apps that are currently missing, and records selection only in the draft. The picker requires a provider that reports the Priority UID feature. **Rules → Extensions** qualifies module names and mount prefixes separately by their writable proc controls. **Rules → Overview** holds the automatic-apply preference and the provider-qualified operation plan. Saving, plan application, syscall acceptance, effect verification, recovery, and restart remain separate.

Paths, Map, and Redirect also support batch entry. Enter one absolute path per line, or one `source -> destination` pair per line for redirects. A rejected line, duplicate, or archive limit rejects the whole batch without changing the draft. Choose the looping flag or UID scheme once for the batch where applicable. kstat entries are edited individually.

With a compatible file stream, select **Review and confirm save** and check the differences against the displayed revision. A successful readback and receipt verification shows **Saved, not applied**. If the device archive changed, refresh to review the draft against the newer revision. Studio only replays edits that do not conflict; if an affected entry changed, inspect both JSON texts before discarding or recreating the draft. The rule lists can be viewed without the file stream, but edits and device saves remain disabled. A standalone browser has no device rule archive.

When the host provides both the fixed command bridge and a verified version-1 file stream, **Save to device** is enabled.

1. Select and validate an archive.
2. Review the source, schema, differences from the current device archive, warnings, and expected effect.
3. Select **Review and confirm save**. The confirmation step repeats the source, schema, difference, and side-effect summary.
4. Select **Confirm save**. The result shows the new SHA-256 revision and byte count. The archive is stored only in `/data/adb/susfs-studio/`; it does not apply SUSFS rules or change device runtime state.

The selected file name is never sent to a shell. Native creates the staging file and returns a one-time token-bound path. An invalid, oversized, duplicate-key, or structurally invalid archive is refused.

If another writer changed the device archive after review, the save reports a revision conflict and keeps the browser draft. If the process times out or reports that the result is unknown, refresh the device archive before another attempt. Do not retry directly. A missing receipt after a readable archive is reported separately.

**Export from device** rereads the saved archive and downloads its original JSON text, including unknown fields and exact number tokens. To restore, choose **Restore**, select an automatic device backup or choose a previously exported JSON file, review the difference, and confirm separately. A current archive must exist. Studio preserves it in a private backup before replacing it. The automatic list contains backups from previous saves and restores; invalid backups cannot be selected. Older device tools may not support the list, but still allow restoration from an exported file. The restored revision is the digest of the selected bytes and can match an older revision. Restore changes Studio's private archive, not kernel runtime state.

## Apply, verify, and recover Provider state

After a save creates a valid operation plan, **Rules → Overview** shows the candidate revision and each item's intent, stage, eligibility, reason, recovery method, operation status, and effect status. The apply action is available only when the plan is `ready`, no draft is open, and the saved revision still matches the plan.

1. Select **Apply to device** and review the warning that each write is journaled before execution.
2. Confirm the plan explicitly. Accepted items become **applied**; the archive receipt is not reused as an operation receipt.
3. Select **Verify independent effects**. This runs category-specific probes in the required process or kernel context. An accepted item with no observed effect remains visibly unverified.
4. Use **Reload operation log** after a timeout or UI uncertainty.
5. If the plan is `unknown`, `applying`, or `recovery_required`, use **Read and recover unknown state**. Studio re-reads identity, boot, archive, journal, and effect evidence. It does not replay the write.
6. If the plan is `partial` or `failed`, **Retry known failures** becomes available after confirmation. Accepted items are skipped.

Dynamic kstat requested from an already mounted session is marked **pending reboot**. On the tested LKM, a manually spoofed command line appears in `/proc/bootconfig`; the empty reset is rejected online and also waits for reboot. A late session never invents a missing pre-mount snapshot.

Existing full-clone rules do not need to be recreated after updating Studio. With automatic application enabled, reboot to run both mount phases. The built-in ABI includes link count and size in the initial field mask; it rereads size when retargeting after mount. LKM full clone uses its dedicated writable proc control.

The checked GKI-LKM 2.3.0 combination supports regular and looping paths, Map, normal/full-clone/static kstat, redirect, hide-mount/logging/AVC tri-state settings, uname, cmdline/bootconfig, hidden LKM modules, and mount prefixes. That version does not report Priority UID; compatible providers that report it can plan and apply it.

The checked Built-In GKI 2.4.0 runtime supports regular and looping paths, Map, static kstat add/update, redirect schemes 0–2, hide-mount/logging/AVC tri-state settings, Priority UID empty/selected filters, uname, and cmdline/bootconfig. Built-In removals and an empty cmdline reset wait for reboot because no online reset/delete ABI was audited. Map and enabled AVC effect probes have narrower device evidence than the other rules. LKM hidden modules and mount prefixes remain unavailable for Built-In; redirect schemes other than those reported by the Provider are blocked. Unlisted known Built-In or LKM versions, including Built-In 2.3 and LKM 2.4, are not rejected solely because a matching device test is absent: they use the same reported feature, implementation, proc-extension, stage, and effect gates, while remaining visibly unaudited. Unknown implementation identity, incompatible protocol, missing features, missing proc extensions, and unreported schemes still block the affected item. See [rule operation boundary](rule-operation-boundary.md) for the exact matrix.

When **Automatic application** is enabled, Studio's own boot scripts run the pre-mount, late-pre-mount, post-mount, and late-load phases. If the archive disables automatic work, Studio exits before applying a provider. Studio first checks the live Provider and never loads a KO over an active Built-In or LKM result. A known-KO fallback is opt-in through the module's `load-lkm` marker. This path does not call the host manager's or FinaSU's task and does not require a host interface for `ksud susfs`.

In standalone browser mode, preview works locally. Device save and export require a host. If a host has command execution but no verified file stream, save remains disabled with the reason shown in Rules → Overview.

## Change appearance

In **Settings → Material 3 colors**, choose **Follow system**, **Dark**, or **Light**. Follow system uses the system color-scheme preference exposed to the WebView and is the default. Also choose one of seven seed colors, the 2021 or 2025 color specification, one of nine palette styles, and standard, medium, or high contrast. Scroll the seed color row horizontally if needed. A seed sets the starting color; the palette style determines how Material derives the rest. Changes take effect immediately across Home, Rules, Settings, and dialogs. The specification row shows the year in use without changing the saved preference. **Restore default colors** resets the appearance to Follow system and the color profile to Slate, 2025 Tonal Spot, and standard contrast. The WebUI does not read wallpaper or manager-specific theme settings.

Use **Settings → Language** to choose English or Simplified Chinese. Color and language preferences are stored locally in the browser, not in device archives. The demo scenario does not persist across page reloads.

Settings ends with a developer card for the LyraVoid Team and Matsuzaka Yuki. The avatar is loaded directly from the fixed QQ image endpoint and is replaced by local initials when loading fails.
