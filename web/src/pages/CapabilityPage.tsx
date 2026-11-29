import { Button } from "@mantine/core";
import { useLayoutEffect, useRef } from "react";
import type { RuleRoute } from "../app/routes";
import { syncAppBar } from "../components/molecules/FlexiblePageHeader";
import {
  BasicArchive,
  LkmArchive,
} from "../components/organisms/ControlArchive";
import { RuleArchive } from "../components/organisms/RuleArchive";
import {
  RulesOverview,
  RulesOverviewLead,
  type WorkflowReport,
} from "../components/organisms/RulesOverview";
import type { RuleGroup } from "../features/config/ruleEdits";
import type { useRuleArchive } from "../features/config/useRuleArchive";
import type { Message, Translate } from "../i18n/messages";
import type { ArchiveBridge } from "../transport/archiveBridge";
import type { HostChannel } from "../transport/host";
import type { Status } from "../transport/mock";
import pageStyles from "./CapabilityPage.module.css";

const tabs: readonly [RuleRoute, Message][] = [
  ["/rules/overview", "overview"],
  ["/rules/basic", "controlBasic"],
  ["/rules/paths", "paths"],
  ["/rules/disguise", "disguise"],
  ["/rules/redirect", "redirect"],
  ["/rules/extensions", "extensions"],
];

const groups: Partial<Record<RuleRoute, RuleGroup[]>> = {
  "/rules/paths": ["paths"],
  "/rules/disguise": ["maps", "kstats"],
  "/rules/redirect": ["redirects"],
};

export function CapabilityPage({
  route,
  status,
  demo,
  workflow,
  report,
  setReport,
  stale,
  channel,
  archive,
  bridge,
  connected,
  refresh,
  refreshGeneration,
  t,
}: {
  route: RuleRoute;
  status: Status;
  demo: boolean;
  workflow: boolean;
  report?: WorkflowReport;
  setReport: (report: WorkflowReport) => void;
  stale: boolean;
  channel: HostChannel;
  archive: ReturnType<typeof useRuleArchive>;
  bridge?: ArchiveBridge;
  connected: boolean;
  refresh: () => void;
  refreshGeneration: number;
  t: Translate;
}) {
  const overview = route === "/rules/overview";
  const provider =
    !stale && status.kind === "active" ? status.provider : undefined;
  const chrome = useRef<HTMLDivElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const swipe = useRef<{ id: number; x: number; y: number } | undefined>(
    undefined,
  );
  useLayoutEffect(() => {
    const nav = navigation.current;
    const active = nav?.querySelector<HTMLElement>(`a[href="#${route}"]`);
    if (!nav || !active) return;
    const bounds = nav.getBoundingClientRect();
    const selected = active.getBoundingClientRect();
    if (selected.left < bounds.left)
      nav.scrollLeft += selected.left - bounds.left;
    else if (selected.right > bounds.right)
      nav.scrollLeft += selected.right - bounds.right;
  }, [route]);
  return (
    <div className={pageStyles.rulesPage} data-testid="rules-page">
      <div
        className={pageStyles.rulesChrome}
        ref={chrome}
        data-testid="rules-chrome"
      >
        <header className={pageStyles.rulesHeader} data-testid="rules-header">
          <div className={pageStyles.rulesToolbar} data-testid="rules-toolbar">
            <Button
              variant="subtle"
              className={pageStyles.refresh}
              onClick={() => {
                refresh();
                if (connected) void archive.refresh();
              }}
            >
              {t("rulesRefresh")}
            </Button>
          </div>
          <div className={pageStyles.title}>
            <h1>{t("susfsTitle")}</h1>
            {demo && <span>{t("demo")}</span>}
          </div>
        </header>
        <nav
          ref={navigation}
          className={pageStyles.subnav}
          aria-label={t("ruleNavigation")}
          data-testid="rules-tabs"
        >
          {tabs.map(([path, label]) => (
            <a
              key={path}
              href={`#${path}`}
              aria-current={route === path ? "page" : undefined}
            >
              {t(label)}
            </a>
          ))}
        </nav>
      </div>
      <div
        className={pageStyles.rulesContent}
        data-testid="rules-content"
        onTouchStart={(event) => {
          swipe.current = undefined;
          const touch = event.touches[0];
          if (
            event.touches.length !== 1 ||
            !touch ||
            !(event.target instanceof Element) ||
            !event.currentTarget.contains(event.target) ||
            event.target.closest(
              "input, textarea, select, [contenteditable]",
            ) ||
            touch.clientX < 24 ||
            touch.clientX > window.innerWidth - 24
          )
            return;
          swipe.current = {
            id: touch.identifier,
            x: touch.clientX,
            y: touch.clientY,
          };
        }}
        onTouchCancel={() => {
          swipe.current = undefined;
        }}
        onTouchEnd={(event) => {
          const start = swipe.current;
          swipe.current = undefined;
          if (!start || event.touches.length) return;
          const end = Array.from(event.changedTouches).find(
            (touch) => touch.identifier === start.id,
          );
          if (!end) return;
          const dx = end.clientX - start.x;
          if (
            Math.abs(dx) < 56 ||
            Math.abs(dx) < Math.abs(end.clientY - start.y) * 1.5
          )
            return;
          const index = tabs.findIndex(([path]) => path === route);
          const next = tabs[index + (dx < 0 ? 1 : -1)];
          if (next) window.location.hash = next[0];
        }}
        onScroll={(event) => {
          if (chrome.current)
            syncAppBar(chrome.current, event.currentTarget.scrollTop);
        }}
      >
        <div className={pageStyles.scrollBody}>
          {workflow && <p>{t("workflowNotice")}</p>}
          <RuleArchive
            key={route}
            mode={overview ? "overview" : "rules"}
            groups={groups[route] ?? []}
            state={archive}
            demo={demo}
            connected={connected}
            provider={provider}
            leading={
              overview && (
                <RulesOverviewLead
                  status={status}
                  stale={stale}
                  channel={channel}
                  t={t}
                />
              )
            }
            t={t}
          >
            {overview && (
              <RulesOverview
                status={status}
                demo={demo}
                workflow={workflow}
                report={report}
                setReport={setReport}
                stale={stale}
                channel={channel}
                archive={archive}
                bridge={bridge}
                refresh={refresh}
                refreshGeneration={refreshGeneration}
                t={t}
              />
            )}
            {route === "/rules/basic" && (
              <BasicArchive
                state={archive}
                workflow={workflow}
                provider={provider}
                appsSource={bridge?.apps}
                t={t}
              />
            )}
            {route === "/rules/extensions" && (
              <LkmArchive
                state={archive}
                capabilities={
                  !demo || workflow ? provider?.capabilities : undefined
                }
                t={t}
              />
            )}
          </RuleArchive>
        </div>
      </div>
    </div>
  );
}
