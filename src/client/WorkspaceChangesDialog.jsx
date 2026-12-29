import React from "react";
import { getChangeDiff, getGroupChanges } from "./api.js";
import { changeDiffRows } from "./logic.js";

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function ChangeDiffView({ diff, t }) {
  if (diff.kind === "binary") {
    return <p className="dspw-changes-state">{t("changesDiffBinary")}</p>;
  }
  if (diff.kind === "oversized") {
    return <p className="dspw-changes-state">{t("changesDiffOversized")}</p>;
  }
  if (diff.hunks.length === 0) {
    return <p className="dspw-changes-state">{t("changesNoDiff")}</p>;
  }
  return (
    <div className="dspw-diff" role="region" aria-label={t("changesDiffRegion", { path: diff.display })}>
      {diff.coarse ? <p className="dspw-changes-state dspw-warn-hint">{t("changesDiffCoarse")}</p> : null}
      {diff.hunks.map((hunk, index) => (
        <section className="dspw-diff-hunk" key={index}>
          <div className="dspw-diff-hunk-head">{`@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`}</div>
          {changeDiffRows(hunk).map((row, rowIndex) => (
            <div className="dspw-diff-row" data-kind={row.kind} key={rowIndex}>
              <span className="dspw-diff-num">{row.oldLine ?? ""}</span>
              <span className="dspw-diff-num">{row.newLine ?? ""}</span>
              <span className="dspw-diff-sign">{row.sign}</span>
              <span className="dspw-diff-text">{row.text === "" ? " " : row.text}</span>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

/**
 * The multi-repository changed-files dialog. It lists each worktree repository
 * separately and loads per-file comparisons produced with the built-in
 * @deepseek-ai/dsh-workspace-changes snapshot/diff helpers.
 */
export function WorkspaceChangesDialog({ root, groupName, onClose, t }) {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [selected, setSelected] = React.useState(null);
  const [diff, setDiff] = React.useState(null);
  const [diffLoading, setDiffLoading] = React.useState(false);
  const [diffError, setDiffError] = React.useState(null);
  const summarySeq = React.useRef(0);
  const diffSeq = React.useRef(0);
  const closeRef = React.useRef(null);
  const titleId = `dspw-changes-title-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const loadSummary = React.useCallback(async () => {
    const seq = ++summarySeq.current;
    setLoading(true);
    setError(null);
    try {
      const next = await getGroupChanges(root, groupName);
      if (seq === summarySeq.current) setData(next);
    } catch (caught) {
      if (seq === summarySeq.current) setError(errorMessage(caught));
    } finally {
      if (seq === summarySeq.current) setLoading(false);
    }
  }, [root, groupName]);

  React.useEffect(() => {
    void loadSummary();
    return () => {
      summarySeq.current += 1;
      diffSeq.current += 1;
    };
  }, [loadSummary]);

  React.useEffect(() => {
    closeRef.current?.focus();
  }, []);

  React.useEffect(() => {
    function handleKeyDown(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function openFile(repo, file) {
    const seq = ++diffSeq.current;
    setSelected({ repo, file });
    setDiff(null);
    setDiffError(null);
    setDiffLoading(true);
    try {
      const next = await getChangeDiff(root, groupName, repo, file.path, file.oldPath);
      if (seq === diffSeq.current) setDiff(next);
    } catch (caught) {
      if (seq === diffSeq.current) setDiffError(errorMessage(caught));
    } finally {
      if (seq === diffSeq.current) setDiffLoading(false);
    }
  }

  function backToList() {
    diffSeq.current += 1;
    setSelected(null);
    setDiff(null);
    setDiffError(null);
    setDiffLoading(false);
  }

  const repositories = data?.repositories ?? [];
  const totalFiles = repositories.reduce((sum, repo) => sum + (repo.error === null ? repo.files.length : 0), 0);

  return (
    <div
      className="dspw-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="dspw-modal dspw-modal-wide" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header className="dspw-changes-head">
          <div className="dspw-changes-head-copy">
            <h2 className="dspw-modal-title" id={titleId}>
              {t("changesTitle")}
            </h2>
            <p className="dspw-changes-subtitle dspw-mono">
              {selected === null ? groupName : `${selected.repo} / ${selected.file.display}`}
            </p>
          </div>
          <div className="dspw-changes-head-actions">
            {selected !== null ? (
              <button type="button" className="dspw-btn dspw-btn-small" onClick={backToList}>
                {t("changesBack")}
              </button>
            ) : null}
            <button
              ref={closeRef}
              type="button"
              className="dspw-iconbtn"
              aria-label={t("close")}
              onClick={onClose}
            >
              ×
            </button>
          </div>
        </header>

        {selected === null ? (
          <>
            <p className="dspw-hint">{t("changesHint")}</p>
            {error !== null ? (
              <div className="dspw-alert" role="alert">
                <span className="dspw-alert-text">{t("actionFailed", { message: error })}</span>
                <button type="button" className="dspw-btn" onClick={() => void loadSummary()} disabled={loading}>
                  {t("retry")}
                </button>
              </div>
            ) : null}
            {loading && data === null ? (
              <p className="dspw-changes-state" role="status">
                {t("changesLoading")}
              </p>
            ) : null}
            {data !== null ? (
              <>
                <div className="dspw-changes-toolbar">
                  <span className="dspw-changes-count">{t("changesCount", { n: totalFiles })}</span>
                  <button type="button" className="dspw-btn dspw-btn-small" onClick={() => void loadSummary()} disabled={loading}>
                    {loading ? t("refreshing") : t("refresh")}
                  </button>
                </div>
                {repositories.length === 0 ? (
                  <p className="dspw-changes-state">{t("changesNoRepos")}</p>
                ) : (
                  <div className="dspw-changes-repos">
                    {repositories.map((repo) => (
                      <section className="dspw-changes-repo" key={repo.name}>
                        <header className="dspw-changes-repo-head">
                          <h3 className="dspw-changes-repo-name dspw-mono">{repo.name}</h3>
                          {repo.error === null ? (
                            <span className="dspw-changes-repo-count">{t("changesCount", { n: repo.files.length })}</span>
                          ) : null}
                        </header>
                        {repo.error !== null ? (
                          <p className="dspw-field-error">{t("actionFailed", { message: repo.error })}</p>
                        ) : repo.files.length === 0 ? (
                          <p className="dspw-hint">{t("changesRepoEmpty")}</p>
                        ) : (
                          <ul className="dspw-change-files">
                            {repo.files.map((file) => (
                              <li key={`${file.oldPath ?? ""}:${file.path}`}>
                                <button
                                  type="button"
                                  className="dspw-change-file"
                                  aria-label={t("changesOpenFile", { repo: repo.name, path: file.display })}
                                  onClick={() => void openFile(repo.name, file)}
                                >
                                  <span className="dspw-change-file-main">
                                    <span className="dspw-change-file-path dspw-mono">{file.display}</span>
                                    {file.oldPath !== undefined ? (
                                      <span className="dspw-change-file-old dspw-mono">
                                        {t("changesRenamedFrom", { path: file.oldPath })}
                                      </span>
                                    ) : null}
                                  </span>
                                  <span className="dspw-change-file-stats">
                                    {file.binary === true ? (
                                      <span className="dspw-changes-state">{t("changesFileBinary")}</span>
                                    ) : (
                                      <>
                                        <span className="dspw-change-added">+{file.added}</span>
                                        <span className="dspw-change-deleted">-{file.deleted}</span>
                                      </>
                                    )}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </section>
                    ))}
                  </div>
                )}
              </>
            ) : null}
          </>
        ) : (
          <>
            {diffLoading ? (
              <p className="dspw-changes-state" role="status">
                {t("changesLoadingDiff")}
              </p>
            ) : null}
            {diffError !== null ? (
              <div className="dspw-alert" role="alert">
                <span className="dspw-alert-text">{t("actionFailed", { message: diffError })}</span>
                <button
                  type="button"
                  className="dspw-btn"
                  onClick={() => void openFile(selected.repo, selected.file)}
                  disabled={diffLoading}
                >
                  {t("retry")}
                </button>
              </div>
            ) : null}
            {diff !== null ? <ChangeDiffView diff={diff} t={t} /> : null}
          </>
        )}
      </div>
    </div>
  );
}
