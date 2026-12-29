import React from "react";
import css from "./styles.css";
import { createJob, deleteWorkspace, getJob, getState, registerGroup } from "./api.js";
import { BranchCombobox } from "./BranchCombobox.jsx";
import { WorkspaceChangesDialog } from "./WorkspaceChangesDialog.jsx";
import {
  candidateBranches,
  commonBranches,
  defaultBranchName,
  previewBranch,
  previewHasError,
  resolveSourceLabel,
  validateName,
} from "./logic.js";

const NAME_ISSUE_KEYS = {
  empty: "nameEmpty",
  tooLong: "nameTooLong",
  dash: "nameDash",
  characters: "nameCharacters",
  edges: "nameEdges",
};

const PHASE_KEYS = {
  check: "phaseCheck",
  create: "phaseCreate",
  workspace: "phaseWorkspace",
};

const JOB_STORAGE_KEY = "dsh-pw-workspace:active-job";
const ROOT_STORAGE_KEY = "dsh-pw-workspace:root";

/** The job id survives a panel unmount or a page refresh in the same browser. */
function readSavedJobId() {
  try {
    return window.localStorage.getItem(JOB_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveJobId(id) {
  try {
    if (id === null || id === undefined || id === "") window.localStorage.removeItem(JOB_STORAGE_KEY);
    else window.localStorage.setItem(JOB_STORAGE_KEY, String(id));
  } catch {
    // Storage can be unavailable (private mode / quota); the live page still works.
  }
}

/** The chosen multi-repo root is a browser preference of this DSH client. */
function readSavedRoot() {
  try {
    return window.localStorage.getItem(ROOT_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function saveRoot(root) {
  try {
    if (root === "") window.localStorage.removeItem(ROOT_STORAGE_KEY);
    else window.localStorage.setItem(ROOT_STORAGE_KEY, root);
  } catch {
    // Storage can be unavailable; the chosen root still lives in page state.
  }
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function joinDisplayPath(base, name) {
  const separator = base.includes("\\") ? "\\" : "/";
  return `${base.replace(/[\\/]+$/, "")}${separator}${name}`;
}

function Segmented({ label, value, options, onChange, disabled }) {
  return (
    <div className="dspw-segmented-field">
      <span className="dspw-label">{label}</span>
      <div className="dspw-segmented" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className="dspw-seg"
            aria-pressed={value === option.value}
            disabled={disabled === true}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * The pw workspaces main panel.
 * @param props.ctx - the DSH client plugin context.
 * @param props.t - the locale-bound translate function for this plugin.
 */
export function PwWorkspacesPage({ ctx, t, initialData = null }) {
  const [root, setRoot] = React.useState(() => initialData?.root ?? readSavedRoot());
  const [data, setData] = React.useState(initialData);
  const [loading, setLoading] = React.useState(initialData === null);
  const [loadError, setLoadError] = React.useState(null);
  const [refreshing, setRefreshing] = React.useState(false);
  const [pickingRoot, setPickingRoot] = React.useState(false);

  const [name, setName] = React.useState("");
  const [selected, setSelected] = React.useState([]);
  const [branchMode, setBranchMode] = React.useState("unified");
  const [unifiedBranch, setUnifiedBranch] = React.useState("");
  const [perRepoBranch, setPerRepoBranch] = React.useState({});
  const [sourceMode, setSourceMode] = React.useState("perRepo");
  const [unifiedSource, setUnifiedSource] = React.useState("");
  const [perRepoSource, setPerRepoSource] = React.useState({});
  const [search, setSearch] = React.useState("");

  const [job, setJob] = React.useState(null);
  const [pollError, setPollError] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [submitError, setSubmitError] = React.useState(null);
  const [notice, setNotice] = React.useState(null);
  const [actionError, setActionError] = React.useState(null);
  const [pendingAction, setPendingAction] = React.useState("");
  const [deleteDialog, setDeleteDialog] = React.useState(null);
  const [changesGroup, setChangesGroup] = React.useState(null);

  const noticeRef = React.useRef(null);
  const deleteCancelRef = React.useRef(null);
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const reloadSeq = React.useRef(0);
  const reload = React.useCallback(async () => {
    if (root === "") return null;
    const seq = ++reloadSeq.current;
    try {
      const snapshot = await getState(root);
      if (seq === reloadSeq.current) {
        setData(snapshot);
        setLoadError(null);
        if (snapshot.activeJob) {
          saveJobId(snapshot.activeJob.id);
          setJob(snapshot.activeJob);
        }
      }
      return snapshot;
    } catch (error) {
      // A slow failure from an older refresh must not overwrite a newer success.
      if (seq === reloadSeq.current) throw error;
      return null;
    }
  }, [root]);

  React.useEffect(() => {
    let alive = true;
    if (root === "") {
      setLoading(false);
      return () => {
        alive = false;
      };
    }
    setLoading(true);
    setData(null);
    setLoadError(null);
    reload()
      .catch((error) => {
        if (alive) setLoadError(errorMessage(error));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reload, root]);

  const handleRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      await reload();
    } catch (error) {
      setLoadError(errorMessage(error));
    } finally {
      setRefreshing(false);
    }
  }, [reload]);

  async function handlePickRoot() {
    if (pickingRoot) return;
    setActionError(null);
    setPickingRoot(true);
    try {
      const picked = await ctx.uiWorkspace.pickDirectory();
      if (picked === null || picked === undefined || picked === "") return;
      const nextRoot = String(picked);
      if (nextRoot === root) return;
      saveRoot(nextRoot);
      saveJobId(null);
      setPollError(null);
      setJob(null);
      setSelected([]);
      setPerRepoBranch({});
      setPerRepoSource({});
      setSearch("");
      setNotice(null);
      setSubmitError(null);
      setRoot(nextRoot);
    } catch (error) {
      setActionError(t("actionFailed", { message: errorMessage(error) }));
    } finally {
      setPickingRoot(false);
    }
  }

  const finishJob = React.useCallback(
    async (next) => {
      const result = next.result;
      saveJobId(null);
      setPollError(null);
      setJob(null);
      setSubmitError(null);
      setNotice({
        kind: "created",
        name: result?.name ?? "",
        path: result?.path ?? "",
        workspaceId: result?.workspace?.workspaceId ?? null,
      });
      setName("");
      setSelected([]);
      setUnifiedBranch("");
      setPerRepoBranch({});
      setUnifiedSource("");
      setPerRepoSource({});
      setBranchMode("unified");
      setSourceMode("perRepo");
      setSearch("");
      try {
        await reload();
      } catch (error) {
        setLoadError(errorMessage(error));
      }
    },
    [reload],
  );

  React.useEffect(() => {
    if (job === null || job.state !== "running") return undefined;
    const jobId = job.id;
    let alive = true;
    const timer = window.setTimeout(async () => {
      try {
        const next = await getJob(jobId);
        if (!alive) return;
        setPollError(null);
        if (next.state === "done") {
          await finishJob(next);
        } else if (next.state === "error") {
          setJob(next);
          try {
            await reload();
          } catch {
            // The error panel already carries the actionable message.
          }
        } else {
          setJob(next);
        }
      } catch (error) {
        if (!alive) return;
        if (error?.status === 404) {
          saveJobId(null);
          setJob(null);
          setPollError(null);
          setSubmitError(t("jobLost"));
          try {
            await reload();
          } catch {
            // The job-lost message is enough of an explanation for now.
          }
          return;
        }
        // A transport error is not a server-side task failure: the pw job may
        // still be running. Keep the job and retry; a fresh job object makes
        // this effect schedule its next poll again.
        setPollError(t("pollRetry", { message: errorMessage(error) }));
        setJob((previous) => (previous !== null && previous.id === jobId ? { ...previous } : previous));
      }
    }, 500);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [job, reload, finishJob, t]);

  // A refresh or navigating away from the panel used to lose the running job.
  // Resume from the id saved before the POST and let the polling effect take over.
  React.useEffect(() => {
    const saved = readSavedJobId();
    if (saved === null || saved === "") return undefined;
    let alive = true;
    (async () => {
      try {
        const next = await getJob(saved);
        if (!alive) return;
        if (next.state === "done") {
          await finishJob(next);
        } else {
          setJob(next);
          if (next.state === "error") {
            try {
              await reload();
            } catch (error) {
              setLoadError(errorMessage(error));
            }
          }
        }
      } catch (error) {
        if (!alive) return;
        if (error?.status === 404) {
          saveJobId(null);
          setSubmitError(t("jobLost"));
          // The initial page reload is already fetching the current state.
          // Starting another reload here could supersede it and, if that
          // second request fails, leave the page with neither data nor error.
        } else {
          setPollError(t("pollRetry", { message: errorMessage(error) }));
          setJob({ id: saved, state: "running", phase: "check", logs: "", error: null, result: null, plan: {} });
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [finishJob, reload, t]);

  React.useEffect(() => {
    if (notice === null) return;
    const node = noticeRef.current;
    if (node !== null && typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [notice]);

  const deleteDialogOpen = deleteDialog !== null;
  React.useEffect(() => {
    if (!deleteDialogOpen) return undefined;
    const previous = document.activeElement;
    deleteCancelRef.current?.focus();
    function handleDeleteDialogKeyDown(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setDeleteDialog((current) => (current === null || current.pending ? current : null));
    }
    document.addEventListener("keydown", handleDeleteDialogKeyDown);
    return () => {
      document.removeEventListener("keydown", handleDeleteDialogKeyDown);
      if (previous && typeof previous.focus === "function" && previous.isConnected) previous.focus();
    };
  }, [deleteDialogOpen]);

  const repos = data?.repos ?? [];
  const selectedRepos = repos.filter((repo) => selected.includes(repo.name));
  const trimmedName = name.trim();
  const nameIssue = validateName(name);
  const templateBranch = data === null ? "" : defaultBranchName(data.config, trimmedName);
  const effectiveUnifiedBranch = unifiedBranch.trim() || templateBranch;
  const baseSourceFallback = data?.config?.baseBranch ?? "";
  const effectiveUnifiedSource = (unifiedSource.trim() || baseSourceFallback).trim();
  const unifiedBranchOptions = [
    ...new Set(selectedRepos.flatMap((repo) => candidateBranches(repo))),
  ].sort((left, right) => left.localeCompare(right));
  const unifiedSourceOptions = commonBranches(selectedRepos);

  const branchFor = (repo) =>
    branchMode === "unified" ? effectiveUnifiedBranch : (perRepoBranch[repo.name] ?? "").trim();
  const sourceFor = (repo) => {
    if (sourceMode === "unified") return effectiveUnifiedSource;
    const value = perRepoSource[repo.name] ?? repo.defaultBase ?? "";
    return value.trim() || String(repo.defaultBase ?? "").trim();
  };

  const previews = selectedRepos.map((repo) => {
    const branch = branchFor(repo);
    const source = sourceFor(repo);
    return { repo, branch, source, preview: previewBranch(repo, branch, source) };
  });
  const previewErrors = previews.filter((item) => previewHasError(item.preview));
  const newCount = previews.filter((item) => item.preview.kind === "new").length;
  const checkoutCount = previews.filter(
    (item) => item.preview.kind === "checkout" || item.preview.kind === "checkoutRemote",
  ).length;

  const query = search.trim().toLowerCase();
  const visibleRepos =
    query === ""
      ? repos
      : repos.filter(
          (repo) =>
            repo.name.toLowerCase().includes(query) ||
            String(repo.currentBranch ?? "").toLowerCase().includes(query),
        );

  const jobRunning = job !== null && job.state === "running";
  const canCreate =
    data !== null &&
    data.pwReady !== false &&
    trimmedName !== "" &&
    nameIssue === null &&
    selectedRepos.length > 0 &&
    previewErrors.length === 0;
  const submitDisabled = busy || jobRunning || !canCreate;
  const nameIssueText = trimmedName === "" || nameIssue === null ? "" : t(NAME_ISSUE_KEYS[nameIssue]);

  let submitHint = t("createHint");
  if (trimmedName === "") submitHint = t("fillName");
  else if (nameIssue !== null) submitHint = t(NAME_ISSUE_KEYS[nameIssue]);
  else if (selectedRepos.length === 0) submitHint = t("selectAtLeastOne");
  else if (previewErrors.length > 0) submitHint = t("fixPreview");

  function selectRepo(repo, checked) {
    setSelected((previous) =>
      checked
        ? previous.includes(repo.name)
          ? previous
          : [...previous, repo.name]
        : previous.filter((value) => value !== repo.name),
    );
    if (checked && branchMode === "perRepo" && (perRepoBranch[repo.name] ?? "").trim() === "") {
      setPerRepoBranch((previous) => ({ ...previous, [repo.name]: effectiveUnifiedBranch }));
    }
  }

  function selectVisible() {
    const names = visibleRepos.map((repo) => repo.name);
    setSelected((previous) => [...new Set([...previous, ...names])]);
    if (branchMode === "perRepo") {
      setPerRepoBranch((previous) => {
        const next = { ...previous };
        for (const repo of visibleRepos) {
          if ((next[repo.name] ?? "").trim() === "") next[repo.name] = effectiveUnifiedBranch;
        }
        return next;
      });
    }
  }

  function clearSelection() {
    setSelected([]);
  }

  function changeBranchMode(nextMode) {
    if (nextMode === branchMode) return;
    if (nextMode === "perRepo") {
      setPerRepoBranch((previous) => {
        const next = { ...previous };
        // Switching modes always carries the value the user was just looking
        // at into the other mode instead of silently reusing an older hidden value.
        for (const repo of selectedRepos) next[repo.name] = effectiveUnifiedBranch;
        return next;
      });
    } else {
      const candidate = selectedRepos
        .map((repo) => (perRepoBranch[repo.name] ?? "").trim())
        .find((value) => value !== "");
      if (candidate !== undefined) setUnifiedBranch(candidate);
    }
    setBranchMode(nextMode);
  }

  function changeSourceMode(nextMode) {
    if (nextMode === sourceMode) return;
    if (nextMode === "unified") {
      const first = selectedRepos[0];
      if (first !== undefined) {
        setUnifiedSource(
          (perRepoSource[first.name] ?? "").trim() || first.defaultBase || baseSourceFallback,
        );
      }
    } else {
      setPerRepoSource((previous) => {
        const next = { ...previous };
        for (const repo of selectedRepos) next[repo.name] = effectiveUnifiedSource;
        return next;
      });
    }
    setSourceMode(nextMode);
  }

  async function handleCreate() {
    if (busy || jobRunning) return;
    setSubmitError(null);
    setActionError(null);
    setNotice(null);
    const branchByRepo = {};
    const baseByRepo = {};
    for (const repo of selectedRepos) {
      branchByRepo[repo.name] = branchFor(repo).trim();
      const source = sourceFor(repo).trim();
      if (source !== "") baseByRepo[repo.name] = source;
    }
    saveJobId(null);
    setPollError(null);
    setBusy(true);
    try {
      const created = await createJob(root, {
        name: trimmedName,
        repos: selectedRepos.map((repo) => repo.name),
        branchByRepo,
        baseByRepo,
      });
      saveJobId(created.id);
      setJob(created);
    } catch (error) {
      setSubmitError(errorMessage(error));
      try {
        // The POST response may have been lost after the Host already started a job.
        await reload();
      } catch {
        // The submit error is already shown.
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleOpen(workspaceId) {
    setActionError(null);
    try {
      await ctx.uiWorkspace.openWorkspace(workspaceId);
    } catch (error) {
      setActionError(t("actionFailed", { message: errorMessage(error) }));
    }
  }

  async function handleRegister(groupName, groupPath) {
    if (pendingAction !== "") return;
    setPendingAction(`register:${groupName}`);
    setActionError(null);
    try {
      const result = await registerGroup(root, groupName);
      setNotice({
        kind: "registered",
        name: groupName,
        path: groupPath ?? "",
        workspaceId: result?.workspace?.workspaceId ?? null,
      });
      await reload();
    } catch (error) {
      setActionError(t("actionFailed", { message: errorMessage(error) }));
    } finally {
      setPendingAction("");
    }
  }

  function openGroupDelete(group) {
    if (pendingAction !== "" || busy || jobRunning) return;
    setActionError(null);
    setDeleteDialog({
      groupName: group.name,
      workspaceId: group.workspace?.workspaceId ?? null,
      title: group.workspace?.title ?? group.name,
      path: group.path,
      force: false,
      pending: false,
      error: null,
    });
  }

  function openWorkspaceDelete(workspace) {
    if (pendingAction !== "" || busy || jobRunning) return;
    const group = data.groups.find((item) => item.workspace?.workspaceId === workspace.workspaceId) ?? null;
    setActionError(null);
    setDeleteDialog({
      groupName: group?.name ?? null,
      workspaceId: workspace.workspaceId,
      title: workspace.title,
      path: workspace.path,
      force: false,
      pending: false,
      error: null,
    });
  }

  function closeDeleteDialog() {
    setDeleteDialog((current) => (current === null || current.pending ? current : null));
  }

  async function handleConfirmDelete() {
    if (deleteDialog === null || deleteDialog.pending || pendingAction !== "") return;
    const target = deleteDialog;
    setPendingAction("delete");
    setDeleteDialog({ ...target, pending: true, error: null });
    setActionError(null);
    try {
      const result = await deleteWorkspace(root, {
        ...(target.groupName !== null ? { name: target.groupName } : {}),
        ...(target.workspaceId !== null ? { workspaceId: target.workspaceId } : {}),
        force: target.force,
      });
      setDeleteDialog(null);
      setNotice({
        kind: "deleted",
        name: result?.name ?? target.title,
        path: result?.path ?? target.path,
        workspaceId: null,
        removedWorktrees: result?.removedWorktrees === true,
        warning: typeof result?.warning === "string" ? result.warning : null,
      });
      try {
        await reload();
      } catch (error) {
        setLoadError(errorMessage(error));
      }
    } catch (error) {
      setDeleteDialog((current) =>
        current === null ? null : { ...current, pending: false, error: errorMessage(error) },
      );
      try {
        await reload();
      } catch {
        // The dialog keeps the actionable deletion error.
      }
    } finally {
      setPendingAction("");
    }
  }

  function previewMessage(item) {
    const { preview } = item;
    switch (preview.kind) {
      case "new":
        return t("planNew", {
          branch: preview.branch,
          base: resolveSourceLabel(item.repo, item.source) ?? preview.base,
        });
      case "checkout":
        return t("planCheckout", { branch: preview.branch });
      case "checkoutRemote":
        return t("planCheckoutRemote", { branch: preview.branch });
      case "occupied":
        return t("planOccupied", { branch: preview.branch, path: preview.path });
      case "invalidBranch":
        return t("planInvalidBranch", { branch: preview.branch });
      case "missingBase":
        return t("planMissingBase", { base: preview.base });
      default:
        return t("planMissingBranch");
    }
  }

  let deleteDialogDesc = "";
  if (deleteDialog !== null) {
    if (deleteDialog.groupName !== null) {
      deleteDialogDesc =
        deleteDialog.workspaceId !== null
          ? t("deletePwDesc", { name: deleteDialog.title })
          : t("deletePwUnregisteredDesc", { name: deleteDialog.title });
    } else {
      deleteDialogDesc = t("deleteRegistrationDesc", { name: deleteDialog.title });
    }
  }

  if (root !== "" && data === null && loadError === null) {
    return (
      <div className="dspw-root">
        <style data-dsh-pw-workspace>{css}</style>
        <div className="dspw-center">{t("loading")}</div>
      </div>
    );
  }

  return (
    <div className="dspw-root">
      <style data-dsh-pw-workspace>{css}</style>
      <div className="dspw-shell">
        <header className="dspw-top">
          <div className="dspw-top-copy">
            <h1 className="dspw-title">{t("title")}</h1>
            <p className="dspw-subtitle">{t("subtitle")}</p>
          </div>
          <div className="dspw-top-actions">
            <button
              type="button"
              className="dspw-btn"
              onClick={() => void handleRefresh()}
              disabled={root === "" || refreshing || loading}
            >
              {refreshing ? t("refreshing") : t("refresh")}
            </button>
            <button type="button" className="dspw-btn" onClick={() => ctx.layout.selectPanel(null)}>
              {t("back")}
            </button>
          </div>
        </header>

        <div className="dspw-rootbar">
          <span className="dspw-label">{t("rootLabel")}</span>
          <span className="dspw-mono dspw-rootbar-path">{root === "" ? t("rootNotChosen") : root}</span>
          <span className="dspw-spacer" />
          <button
            type="button"
            className="dspw-btn"
            onClick={() => void handlePickRoot()}
            disabled={pickingRoot || jobRunning || busy}
          >
            {pickingRoot ? t("pickingRoot") : root === "" ? t("chooseRoot") : t("changeRoot")}
          </button>
        </div>

        {loadError !== null ? (
          <div className="dspw-alert" data-tone="error" role="alert">
            <span className="dspw-alert-text">{t("loadFailed", { message: loadError })}</span>
            <button type="button" className="dspw-btn" onClick={() => void handleRefresh()} disabled={refreshing}>
              {t("retry")}
            </button>
          </div>
        ) : null}

        {root === "" ? (
          <section className="dspw-card" aria-labelledby={`dspw-rootpick-title-${uid}`}>
            <header className="dspw-card-head">
              <h2 id={`dspw-rootpick-title-${uid}`} className="dspw-card-title">
                {t("selectRootTitle")}
              </h2>
            </header>
            <div className="dspw-card-body">
              <p className="dspw-hint">{t("selectRootDescription")}</p>
              <div>
                <button
                  type="button"
                  className="dspw-btn dspw-btn-primary"
                  onClick={() => void handlePickRoot()}
                  disabled={pickingRoot}
                >
                  {pickingRoot ? t("pickingRoot") : t("chooseRoot")}
                </button>
              </div>
            </div>
          </section>
        ) : null}

        {data !== null ? (
          <>
            {data.pwReady === false ? (
              <div className="dspw-alert" data-tone="error" role="alert">
                {t("pwMissing", { path: data.pwScript })}
              </div>
            ) : null}

            {notice !== null ? (
              <div className="dspw-notice" role="status" ref={noticeRef}>
                <div className="dspw-notice-copy">
                  <p className="dspw-notice-title">
                    {notice.kind === "created"
                      ? t("successCreated", { name: notice.name })
                      : notice.kind === "registered"
                        ? t("registeredNotice", { name: notice.name })
                        : notice.removedWorktrees === true
                          ? t("deletedPwNotice", { name: notice.name })
                          : t("deletedWorkspaceNotice", { name: notice.name })}
                  </p>
                  {notice.path !== "" ? (
                    <p className="dspw-notice-path dspw-mono">{t("successPath", { path: notice.path })}</p>
                  ) : null}
                  {notice.warning ? (
                    <p className="dspw-notice-path dspw-warn-hint">{notice.warning}</p>
                  ) : null}
                </div>
                {notice.workspaceId !== null ? (
                  <button
                    type="button"
                    className="dspw-btn dspw-btn-primary"
                    onClick={() => void handleOpen(notice.workspaceId)}
                  >
                    {t("openWorkspace")}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="dspw-iconbtn"
                  aria-label={t("close")}
                  onClick={() => setNotice(null)}
                >
                  ×
                </button>
              </div>
            ) : null}

            <div className="dspw-grid">
              <section className="dspw-card" aria-labelledby={`dspw-form-title-${uid}`}>
                <header className="dspw-card-head">
                  <h2 id={`dspw-form-title-${uid}`} className="dspw-card-title">
                    {t("formTitle")}
                  </h2>
                </header>
                <div className="dspw-card-body">
                  <fieldset className="dspw-fieldset" disabled={jobRunning || busy}>
                  <div className="dspw-field">
                    <label className="dspw-label" htmlFor={`dspw-name-${uid}`}>
                      {t("nameLabel")}
                    </label>
                    <input
                      id={`dspw-name-${uid}`}
                      className="dspw-input dspw-input-wide"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder={t("namePlaceholder")}
                      autoComplete="off"
                      spellCheck={false}
                      aria-invalid={nameIssueText !== ""}
                    />
                    {nameIssueText !== "" ? (
                      <p className="dspw-field-error" role="alert">
                        {nameIssueText}
                      </p>
                    ) : null}
                    <p className="dspw-pathhint">
                      {trimmedName !== ""
                        ? t("pathPreview", { path: joinDisplayPath(data.worktreeBase, trimmedName) })
                        : t("pathPreviewIdle")}
                    </p>
                  </div>

                  <div className="dspw-section">
                    <div className="dspw-section-head">
                      <h3 className="dspw-section-title">{t("repoSection")}</h3>
                      <span className="dspw-count">{t("repoSelected", { n: selectedRepos.length })}</span>
                      <span className="dspw-spacer" />
                      <button
                        type="button"
                        className="dspw-btn dspw-btn-quiet"
                        onClick={selectVisible}
                        disabled={visibleRepos.length === 0}
                      >
                        {t("selectVisible")}
                      </button>
                      <button
                        type="button"
                        className="dspw-btn dspw-btn-quiet"
                        onClick={clearSelection}
                        disabled={selected.length === 0}
                      >
                        {t("clearSelection")}
                      </button>
                    </div>
                    <input
                      className="dspw-input dspw-search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder={t("searchRepos")}
                      aria-label={t("searchRepos")}
                      spellCheck={false}
                    />
                    <div className="dspw-repo-grid" role="group" aria-label={t("repoSection")}>
                      {visibleRepos.length === 0 ? (
                        <p className="dspw-empty dspw-empty-full">
                          {repos.length === 0 ? t("repoNone") : t("repoNoneFound")}
                        </p>
                      ) : (
                        visibleRepos.map((repo) => (
                          <label
                            key={repo.name}
                            className="dspw-repo"
                            data-checked={selected.includes(repo.name) ? "true" : "false"}
                          >
                            <input
                              type="checkbox"
                              className="dspw-check"
                              checked={selected.includes(repo.name)}
                              onChange={(event) => selectRepo(repo, event.target.checked)}
                            />
                            <span className="dspw-repo-main">
                              <span className="dspw-repo-name dspw-mono">{repo.name}</span>
                              <span className="dspw-repo-meta">
                                {repo.error !== undefined ? (
                                  <span className="dspw-field-error">
                                    {t("repoError", { message: repo.error })}
                                  </span>
                                ) : (
                                  <>
                                    <span className="dspw-mono">
                                      {repo.currentBranch ??
                                        (repo.detached ? t("repoDetached") : "—")}
                                    </span>
                                    {repo.dirty ? (
                                      <span className="dspw-tag" data-tone="warn">
                                        {t("repoDirty")}
                                      </span>
                                    ) : null}
                                  </>
                                )}
                              </span>
                            </span>
                          </label>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="dspw-section">
                    <h3 className="dspw-section-title">{t("branchSection")}</h3>
                    <div className="dspw-mode-row">
                      <Segmented
                        label={t("branchModeLabel")}
                        value={branchMode}
                        onChange={changeBranchMode}
                        options={[
                          { value: "unified", label: t("branchUnified") },
                          { value: "perRepo", label: t("branchPerRepo") },
                        ]}
                      />
                      <Segmented
                        label={t("sourceModeLabel")}
                        value={sourceMode}
                        onChange={changeSourceMode}
                        options={[
                          { value: "unified", label: t("sourceUnified") },
                          { value: "perRepo", label: t("sourcePerRepo") },
                        ]}
                      />
                    </div>

                    {branchMode === "unified" ? (
                      <div className="dspw-field">
                        <label className="dspw-label" htmlFor={`dspw-unified-branch-${uid}`}>
                          {t("branchNameLabel")}
                        </label>
                        <BranchCombobox
                          id={`dspw-unified-branch-${uid}`}
                          value={unifiedBranch}
                          onChange={setUnifiedBranch}
                          options={unifiedBranchOptions}
                          placeholder={templateBranch || t("branchPlaceholder")}
                          t={t}
                        />
                        <p className="dspw-hint">{t("branchHint")}</p>
                        {trimmedName !== "" && unifiedBranch.trim() === "" ? (
                          <p className="dspw-hint">{t("branchTemplateHint", { branch: templateBranch })}</p>
                        ) : null}
                      </div>
                    ) : null}

                    {sourceMode === "unified" ? (
                      <div className="dspw-field">
                        <label className="dspw-label" htmlFor={`dspw-unified-source-${uid}`}>
                          {t("sourceLabel")}
                        </label>
                        <BranchCombobox
                          id={`dspw-unified-source-${uid}`}
                          value={unifiedSource}
                          onChange={setUnifiedSource}
                          options={unifiedSourceOptions}
                          placeholder={baseSourceFallback || t("sourcePlaceholder")}
                          t={t}
                        />
                        <p className="dspw-hint">{t("sourceHint")}</p>
                      </div>
                    ) : null}
                  </div>

                  <div className="dspw-section">
                    <div className="dspw-section-head">
                      <h3 className="dspw-section-title">{t("previewTitle")}</h3>
                      {previews.length > 0 && previewErrors.length === 0 ? (
                        <span className="dspw-count">
                          {t("planSummary", { createCount: newCount, checkoutCount })}
                        </span>
                      ) : null}
                    </div>
                    {previews.length === 0 ? (
                      <p className="dspw-empty">{t("previewEmpty")}</p>
                    ) : (
                      <div className="dspw-plan">
                        <div className="dspw-plan-head" aria-hidden="true">
                          <span>{t("previewRepo")}</span>
                          <span>{t("previewBranch")}</span>
                          <span>{t("previewSource")}</span>
                        </div>
                        {previews.map((item, index) => {
                          const branchFieldId = `dspw-plan-branch-${uid}-${index}`;
                          const sourceFieldId = `dspw-plan-source-${uid}-${index}`;
                          const statusId = `dspw-plan-status-${uid}-${index}`;
                          const invalid = previewHasError(item.preview);
                          return (
                            <div className="dspw-plan-row" data-kind={item.preview.kind} key={item.repo.name}>
                              <div className="dspw-plan-repo dspw-mono">{item.repo.name}</div>
                              <div className="dspw-plan-cell">
                                <span className="dspw-cell-label">{t("previewBranch")}</span>
                                {branchMode === "perRepo" ? (
                                  <BranchCombobox
                                    id={branchFieldId}
                                    value={item.branch}
                                    onChange={(nextValue) =>
                                      setPerRepoBranch((previous) => ({
                                        ...previous,
                                        [item.repo.name]: nextValue,
                                      }))
                                    }
                                    options={candidateBranches(item.repo)}
                                    ariaLabel={`${t("branchNameLabel")}：${item.repo.name}`}
                                    ariaInvalid={invalid}
                                    ariaDescribedBy={statusId}
                                    placeholder={t("branchPlaceholder")}
                                    t={t}
                                  />
                                ) : (
                                  <span className="dspw-mono dspw-readonly">{item.branch || "—"}</span>
                                )}
                              </div>
                              <div className="dspw-plan-cell">
                                <span className="dspw-cell-label">{t("previewSource")}</span>
                                {sourceMode === "perRepo" ? (
                                  <BranchCombobox
                                    id={sourceFieldId}
                                    value={perRepoSource[item.repo.name] ?? ""}
                                    onChange={(nextValue) =>
                                      setPerRepoSource((previous) => ({
                                        ...previous,
                                        [item.repo.name]: nextValue,
                                      }))
                                    }
                                    options={candidateBranches(item.repo)}
                                    ariaLabel={`${t("sourceLabel")}：${item.repo.name}`}
                                    ariaInvalid={invalid}
                                    ariaDescribedBy={statusId}
                                    placeholder={item.repo.defaultBase || t("sourcePlaceholder")}
                                    t={t}
                                  />
                                ) : (
                                  <span className="dspw-mono dspw-readonly">{item.source}</span>
                                )}
                              </div>
                              <p className="dspw-plan-status" id={statusId}>
                                {previewMessage(item)}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {sourceMode === "perRepo" && branchMode === "unified" && previews.length > 0 ? (
                      <p className="dspw-hint">{t("sourceHint")}</p>
                    ) : null}
                  </div>

                  </fieldset>

                  {submitError !== null ? (
                    <div className="dspw-alert" data-tone="error" role="alert">
                      {submitError}
                    </div>
                  ) : null}

                  {job !== null ? (
                    <div className="dspw-job" data-state={job.state} role="status" aria-live="polite">
                      {jobRunning ? (
                        <>
                          <p className="dspw-job-title">
                            {t("jobProgress", { name: job.plan?.name ?? "" })}
                          </p>
                          <div
                            className="dspw-progressbar"
                            role="progressbar"
                            aria-valuetext={t(PHASE_KEYS[job.phase] ?? "phaseCheck")}
                          >
                            <div className="dspw-progressbar-fill" />
                          </div>
                          <p className="dspw-job-phase">{t(PHASE_KEYS[job.phase] ?? "phaseCheck")}</p>
                          {pollError !== null ? (
                            <p className="dspw-poll-error" role="status">
                              {pollError}
                            </p>
                          ) : null}
                        </>
                      ) : (
                        <>
                          <p className="dspw-job-title dspw-job-error">{job.error ?? t("errorTitle")}</p>
                          {job.logs ? (
                            <details className="dspw-logs">
                              <summary>{t("logs")}</summary>
                              <pre className="dspw-pre">{job.logs}</pre>
                            </details>
                          ) : null}
                        </>
                      )}
                    </div>
                  ) : null}

                  <div className="dspw-submit">
                    <button
                      type="button"
                      className="dspw-btn dspw-btn-primary dspw-btn-create"
                      disabled={submitDisabled}
                      onClick={() => void handleCreate()}
                    >
                      {busy || jobRunning ? t("creating") : t("createButton", { n: selectedRepos.length })}
                    </button>
                    <p className="dspw-hint dspw-submit-hint" role="status" aria-live="polite">
                      {submitHint}
                    </p>
                  </div>
                </div>
              </section>

              <section className="dspw-card" aria-labelledby={`dspw-list-title-${uid}`}>
                <header className="dspw-card-head">
                  <h2 id={`dspw-list-title-${uid}`} className="dspw-card-title">
                    {t("listTitle")}
                  </h2>
                  <span className="dspw-count">{t("groupCount", { n: data.groups.length })}</span>
                </header>
                <div className="dspw-card-body">
                  {actionError !== null ? (
                    <div className="dspw-alert" data-tone="error" role="alert">
                      {actionError}
                    </div>
                  ) : null}
                  {data.groups.length === 0 ? (
                    <p className="dspw-empty">{t("listEmpty")}</p>
                  ) : (
                    <div className="dspw-groups">
                      {data.groups.map((group) => (
                        <article className="dspw-group" key={group.name}>
                          <div className="dspw-group-head">
                            <h3 className="dspw-group-title">{group.name}</h3>
                            {group.workspace !== null ? (
                              <span className="dspw-tag" data-tone="ok">
                                {t("badgeRegistered")}
                              </span>
                            ) : (
                              <span className="dspw-tag">{t("badgeUnregistered")}</span>
                            )}
                            <span className="dspw-spacer" />
                            <span className="dspw-group-count">
                              {t("worktreeCount", { n: group.items.length })}
                            </span>
                          </div>
                          <p className="dspw-group-path dspw-mono">{group.path}</p>
                          <ul className="dspw-group-items">
                            {group.items.map((item) => (
                              <li className="dspw-group-item" key={`${item.repo}-${item.path}`}>
                                <span className="dspw-group-repo dspw-mono">{item.repo}</span>
                                <span className="dspw-group-branch dspw-mono">{item.branch}</span>
                                {item.incomplete ? (
                                  <span className="dspw-tag" data-tone="warn">
                                    {t("incomplete")}
                                  </span>
                                ) : null}
                              </li>
                            ))}
                          </ul>
                          <div className="dspw-group-actions">
                            {group.items.some((item) => item.incomplete) ? (
                              <p className="dspw-hint dspw-warn-hint">{t("incompleteHint")}</p>
                            ) : group.workspace !== null ? (
                              <>
                                <button
                                  type="button"
                                  className="dspw-btn dspw-btn-primary"
                                  onClick={() => void handleOpen(group.workspace.workspaceId)}
                                >
                                  {t("openWorkspace")}
                                </button>
                                {group.workspace.sessionCount > 0 ? (
                                  <span className="dspw-group-sessions">
                                    {t("sessionCount", { n: group.workspace.sessionCount })}
                                  </span>
                                ) : null}
                              </>
                            ) : (
                              <button
                                type="button"
                                className="dspw-btn"
                                disabled={pendingAction !== ""}
                                onClick={() => void handleRegister(group.name, group.path)}
                              >
                                {pendingAction === `register:${group.name}`
                                  ? t("registering")
                                  : t("register")}
                              </button>
                            )}
                            <button
                              type="button"
                              className="dspw-btn"
                              data-changes-group={group.name}
                              disabled={pendingAction !== "" || busy || jobRunning}
                              onClick={() => setChangesGroup(group.name)}
                            >
                              {t("changesTitle")}
                            </button>
                            <button
                              type="button"
                              className="dspw-btn dspw-btn-danger"
                              data-delete-group={group.name}
                              disabled={pendingAction !== "" || busy || jobRunning}
                              onClick={() => openGroupDelete(group)}
                            >
                              {t("deleteWorkspace")}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  <details className="dspw-details">
                    <summary className="dspw-details-summary">
                      {t("allWorkspaces", { n: data.workspaces.length })}
                    </summary>
                    {data.workspaces.length === 0 ? (
                      <p className="dspw-empty">{t("allWorkspacesEmpty")}</p>
                    ) : (
                      <ul className="dspw-all">
                        {data.workspaces.map((workspace) => (
                          <li className="dspw-all-item" key={workspace.workspaceId}>
                            <div className="dspw-all-copy">
                              <span className="dspw-all-title">{workspace.title}</span>
                              <span className="dspw-all-path dspw-mono">{workspace.path}</span>
                              <span className="dspw-all-meta">
                                {t("sessionCount", { n: workspace.sessionCount })}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="dspw-btn dspw-btn-danger dspw-btn-small"
                              data-delete-workspace={workspace.workspaceId}
                              aria-label={t("deleteWorkspaceAria", { name: workspace.title })}
                              disabled={pendingAction !== "" || busy || jobRunning}
                              onClick={() => openWorkspaceDelete(workspace)}
                            >
                              {t("deleteWorkspace")}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </details>
                </div>
              </section>
            </div>
          </>
        ) : null}
      </div>

      {changesGroup !== null ? (
        <WorkspaceChangesDialog
          root={root}
          groupName={changesGroup}
          onClose={() => setChangesGroup(null)}
          t={t}
        />
      ) : null}

      {deleteDialog !== null ? (
        <div
          className="dspw-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDeleteDialog();
          }}
        >
          <div
            className="dspw-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`dspw-delete-title-${uid}`}
            aria-describedby={`dspw-delete-desc-${uid}`}
          >
            <h2 className="dspw-modal-title" id={`dspw-delete-title-${uid}`}>
              {t("deleteWorkspace")}
            </h2>
            <p className="dspw-modal-desc" id={`dspw-delete-desc-${uid}`}>
              {deleteDialogDesc}
            </p>
            {deleteDialog.groupName !== null ? (
              <label className="dspw-modal-check">
                <input
                  type="checkbox"
                  checked={deleteDialog.force}
                  disabled={deleteDialog.pending}
                  onChange={(event) =>
                    setDeleteDialog((current) =>
                      current === null ? null : { ...current, force: event.target.checked },
                    )
                  }
                />
                <span>{t("deleteForceLabel")}</span>
              </label>
            ) : null}
            {deleteDialog.error !== null ? (
              <div className="dspw-alert" role="alert">
                <span className="dspw-alert-text">{deleteDialog.error}</span>
              </div>
            ) : null}
            <div className="dspw-modal-actions">
              <button
                ref={deleteCancelRef}
                type="button"
                className="dspw-btn"
                disabled={deleteDialog.pending}
                onClick={closeDeleteDialog}
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                className="dspw-btn dspw-btn-danger-solid"
                disabled={deleteDialog.pending}
                onClick={() => void handleConfirmDelete()}
              >
                {deleteDialog.pending ? t("deleting") : t("deleteConfirm")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
