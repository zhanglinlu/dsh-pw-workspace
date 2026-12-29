window.__ModuleLoader__.load({
  id: "dsh-pw-workspace",
  factory(require) {
    const module = { exports: {} };
    const exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.jsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react4 = __toESM(require("react"), 1);

// src/client/page.jsx
var import_react3 = __toESM(require("react"), 1);

// src/client/styles.css
var styles_default = `/* dsh-pw-workspace \u2014 colors come from the host's --dsw-alias-* tokens. */

.dspw-root,
.dspw-root * {
  box-sizing: border-box;
}

.dspw-root {
  height: 100%;
  min-height: 0;
  overflow: auto;
  background: var(--dsw-alias-bg-base, #1e1f22);
  color: var(--dsw-alias-label-primary, #ddd);
  font-size: 13px;
  line-height: 20px;
}

.dspw-root button,
.dspw-root input {
  font: inherit;
}

.dspw-root button:focus-visible,
.dspw-root input:focus-visible,
.dspw-root summary:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #4a88c7);
  outline-offset: 1px;
}

.dspw-shell {
  max-width: 1240px;
  margin: 0 auto;
  padding: 20px 24px 56px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dspw-center {
  padding: 48px 24px;
  text-align: center;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
}

.dspw-mono {
  font-family: var(--ds-font-family-code, var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace));
  font-size: 12px;
}

.dspw-top {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 2px 2px 4px;
}

.dspw-top-copy {
  flex: 1;
  min-width: 0;
}

.dspw-title {
  margin: 0;
  font-size: 20px;
  line-height: 28px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.dspw-subtitle {
  margin: 3px 0 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 12.5px;
  line-height: 19px;
  overflow-wrap: anywhere;
}

.dspw-rootline {
  margin: 5px 0 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
  overflow-wrap: anywhere;
}

.dspw-top-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
}

.dspw-rootbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 10px;
  padding: 7px 12px;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, #1e1f22);
}

.dspw-rootbar-path {
  flex: 1 1 260px;
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
}

/* ---------- controls ---------- */

.dspw-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 28px;
  padding: 4px 10px;
  border: 1px solid var(--dsw-alias-border-l2, #4a4d53);
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #ddd);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  cursor: pointer;
}

.dspw-btn:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2, #26282c);
}

.dspw-btn:disabled {
  opacity: 0.5;
  cursor: default;
}

.dspw-btn-primary {
  border-color: var(--dsw-alias-brand-primary, #4a88c7);
  color: var(--dsw-alias-brand-primary, #4a88c7);
  font-weight: 600;
}

.dspw-btn-primary:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2, #26282c);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4a88c7) 14%, transparent);
}

.dspw-btn-danger {
  border-color: var(--dsw-alias-state-error-primary, #d05858);
  color: var(--dsw-alias-state-error-primary, #d05858);
}

.dspw-btn-danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05858) 12%, transparent);
}

.dspw-btn-danger-solid {
  border-color: var(--dsw-alias-state-error-primary, #d05858);
  background: var(--dsw-alias-state-error-primary, #d05858);
  color: #fff;
  font-weight: 600;
}

.dspw-btn-danger-solid:hover:not(:disabled) {
  border-color: var(--dsw-alias-state-error-primary, #d05858);
  background: var(--dsw-alias-state-error-primary, #d05858);
  color: #fff;
  filter: brightness(1.08);
}

.dspw-btn-small {
  min-height: 24px;
  padding: 2px 7px;
  font-size: 11px;
  line-height: 16px;
}

.dspw-btn-quiet {
  border-color: transparent;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  min-height: 24px;
  padding: 2px 6px;
}

.dspw-btn-quiet:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary, #ddd);
}

.dspw-btn-create {
  min-height: 34px;
  padding: 6px 14px;
  font-size: 13px;
}

.dspw-iconbtn {
  appearance: none;
  border: 0;
  border-radius: 6px;
  width: 26px;
  height: 26px;
  padding: 0;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  flex: none;
}

.dspw-iconbtn:hover {
  color: var(--dsw-alias-label-primary, #ddd);
  background: var(--dsw-alias-bg-layer-2, #26282c);
}

.dspw-input {
  width: 100%;
  min-width: 0;
  height: 30px;
  padding: 4px 8px;
  border: 1px solid var(--dsw-alias-border-l2, #4a4d53);
  border-radius: 6px;
  background: var(--dsw-alias-bg-base, #1e1f22);
  color: var(--dsw-alias-label-primary, #ddd);
  font-size: 12.5px;
  line-height: 20px;
  outline: none;
}

.dspw-input::placeholder {
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  opacity: 0.65;
}

.dspw-input:focus-visible {
  border-color: var(--dsw-alias-brand-primary, #4a88c7);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary, #4a88c7) 24%, transparent);
}

.dspw-input[aria-invalid="true"] {
  border-color: var(--dsw-alias-state-error-primary, #d05858);
}

.dspw-input-wide {
  max-width: none;
}

.dspw-combo {
  position: relative;
  width: 100%;
  min-width: 0;
}

.dspw-combo-input {
  padding-right: 30px;
}

.dspw-combo-toggle {
  position: absolute;
  top: 1px;
  right: 1px;
  bottom: 1px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
}

.dspw-combo-toggle:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary, #ddd);
  background: var(--dsw-alias-bg-layer-2, #26282c);
}

.dspw-combo-toggle:disabled {
  opacity: 0.5;
  cursor: default;
}

.dspw-combo-menu {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  left: 0;
  z-index: 40;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l2, #4a4d53);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2, #26282c);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.32);
}

.dspw-combo-list {
  max-height: 216px;
  margin: 0;
  padding: 4px;
  overflow-y: auto;
  list-style: none;
}

.dspw-combo-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 5px;
  color: var(--dsw-alias-label-primary, #ddd);
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
  overflow-wrap: anywhere;
}

.dspw-combo-option[data-active="true"] {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4a88c7) 18%, transparent);
}

.dspw-combo-option[aria-selected="true"] {
  color: var(--dsw-alias-brand-primary, #4a88c7);
}

.dspw-combo-option-text {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: inherit;
}

.dspw-combo-check {
  flex: none;
  font-size: 11px;
}

.dspw-combo-empty {
  margin: 0;
  padding: 9px 10px;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
  line-height: 17px;
}

.dspw-combo-foot {
  margin: 0;
  padding: 5px 9px;
  border-top: 1px solid var(--dsw-alias-border-l1, #34363b);
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11px;
  line-height: 16px;
}

.dspw-search {
  flex: none;
}

.dspw-check {
  width: 14px;
  height: 14px;
  margin: 2px 0 0;
  flex: none;
  accent-color: var(--dsw-alias-brand-primary, #4a88c7);
}

.dspw-label {
  display: block;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 12px;
  line-height: 18px;
}

.dspw-hint {
  margin: 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
  line-height: 17px;
  overflow-wrap: anywhere;
}

.dspw-pathhint {
  margin: 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
  line-height: 17px;
  overflow-wrap: anywhere;
}

.dspw-field-error {
  margin: 0;
  color: var(--dsw-alias-state-error-primary, #d05858);
  font-size: 11.5px;
  line-height: 17px;
  overflow-wrap: anywhere;
}

.dspw-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

/* ---------- cards ---------- */

.dspw-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.85fr);
  gap: 16px;
  align-items: start;
}

.dspw-card {
  min-width: 0;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1, #1e1f22);
  overflow: visible;
}

.dspw-card-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 16px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #34363b);
}

.dspw-card-title {
  margin: 0;
  font-size: 15px;
  line-height: 22px;
  font-weight: 600;
}

.dspw-card-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 14px 16px 16px;
  min-width: 0;
}

.dspw-fieldset {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.dspw-fieldset:disabled {
  opacity: 0.72;
}

.dspw-input:disabled,
.dspw-seg:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

.dspw-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding-top: 12px;
  border-top: 1px solid var(--dsw-alias-border-l1, #34363b);
}

.dspw-section-head {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px 8px;
  min-width: 0;
}

.dspw-section-title {
  margin: 0;
  font-size: 13px;
  line-height: 20px;
  font-weight: 600;
}

.dspw-count {
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
  line-height: 17px;
}

.dspw-spacer {
  flex: 1;
  min-width: 0;
}

.dspw-empty {
  margin: 0;
  padding: 12px 4px;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 12px;
  line-height: 18px;
  white-space: normal;
  overflow-wrap: anywhere;
}

.dspw-empty-full {
  grid-column: 1 / -1;
}

/* ---------- repositories ---------- */

.dspw-repo-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  max-height: 286px;
  overflow: auto;
  padding: 2px;
}

.dspw-repo {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  min-width: 0;
  padding: 6px 7px;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-radius: 7px;
  background: var(--dsw-alias-bg-base, #1e1f22);
  cursor: pointer;
}

.dspw-repo:hover {
  background: var(--dsw-alias-bg-layer-2, #26282c);
}

.dspw-repo[data-checked="true"] {
  border-color: var(--dsw-alias-brand-primary, #4a88c7);
  background: var(--dsw-alias-bg-layer-2, #26282c);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4a88c7) 10%, var(--dsw-alias-bg-base, #1e1f22));
}

.dspw-repo-main {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.dspw-repo-name {
  font-size: 12px;
  line-height: 17px;
  overflow-wrap: anywhere;
}

.dspw-repo-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  min-width: 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11px;
  line-height: 16px;
}

.dspw-tag {
  display: inline-flex;
  align-items: center;
  padding: 0 6px;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-radius: 999px;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 10.5px;
  line-height: 16px;
  white-space: nowrap;
}

.dspw-tag[data-tone="ok"] {
  color: var(--dsw-alias-state-success-primary, #4fa56f);
  border-color: var(--dsw-alias-state-success-primary, #4fa56f);
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary, #4fa56f) 45%, transparent);
}

.dspw-tag[data-tone="warn"] {
  color: var(--dsw-alias-state-warn-primary, #c8913c);
  border-color: var(--dsw-alias-state-warn-primary, #c8913c);
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #c8913c) 45%, transparent);
}

/* ---------- branch modes ---------- */

.dspw-mode-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
}

.dspw-segmented-field {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.dspw-segmented {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-radius: 7px;
  background: var(--dsw-alias-bg-base, #1e1f22);
}

.dspw-seg {
  appearance: none;
  border: 1px solid transparent;
  border-radius: 5px;
  padding: 2px 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
  line-height: 18px;
  cursor: pointer;
  white-space: nowrap;
}

.dspw-seg:hover {
  color: var(--dsw-alias-label-primary, #ddd);
}

.dspw-seg[aria-pressed="true"] {
  background: var(--dsw-alias-bg-layer-2, #26282c);
  border-color: var(--dsw-alias-border-l2, #4a4d53);
  color: var(--dsw-alias-label-primary, #ddd);
}

/* ---------- preview table ---------- */

.dspw-plan {
  display: flex;
  flex-direction: column;
  gap: 0;
  min-width: 0;
}

.dspw-plan-head,
.dspw-plan-row {
  display: grid;
  grid-template-columns: minmax(90px, 0.9fr) minmax(110px, 1.15fr) minmax(110px, 1.15fr);
  gap: 4px 8px;
  align-items: center;
  min-width: 0;
}

.dspw-plan-head {
  padding: 0 4px 4px;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11px;
  line-height: 16px;
}

.dspw-plan-row {
  padding: 7px 4px;
  border-top: 1px solid var(--dsw-alias-border-l1, #34363b);
}

.dspw-plan-repo {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: 11.5px;
  line-height: 17px;
}

.dspw-plan-cell {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.dspw-readonly {
  display: block;
  padding: 4px 0;
  color: var(--dsw-alias-label-primary, #ddd);
  overflow-wrap: anywhere;
  font-size: 11.5px;
  line-height: 18px;
}

.dspw-cell-label {
  display: none;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11px;
  line-height: 16px;
}

.dspw-plan-cell .dspw-input {
  height: 28px;
  padding: 2px 6px;
  font-size: 11.5px;
}

.dspw-plan-cell .dspw-combo-input {
  padding-right: 24px;
}

.dspw-plan-cell .dspw-combo-toggle {
  width: 22px;
}

.dspw-plan-cell .dspw-combo-menu {
  min-width: min(260px, 78vw);
}

.dspw-plan-status {
  grid-column: 1 / -1;
  margin: 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
  line-height: 17px;
  overflow-wrap: anywhere;
}

.dspw-plan-row[data-kind="new"] .dspw-plan-status,
.dspw-plan-row[data-kind="checkout"] .dspw-plan-status,
.dspw-plan-row[data-kind="checkoutRemote"] .dspw-plan-status {
  color: var(--dsw-alias-state-success-primary, #4fa56f);
}

.dspw-plan-row[data-kind="occupied"] .dspw-plan-status,
.dspw-plan-row[data-kind="invalidBranch"] .dspw-plan-status,
.dspw-plan-row[data-kind="missingBase"] .dspw-plan-status,
.dspw-plan-row[data-kind="missingBranch"] .dspw-plan-status {
  color: var(--dsw-alias-state-error-primary, #d05858);
}

.dspw-plan-row[data-kind="invalidBranch"] .dspw-readonly {
  color: var(--dsw-alias-state-error-primary, #d05858);
}

/* ---------- feedback / progress ---------- */

.dspw-alert {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-left: 3px solid var(--dsw-alias-state-error-primary, #d05858);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, #1e1f22);
  color: var(--dsw-alias-label-primary, #ddd);
  font-size: 12px;
  line-height: 18px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.dspw-alert-text {
  flex: 1;
  min-width: 0;
}

.dspw-notice {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-left: 3px solid var(--dsw-alias-state-success-primary, #4fa56f);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, #1e1f22);
}

.dspw-notice-copy {
  flex: 1;
  min-width: 0;
}

.dspw-notice-title {
  margin: 0;
  font-size: 12.5px;
  line-height: 18px;
  font-weight: 600;
}

.dspw-notice-path {
  margin: 2px 0 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11px;
  line-height: 16px;
  overflow-wrap: anywhere;
}

.dspw-job {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2, #26282c);
}

.dspw-job-title {
  margin: 0;
  font-size: 12.5px;
  line-height: 18px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.dspw-job-error {
  color: var(--dsw-alias-state-error-primary, #d05858);
  white-space: pre-wrap;
  font-weight: 500;
}

.dspw-job-phase {
  margin: 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 12px;
  line-height: 17px;
}

.dspw-poll-error {
  margin: 0;
  color: var(--dsw-alias-state-warn-primary, #c8913c);
  font-size: 11.5px;
  line-height: 17px;
  overflow-wrap: anywhere;
}

.dspw-progressbar {
  position: relative;
  height: 4px;
  overflow: hidden;
  border-radius: 2px;
  background: var(--dsw-alias-border-l1, #34363b);
}

.dspw-progressbar-fill {
  position: absolute;
  inset: 0 auto 0 0;
  width: 35%;
  border-radius: 2px;
  background: var(--dsw-alias-brand-primary, #4a88c7);
  animation: dspw-slide 1.2s ease-in-out infinite;
}

@keyframes dspw-slide {
  0% {
    transform: translateX(-110%);
  }
  100% {
    transform: translateX(300%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .dspw-progressbar-fill {
    animation: none;
    width: 100%;
    opacity: 0.7;
  }
}

.dspw-logs {
  min-width: 0;
}

.dspw-logs > summary {
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
  cursor: pointer;
}

.dspw-pre {
  max-height: 220px;
  margin: 6px 0 0;
  padding: 8px;
  overflow: auto;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-radius: 6px;
  background: var(--dsw-alias-bg-base, #1e1f22);
  color: var(--dsw-alias-label-primary, #ddd);
  font-family: var(--ds-font-family-code, var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace));
  font-size: 11px;
  line-height: 16px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.dspw-submit {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
  padding-top: 4px;
}

.dspw-submit-hint {
  flex: 1 1 220px;
  min-width: 0;
}

/* ---------- workspace list ---------- */

.dspw-groups {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.dspw-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2, #26282c);
  min-width: 0;
}

.dspw-group-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px 6px;
  min-width: 0;
}

.dspw-group-title {
  margin: 0;
  font-size: 13px;
  line-height: 20px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.dspw-group-count {
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
  white-space: nowrap;
}

.dspw-group-path {
  margin: 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11px;
  line-height: 16px;
  overflow-wrap: anywhere;
}

.dspw-group-items {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
  min-width: 0;
}

.dspw-group-item {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 6px;
  min-width: 0;
  font-size: 12px;
  line-height: 18px;
}

.dspw-group-repo {
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--dsw-alias-label-primary, #ddd);
}

.dspw-group-branch {
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--dsw-alias-brand-primary, #4a88c7);
}

.dspw-group-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 2px;
}

.dspw-group-sessions {
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
}

.dspw-warn-hint {
  color: var(--dsw-alias-state-warn-primary, #c8913c);
}

.dspw-details {
  padding-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l1, #34363b);
}

.dspw-details-summary {
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 12px;
  cursor: pointer;
}

.dspw-all {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}

.dspw-all-item {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
}

.dspw-all-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.dspw-all-title {
  font-size: 12px;
  line-height: 18px;
}

.dspw-all-path {
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11px;
  line-height: 16px;
  overflow-wrap: anywhere;
}

.dspw-all-meta {
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11px;
  line-height: 16px;
}

/* ---------- delete dialog ---------- */

.dspw-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.55);
}

.dspw-modal {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: min(100%, 500px);
  max-height: calc(100vh - 32px);
  padding: 18px;
  overflow-y: auto;
  border: 1px solid var(--dsw-alias-border-l2, #4a4d53);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1, #1e1f22);
  color: var(--dsw-alias-label-primary, #ddd);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.42);
}

.dspw-modal-title {
  margin: 0;
  font-size: 16px;
  line-height: 22px;
  font-weight: 600;
}

.dspw-modal-desc {
  margin: 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 12.5px;
  line-height: 19px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.dspw-modal-check {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  color: var(--dsw-alias-label-primary, #ddd);
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
}

.dspw-modal-check input {
  flex: none;
  width: 14px;
  height: 14px;
  margin: 2px 0 0;
  accent-color: var(--dsw-alias-state-error-primary, #d05858);
}

.dspw-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.dspw-modal-wide {
  width: min(100%, 980px);
}

.dspw-changes-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.dspw-changes-head-copy {
  flex: 1;
  min-width: 0;
}

.dspw-changes-subtitle {
  margin: 2px 0 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
  line-height: 17px;
  overflow-wrap: anywhere;
}

.dspw-changes-head-actions {
  display: flex;
  align-items: center;
  flex: none;
  gap: 6px;
}

.dspw-changes-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.dspw-changes-count {
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11.5px;
  line-height: 17px;
}

.dspw-changes-state {
  margin: 0;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 12px;
  line-height: 18px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.dspw-changes-repos {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.dspw-changes-repo {
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-radius: 8px;
  background: var(--dsw-alias-bg-base, #1e1f22);
}

.dspw-changes-repo-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  margin-bottom: 5px;
}

.dspw-changes-repo-name {
  margin: 0;
  color: var(--dsw-alias-label-primary, #ddd);
  font-size: 13px;
  line-height: 20px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.dspw-changes-repo-count {
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11px;
  line-height: 16px;
}

.dspw-change-files {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.dspw-change-file {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 5px 8px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #ddd);
  text-align: left;
  cursor: pointer;
}

.dspw-change-file:hover {
  background: var(--dsw-alias-bg-layer-2, #26282c);
}

.dspw-change-file-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.dspw-change-file-path {
  overflow-wrap: anywhere;
  color: var(--dsw-alias-label-primary, #ddd);
}

.dspw-change-file-old {
  overflow-wrap: anywhere;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11px;
  line-height: 16px;
}

.dspw-change-file-stats {
  display: flex;
  align-items: center;
  flex: none;
  gap: 8px;
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
}

.dspw-change-added {
  color: var(--dsw-alias-state-success-primary, #4fa56f);
}

.dspw-change-deleted {
  color: var(--dsw-alias-state-error-primary, #d05858);
}

.dspw-diff {
  min-width: 0;
  max-height: 60vh;
  overflow: auto;
  border: 1px solid var(--dsw-alias-border-l1, #34363b);
  border-radius: 8px;
  background: var(--dsw-alias-bg-base, #1e1f22);
  font-family: var(--ds-font-family-code, var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace));
  font-size: 12px;
  line-height: 18px;
}

.dspw-diff-hunk + .dspw-diff-hunk {
  border-top: 1px solid var(--dsw-alias-border-l1, #34363b);
}

.dspw-diff-hunk-head {
  padding: 3px 8px;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  background: var(--dsw-alias-bg-layer-2, #26282c);
  white-space: pre;
}

.dspw-diff-row {
  display: grid;
  grid-template-columns: 42px 42px 18px minmax(0, 1fr);
  min-width: 0;
}

.dspw-diff-row[data-kind="add"] {
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #4fa56f) 14%, transparent);
}

.dspw-diff-row[data-kind="del"] {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05858) 14%, transparent);
}

.dspw-diff-num {
  padding: 0 6px;
  color: var(--dsw-alias-label-secondary, #b6b8bb);
  font-size: 11px;
  text-align: right;
  user-select: none;
}

.dspw-diff-sign {
  text-align: center;
  user-select: none;
}

.dspw-diff-text {
  min-width: 0;
  padding-right: 10px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* ---------- narrow layouts ---------- */

@media (max-width: 1040px) {
  .dspw-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 720px) {
  .dspw-shell {
    padding: 14px 12px 40px;
  }

  .dspw-top {
    flex-direction: column;
    gap: 8px;
  }

  .dspw-repo-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .dspw-plan-head {
    display: none;
  }

  .dspw-plan-row {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .dspw-plan-repo {
    grid-column: 1 / -1;
  }

  .dspw-cell-label {
    display: block;
    margin-bottom: 2px;
  }
}
`;

// src/client/api.js
var BASE = "/dsh-pw-workspace/api";
async function call(path, init) {
  let response;
  try {
    response = await fetch(`${BASE}${path}`, init);
  } catch (error) {
    throw new Error(`\u65E0\u6CD5\u8FDE\u63A5 DSH Host\uFF1A${error instanceof Error ? error.message : String(error)}`);
  }
  const text = await response.text();
  let data = null;
  try {
    data = text === "" ? null : JSON.parse(text);
  } catch {
    data = null;
  }
  if (!response.ok) {
    const error = new Error(data?.error ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  if (data !== null && typeof data.error === "string") throw new Error(data.error);
  return data;
}
function getState(root) {
  return call(`/state?root=${encodeURIComponent(root)}`);
}
function createJob(root, payload) {
  return call("/create", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...payload, root })
  });
}
function getJob(id) {
  return call(`/job?id=${encodeURIComponent(id)}`);
}
function registerGroup(root, name) {
  return call("/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ root, name })
  });
}
function deleteWorkspace(root, target) {
  return call("/delete", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...target, root })
  });
}
function getGroupChanges(root, name) {
  const query = new URLSearchParams({ root, name });
  return call(`/changes?${query.toString()}`);
}
function getChangeDiff(root, name, repo, path, oldPath) {
  const query = new URLSearchParams({ root, name, repo, path });
  if (typeof oldPath === "string" && oldPath !== "") query.set("oldPath", oldPath);
  return call(`/changes/diff?${query.toString()}`);
}

// src/client/BranchCombobox.jsx
var import_react = __toESM(require("react"), 1);

// src/client/logic.js
function ymd(date) {
  return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
}
function renderTemplate(template, name, date = /* @__PURE__ */ new Date()) {
  return String(template).split("{name}").join(name).split("{date}").join(ymd(date));
}
function candidateBranches(repo) {
  return [.../* @__PURE__ */ new Set([...repo.localBranches ?? [], ...repo.remoteBranches ?? []])].sort(
    (a, b) => a.localeCompare(b)
  );
}
function isValidBranchName(value) {
  const name = String(value ?? "");
  if (name === "" || name === "@") return false;
  if (name.startsWith("-")) return false;
  if (/[\u0000-\u0020\u007f~^:?*\[\\]/.test(name)) return false;
  if (name.startsWith("/") || name.endsWith("/") || name.endsWith(".")) return false;
  if (name.includes("//") || name.includes("..") || name.includes("@{")) return false;
  if (name.endsWith(".lock")) return false;
  for (const component of name.split("/")) {
    if (component === "" || component.startsWith(".") || component.endsWith(".lock")) return false;
  }
  return true;
}
function branchExists(repo, branch) {
  return (repo.localBranches ?? []).includes(branch) || (repo.remoteBranches ?? []).includes(branch);
}
function sourceExists(repo, source) {
  const value = String(source ?? "").trim();
  if (value === "") return false;
  if (value.startsWith("origin/")) return (repo.remoteBranches ?? []).includes(value.slice("origin/".length));
  return (repo.localBranches ?? []).includes(value) || (repo.remoteBranches ?? []).includes(value);
}
function resolveSourceLabel(repo, source) {
  const value = String(source ?? "").trim();
  if (value === "") return null;
  if (value.startsWith("origin/")) {
    return (repo.remoteBranches ?? []).includes(value.slice("origin/".length)) ? value : null;
  }
  if ((repo.localBranches ?? []).includes(value)) return value;
  if ((repo.remoteBranches ?? []).includes(value)) return `origin/${value}`;
  return null;
}
function previewBranch(repo, branch, source) {
  const target = String(branch ?? "").trim();
  if (target === "") return { kind: "missingBranch" };
  if (!isValidBranchName(target)) return { kind: "invalidBranch", branch: target };
  const occupied = (repo.worktrees ?? []).find((worktree) => worktree.branch === target);
  if (occupied !== void 0) return { kind: "occupied", branch: target, path: occupied.path };
  if (branchExists(repo, target)) {
    return {
      kind: (repo.localBranches ?? []).includes(target) ? "checkout" : "checkoutRemote",
      branch: target
    };
  }
  const base = String(source ?? "").trim() || String(repo.defaultBase ?? "").trim();
  if (base === "" || !sourceExists(repo, base))
    return { kind: "missingBase", branch: target, base: base === "" ? "(\u672A\u8BBE\u7F6E)" : base };
  return { kind: "new", branch: target, base };
}
function previewHasError(preview) {
  return preview.kind === "missingBranch" || preview.kind === "invalidBranch" || preview.kind === "occupied" || preview.kind === "missingBase";
}
function commonBranches(repos) {
  if (!Array.isArray(repos) || repos.length === 0) return [];
  const [first, ...rest] = repos;
  const restSets = rest.map((repo) => new Set(candidateBranches(repo)));
  return candidateBranches(first).filter((branch) => restSets.every((set) => set.has(branch)));
}
function fuzzyBranchScore(branch, query) {
  const name = String(branch ?? "").toLowerCase();
  const needle = String(query ?? "").trim().toLowerCase();
  if (needle === "") return 0;
  if (name === needle) return 1e5;
  const at = name.indexOf(needle);
  if (at !== -1) {
    const boundary = at === 0 || /[\/._-]/.test(name[at - 1]);
    return 2e4 + (at === 0 ? 5e3 : boundary ? 2e3 : 0) - at * 20 - (name.length - needle.length);
  }
  let from = 0;
  let previous = -1;
  let first = -1;
  let streak = 0;
  let bonus = 0;
  for (const character of needle) {
    const found = name.indexOf(character, from);
    if (found === -1) return null;
    if (first === -1) first = found;
    if (found === previous + 1) {
      streak += 1;
      bonus += streak * 8;
    } else {
      streak = 0;
    }
    if (found === 0 || /[\/._-]/.test(name[found - 1])) bonus += 4;
    previous = found;
    from = found + 1;
  }
  return Math.max(1, 1e3 + bonus - (previous - first + 1 - [...needle].length));
}
function filterBranchCandidates(branches, query) {
  const unique = [...new Set((branches ?? []).map((branch) => String(branch)))];
  const tokens = String(query ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return unique;
  const ranked = [];
  unique.forEach((branch, index) => {
    let total = 0;
    for (const token of tokens) {
      const score = fuzzyBranchScore(branch, token);
      if (score === null) return;
      total += score;
    }
    ranked.push({ branch, index, score: total });
  });
  ranked.sort((left, right) => right.score - left.score || left.index - right.index);
  return ranked.map((entry) => entry.branch);
}
function changeDiffRows(hunk) {
  let oldLine = Number(hunk?.oldStart ?? 0);
  let newLine = Number(hunk?.newStart ?? 0);
  return (hunk?.lines ?? []).map((line) => {
    const sign = String(line)[0];
    const text = String(line).slice(1);
    if (sign === "+") {
      const row2 = { kind: "add", oldLine: null, newLine, sign, text };
      newLine += 1;
      return row2;
    }
    if (sign === "-") {
      const row2 = { kind: "del", oldLine, newLine: null, sign, text };
      oldLine += 1;
      return row2;
    }
    const row = { kind: "context", oldLine, newLine, sign: " ", text };
    oldLine += 1;
    newLine += 1;
    return row;
  });
}
function validateName(value) {
  const name = String(value ?? "").trim();
  if (name === "") return "empty";
  if (name.length > 60) return "tooLong";
  if (name.startsWith("-")) return "dash";
  if (/[\\/:*?"<>|\x00-\x1f]/.test(name)) return "characters";
  if (/^[.\s]/.test(name) || /[.\s]$/.test(name)) return "edges";
  return null;
}
function defaultBranchName(config, name) {
  if (!config || typeof config.branchTemplate !== "string") return "";
  if (String(name ?? "").trim() === "") return "";
  return renderTemplate(config.branchTemplate, String(name).trim());
}

// src/client/BranchCombobox.jsx
var import_jsx_runtime = require("react/jsx-runtime");
function optionElementId(listId, index) {
  return `${listId}-option-${index}`;
}
function BranchCombobox({
  id,
  value,
  onChange,
  options,
  placeholder = "",
  ariaLabel,
  ariaInvalid = false,
  ariaDescribedBy,
  t
}) {
  const [open, setOpen] = import_react.default.useState(false);
  const [query, setQuery] = import_react.default.useState("");
  const [activeIndex, setActiveIndex] = import_react.default.useState(-1);
  const comboRef = import_react.default.useRef(null);
  const inputRef = import_react.default.useRef(null);
  const listId = `${id}-listbox`;
  const allOptions = filterBranchCandidates(options, "");
  const filtered = open ? filterBranchCandidates(options, query) : [];
  const currentIndex = activeIndex >= 0 && activeIndex < filtered.length ? activeIndex : -1;
  const activeOption = currentIndex === -1 ? null : filtered[currentIndex];
  function closeList() {
    setOpen(false);
    setQuery("");
    setActiveIndex(-1);
  }
  function openAll() {
    setQuery("");
    setActiveIndex(-1);
    setOpen(true);
  }
  function chooseBranch(branch) {
    onChange(branch);
    closeList();
  }
  function handleInputChange(event) {
    const nextValue = event.target.value;
    onChange(nextValue);
    setQuery(nextValue);
    setOpen(true);
    setActiveIndex(filterBranchCandidates(options, nextValue).length > 0 ? 0 : -1);
  }
  function handleInputKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        setQuery("");
        setOpen(true);
        setActiveIndex(allOptions.length > 0 ? 0 : -1);
      } else if (filtered.length > 0) {
        setActiveIndex((currentIndex + 1) % filtered.length);
      }
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setQuery("");
        setOpen(true);
        setActiveIndex(allOptions.length > 0 ? allOptions.length - 1 : -1);
      } else if (filtered.length > 0) {
        setActiveIndex(currentIndex < 0 ? filtered.length - 1 : (currentIndex - 1 + filtered.length) % filtered.length);
      }
      return;
    }
    if (event.key === "Enter" && activeOption !== null) {
      event.preventDefault();
      chooseBranch(activeOption);
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      closeList();
    }
  }
  function handleToggle() {
    if (open) closeList();
    else {
      openAll();
      inputRef.current?.focus();
    }
  }
  function handleBlur(event) {
    const next = event.relatedTarget;
    if (next === null || !comboRef.current?.contains(next)) closeList();
  }
  import_react.default.useEffect(() => {
    if (!open) return void 0;
    function handleOutsideMouseDown(event) {
      if (comboRef.current !== null && !comboRef.current.contains(event.target)) closeList();
    }
    document.addEventListener("mousedown", handleOutsideMouseDown);
    return () => document.removeEventListener("mousedown", handleOutsideMouseDown);
  }, [open]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dspw-combo", ref: comboRef, onBlur: handleBlur, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "input",
      {
        ref: inputRef,
        id,
        className: "dspw-input dspw-combo-input",
        value,
        onChange: handleInputChange,
        onFocus: () => {
          if (!open) openAll();
        },
        onClick: () => {
          if (!open) openAll();
        },
        onKeyDown: handleInputKeyDown,
        placeholder,
        role: "combobox",
        "aria-autocomplete": "list",
        "aria-expanded": open,
        "aria-controls": open ? listId : void 0,
        "aria-activedescendant": open && currentIndex >= 0 ? optionElementId(listId, currentIndex) : void 0,
        "aria-label": ariaLabel,
        "aria-invalid": ariaInvalid,
        "aria-describedby": ariaDescribedBy,
        autoComplete: "off",
        spellCheck: false
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "button",
      {
        type: "button",
        className: "dspw-combo-toggle",
        "aria-label": t("branchShowOptions"),
        "aria-expanded": open,
        "aria-controls": open ? listId : void 0,
        onMouseDown: (event) => event.preventDefault(),
        onClick: handleToggle,
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "aria-hidden": "true", children: "\u25BE" })
      }
    ),
    open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dspw-combo-menu", children: [
      filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dspw-combo-empty", role: "status", children: t("branchNoMatches") }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { className: "dspw-combo-list", id: listId, role: "listbox", "aria-label": t("branchOptionsLabel"), children: filtered.map((branch, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "li",
        {
          id: optionElementId(listId, index),
          className: "dspw-combo-option",
          role: "option",
          "aria-selected": branch === value,
          "data-active": index === currentIndex ? "true" : "false",
          onMouseEnter: () => setActiveIndex(index),
          onMouseDown: (event) => event.preventDefault(),
          onClick: () => chooseBranch(branch),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dspw-combo-option-text dspw-mono", children: branch }),
            branch === value ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dspw-combo-check", "aria-hidden": "true", children: "\u2713" }) : null
          ]
        },
        branch
      )) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dspw-combo-foot", children: t("branchSearchHint") })
    ] }) : null
  ] });
}

// src/client/WorkspaceChangesDialog.jsx
var import_react2 = __toESM(require("react"), 1);
var import_jsx_runtime2 = require("react/jsx-runtime");
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
function ChangeDiffView({ diff, t }) {
  if (diff.kind === "binary") {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dspw-changes-state", children: t("changesDiffBinary") });
  }
  if (diff.kind === "oversized") {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dspw-changes-state", children: t("changesDiffOversized") });
  }
  if (diff.hunks.length === 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dspw-changes-state", children: t("changesNoDiff") });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dspw-diff", role: "region", "aria-label": t("changesDiffRegion", { path: diff.display }), children: [
    diff.coarse ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dspw-changes-state dspw-warn-hint", children: t("changesDiffCoarse") }) : null,
    diff.hunks.map((hunk, index) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "dspw-diff-hunk", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dspw-diff-hunk-head", children: `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@` }),
      changeDiffRows(hunk).map((row, rowIndex) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dspw-diff-row", "data-kind": row.kind, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-diff-num", children: row.oldLine ?? "" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-diff-num", children: row.newLine ?? "" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-diff-sign", children: row.sign }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-diff-text", children: row.text === "" ? " " : row.text })
      ] }, rowIndex))
    ] }, index))
  ] });
}
function WorkspaceChangesDialog({ root, groupName, onClose, t }) {
  const [data, setData] = import_react2.default.useState(null);
  const [loading, setLoading] = import_react2.default.useState(true);
  const [error, setError] = import_react2.default.useState(null);
  const [selected, setSelected] = import_react2.default.useState(null);
  const [diff, setDiff] = import_react2.default.useState(null);
  const [diffLoading, setDiffLoading] = import_react2.default.useState(false);
  const [diffError, setDiffError] = import_react2.default.useState(null);
  const summarySeq = import_react2.default.useRef(0);
  const diffSeq = import_react2.default.useRef(0);
  const closeRef = import_react2.default.useRef(null);
  const titleId = `dspw-changes-title-${import_react2.default.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const loadSummary = import_react2.default.useCallback(async () => {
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
  import_react2.default.useEffect(() => {
    void loadSummary();
    return () => {
      summarySeq.current += 1;
      diffSeq.current += 1;
    };
  }, [loadSummary]);
  import_react2.default.useEffect(() => {
    closeRef.current?.focus();
  }, []);
  import_react2.default.useEffect(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "div",
    {
      className: "dspw-modal-backdrop",
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) onClose();
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dspw-modal dspw-modal-wide", role: "dialog", "aria-modal": "true", "aria-labelledby": titleId, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("header", { className: "dspw-changes-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dspw-changes-head-copy", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h2", { className: "dspw-modal-title", id: titleId, children: t("changesTitle") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dspw-changes-subtitle dspw-mono", children: selected === null ? groupName : `${selected.repo} / ${selected.file.display}` })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dspw-changes-head-actions", children: [
            selected !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "dspw-btn dspw-btn-small", onClick: backToList, children: t("changesBack") }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                ref: closeRef,
                type: "button",
                className: "dspw-iconbtn",
                "aria-label": t("close"),
                onClick: onClose,
                children: "\xD7"
              }
            )
          ] })
        ] }),
        selected === null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dspw-hint", children: t("changesHint") }),
          error !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dspw-alert", role: "alert", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-alert-text", children: t("actionFailed", { message: error }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "dspw-btn", onClick: () => void loadSummary(), disabled: loading, children: t("retry") })
          ] }) : null,
          loading && data === null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dspw-changes-state", role: "status", children: t("changesLoading") }) : null,
          data !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dspw-changes-toolbar", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-changes-count", children: t("changesCount", { n: totalFiles }) }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "dspw-btn dspw-btn-small", onClick: () => void loadSummary(), disabled: loading, children: loading ? t("refreshing") : t("refresh") })
            ] }),
            repositories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dspw-changes-state", children: t("changesNoRepos") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dspw-changes-repos", children: repositories.map((repo) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "dspw-changes-repo", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("header", { className: "dspw-changes-repo-head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { className: "dspw-changes-repo-name dspw-mono", children: repo.name }),
                repo.error === null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-changes-repo-count", children: t("changesCount", { n: repo.files.length }) }) : null
              ] }),
              repo.error !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dspw-field-error", children: t("actionFailed", { message: repo.error }) }) : repo.files.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dspw-hint", children: t("changesRepoEmpty") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { className: "dspw-change-files", children: repo.files.map((file) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                "button",
                {
                  type: "button",
                  className: "dspw-change-file",
                  "aria-label": t("changesOpenFile", { repo: repo.name, path: file.display }),
                  onClick: () => void openFile(repo.name, file),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dspw-change-file-main", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-change-file-path dspw-mono", children: file.display }),
                      file.oldPath !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-change-file-old dspw-mono", children: t("changesRenamedFrom", { path: file.oldPath }) }) : null
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-change-file-stats", children: file.binary === true ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-changes-state", children: t("changesFileBinary") }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dspw-change-added", children: [
                        "+",
                        file.added
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dspw-change-deleted", children: [
                        "-",
                        file.deleted
                      ] })
                    ] }) })
                  ]
                }
              ) }, `${file.oldPath ?? ""}:${file.path}`)) })
            ] }, repo.name)) })
          ] }) : null
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          diffLoading ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "dspw-changes-state", role: "status", children: t("changesLoadingDiff") }) : null,
          diffError !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dspw-alert", role: "alert", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dspw-alert-text", children: t("actionFailed", { message: diffError }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                type: "button",
                className: "dspw-btn",
                onClick: () => void openFile(selected.repo, selected.file),
                disabled: diffLoading,
                children: t("retry")
              }
            )
          ] }) : null,
          diff !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ChangeDiffView, { diff, t }) : null
        ] })
      ] })
    }
  );
}

// src/client/page.jsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var NAME_ISSUE_KEYS = {
  empty: "nameEmpty",
  tooLong: "nameTooLong",
  dash: "nameDash",
  characters: "nameCharacters",
  edges: "nameEdges"
};
var PHASE_KEYS = {
  check: "phaseCheck",
  create: "phaseCreate",
  workspace: "phaseWorkspace"
};
var JOB_STORAGE_KEY = "dsh-pw-workspace:active-job";
var ROOT_STORAGE_KEY = "dsh-pw-workspace:root";
function readSavedJobId() {
  try {
    return window.localStorage.getItem(JOB_STORAGE_KEY);
  } catch {
    return null;
  }
}
function saveJobId(id) {
  try {
    if (id === null || id === void 0 || id === "") window.localStorage.removeItem(JOB_STORAGE_KEY);
    else window.localStorage.setItem(JOB_STORAGE_KEY, String(id));
  } catch {
  }
}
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
  }
}
function errorMessage2(error) {
  return error instanceof Error ? error.message : String(error);
}
function joinDisplayPath(base, name) {
  const separator = base.includes("\\") ? "\\" : "/";
  return `${base.replace(/[\\/]+$/, "")}${separator}${name}`;
}
function Segmented({ label, value, options, onChange, disabled }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-segmented-field", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-label", children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dspw-segmented", role: "group", "aria-label": label, children: options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "button",
      {
        type: "button",
        className: "dspw-seg",
        "aria-pressed": value === option.value,
        disabled: disabled === true,
        onClick: () => onChange(option.value),
        children: option.label
      },
      option.value
    )) })
  ] });
}
function PwWorkspacesPage({ ctx, t, initialData = null }) {
  const [root, setRoot] = import_react3.default.useState(() => initialData?.root ?? readSavedRoot());
  const [data, setData] = import_react3.default.useState(initialData);
  const [loading, setLoading] = import_react3.default.useState(initialData === null);
  const [loadError, setLoadError] = import_react3.default.useState(null);
  const [refreshing, setRefreshing] = import_react3.default.useState(false);
  const [pickingRoot, setPickingRoot] = import_react3.default.useState(false);
  const [name, setName] = import_react3.default.useState("");
  const [selected, setSelected] = import_react3.default.useState([]);
  const [branchMode, setBranchMode] = import_react3.default.useState("unified");
  const [unifiedBranch, setUnifiedBranch] = import_react3.default.useState("");
  const [perRepoBranch, setPerRepoBranch] = import_react3.default.useState({});
  const [sourceMode, setSourceMode] = import_react3.default.useState("perRepo");
  const [unifiedSource, setUnifiedSource] = import_react3.default.useState("");
  const [perRepoSource, setPerRepoSource] = import_react3.default.useState({});
  const [search, setSearch] = import_react3.default.useState("");
  const [job, setJob] = import_react3.default.useState(null);
  const [pollError, setPollError] = import_react3.default.useState(null);
  const [busy, setBusy] = import_react3.default.useState(false);
  const [submitError, setSubmitError] = import_react3.default.useState(null);
  const [notice, setNotice] = import_react3.default.useState(null);
  const [actionError, setActionError] = import_react3.default.useState(null);
  const [pendingAction, setPendingAction] = import_react3.default.useState("");
  const [deleteDialog, setDeleteDialog] = import_react3.default.useState(null);
  const [changesGroup, setChangesGroup] = import_react3.default.useState(null);
  const noticeRef = import_react3.default.useRef(null);
  const deleteCancelRef = import_react3.default.useRef(null);
  const uid = import_react3.default.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const reloadSeq = import_react3.default.useRef(0);
  const reload = import_react3.default.useCallback(async () => {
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
      if (seq === reloadSeq.current) throw error;
      return null;
    }
  }, [root]);
  import_react3.default.useEffect(() => {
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
    reload().catch((error) => {
      if (alive) setLoadError(errorMessage2(error));
    }).finally(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [reload, root]);
  const handleRefresh = import_react3.default.useCallback(async () => {
    setRefreshing(true);
    try {
      await reload();
    } catch (error) {
      setLoadError(errorMessage2(error));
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
      if (picked === null || picked === void 0 || picked === "") return;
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
      setActionError(t("actionFailed", { message: errorMessage2(error) }));
    } finally {
      setPickingRoot(false);
    }
  }
  const finishJob = import_react3.default.useCallback(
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
        workspaceId: result?.workspace?.workspaceId ?? null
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
        setLoadError(errorMessage2(error));
      }
    },
    [reload]
  );
  import_react3.default.useEffect(() => {
    if (job === null || job.state !== "running") return void 0;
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
          }
          return;
        }
        setPollError(t("pollRetry", { message: errorMessage2(error) }));
        setJob((previous) => previous !== null && previous.id === jobId ? { ...previous } : previous);
      }
    }, 500);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [job, reload, finishJob, t]);
  import_react3.default.useEffect(() => {
    const saved = readSavedJobId();
    if (saved === null || saved === "") return void 0;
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
              setLoadError(errorMessage2(error));
            }
          }
        }
      } catch (error) {
        if (!alive) return;
        if (error?.status === 404) {
          saveJobId(null);
          setSubmitError(t("jobLost"));
        } else {
          setPollError(t("pollRetry", { message: errorMessage2(error) }));
          setJob({ id: saved, state: "running", phase: "check", logs: "", error: null, result: null, plan: {} });
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [finishJob, reload, t]);
  import_react3.default.useEffect(() => {
    if (notice === null) return;
    const node = noticeRef.current;
    if (node !== null && typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [notice]);
  const deleteDialogOpen = deleteDialog !== null;
  import_react3.default.useEffect(() => {
    if (!deleteDialogOpen) return void 0;
    const previous = document.activeElement;
    deleteCancelRef.current?.focus();
    function handleDeleteDialogKeyDown(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setDeleteDialog((current) => current === null || current.pending ? current : null);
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
    ...new Set(selectedRepos.flatMap((repo) => candidateBranches(repo)))
  ].sort((left, right) => left.localeCompare(right));
  const unifiedSourceOptions = commonBranches(selectedRepos);
  const branchFor = (repo) => branchMode === "unified" ? effectiveUnifiedBranch : (perRepoBranch[repo.name] ?? "").trim();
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
    (item) => item.preview.kind === "checkout" || item.preview.kind === "checkoutRemote"
  ).length;
  const query = search.trim().toLowerCase();
  const visibleRepos = query === "" ? repos : repos.filter(
    (repo) => repo.name.toLowerCase().includes(query) || String(repo.currentBranch ?? "").toLowerCase().includes(query)
  );
  const jobRunning = job !== null && job.state === "running";
  const canCreate = data !== null && data.pwReady !== false && trimmedName !== "" && nameIssue === null && selectedRepos.length > 0 && previewErrors.length === 0;
  const submitDisabled = busy || jobRunning || !canCreate;
  const nameIssueText = trimmedName === "" || nameIssue === null ? "" : t(NAME_ISSUE_KEYS[nameIssue]);
  let submitHint = t("createHint");
  if (trimmedName === "") submitHint = t("fillName");
  else if (nameIssue !== null) submitHint = t(NAME_ISSUE_KEYS[nameIssue]);
  else if (selectedRepos.length === 0) submitHint = t("selectAtLeastOne");
  else if (previewErrors.length > 0) submitHint = t("fixPreview");
  function selectRepo(repo, checked) {
    setSelected(
      (previous) => checked ? previous.includes(repo.name) ? previous : [...previous, repo.name] : previous.filter((value) => value !== repo.name)
    );
    if (checked && branchMode === "perRepo" && (perRepoBranch[repo.name] ?? "").trim() === "") {
      setPerRepoBranch((previous) => ({ ...previous, [repo.name]: effectiveUnifiedBranch }));
    }
  }
  function selectVisible() {
    const names = visibleRepos.map((repo) => repo.name);
    setSelected((previous) => [.../* @__PURE__ */ new Set([...previous, ...names])]);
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
        for (const repo of selectedRepos) next[repo.name] = effectiveUnifiedBranch;
        return next;
      });
    } else {
      const candidate = selectedRepos.map((repo) => (perRepoBranch[repo.name] ?? "").trim()).find((value) => value !== "");
      if (candidate !== void 0) setUnifiedBranch(candidate);
    }
    setBranchMode(nextMode);
  }
  function changeSourceMode(nextMode) {
    if (nextMode === sourceMode) return;
    if (nextMode === "unified") {
      const first = selectedRepos[0];
      if (first !== void 0) {
        setUnifiedSource(
          (perRepoSource[first.name] ?? "").trim() || first.defaultBase || baseSourceFallback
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
        baseByRepo
      });
      saveJobId(created.id);
      setJob(created);
    } catch (error) {
      setSubmitError(errorMessage2(error));
      try {
        await reload();
      } catch {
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
      setActionError(t("actionFailed", { message: errorMessage2(error) }));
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
        workspaceId: result?.workspace?.workspaceId ?? null
      });
      await reload();
    } catch (error) {
      setActionError(t("actionFailed", { message: errorMessage2(error) }));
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
      error: null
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
      error: null
    });
  }
  function closeDeleteDialog() {
    setDeleteDialog((current) => current === null || current.pending ? current : null);
  }
  async function handleConfirmDelete() {
    if (deleteDialog === null || deleteDialog.pending || pendingAction !== "") return;
    const target = deleteDialog;
    setPendingAction("delete");
    setDeleteDialog({ ...target, pending: true, error: null });
    setActionError(null);
    try {
      const result = await deleteWorkspace(root, {
        ...target.groupName !== null ? { name: target.groupName } : {},
        ...target.workspaceId !== null ? { workspaceId: target.workspaceId } : {},
        force: target.force
      });
      setDeleteDialog(null);
      setNotice({
        kind: "deleted",
        name: result?.name ?? target.title,
        path: result?.path ?? target.path,
        workspaceId: null,
        removedWorktrees: result?.removedWorktrees === true,
        warning: typeof result?.warning === "string" ? result.warning : null
      });
      try {
        await reload();
      } catch (error) {
        setLoadError(errorMessage2(error));
      }
    } catch (error) {
      setDeleteDialog(
        (current) => current === null ? null : { ...current, pending: false, error: errorMessage2(error) }
      );
      try {
        await reload();
      } catch {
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
          base: resolveSourceLabel(item.repo, item.source) ?? preview.base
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
      deleteDialogDesc = deleteDialog.workspaceId !== null ? t("deletePwDesc", { name: deleteDialog.title }) : t("deletePwUnregisteredDesc", { name: deleteDialog.title });
    } else {
      deleteDialogDesc = t("deleteRegistrationDesc", { name: deleteDialog.title });
    }
  }
  if (root !== "" && data === null && loadError === null) {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-root", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("style", { "data-dsh-pw-workspace": true, children: styles_default }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dspw-center", children: t("loading") })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("style", { "data-dsh-pw-workspace": true, children: styles_default }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-shell", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("header", { className: "dspw-top", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-top-copy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h1", { className: "dspw-title", children: t("title") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-subtitle", children: t("subtitle") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-top-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "button",
            {
              type: "button",
              className: "dspw-btn",
              onClick: () => void handleRefresh(),
              disabled: root === "" || refreshing || loading,
              children: refreshing ? t("refreshing") : t("refresh")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "dspw-btn", onClick: () => ctx.layout.selectPanel(null), children: t("back") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-rootbar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-label", children: t("rootLabel") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-mono dspw-rootbar-path", children: root === "" ? t("rootNotChosen") : root }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-spacer" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "button",
          {
            type: "button",
            className: "dspw-btn",
            onClick: () => void handlePickRoot(),
            disabled: pickingRoot || jobRunning || busy,
            children: pickingRoot ? t("pickingRoot") : root === "" ? t("chooseRoot") : t("changeRoot")
          }
        )
      ] }),
      loadError !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-alert", "data-tone": "error", role: "alert", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-alert-text", children: t("loadFailed", { message: loadError }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "dspw-btn", onClick: () => void handleRefresh(), disabled: refreshing, children: t("retry") })
      ] }) : null,
      root === "" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "dspw-card", "aria-labelledby": `dspw-rootpick-title-${uid}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("header", { className: "dspw-card-head", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { id: `dspw-rootpick-title-${uid}`, className: "dspw-card-title", children: t("selectRootTitle") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-card-body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-hint", children: t("selectRootDescription") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "button",
            {
              type: "button",
              className: "dspw-btn dspw-btn-primary",
              onClick: () => void handlePickRoot(),
              disabled: pickingRoot,
              children: pickingRoot ? t("pickingRoot") : t("chooseRoot")
            }
          ) })
        ] })
      ] }) : null,
      data !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
        data.pwReady === false ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dspw-alert", "data-tone": "error", role: "alert", children: t("pwMissing", { path: data.pwScript }) }) : null,
        notice !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-notice", role: "status", ref: noticeRef, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-notice-copy", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-notice-title", children: notice.kind === "created" ? t("successCreated", { name: notice.name }) : notice.kind === "registered" ? t("registeredNotice", { name: notice.name }) : notice.removedWorktrees === true ? t("deletedPwNotice", { name: notice.name }) : t("deletedWorkspaceNotice", { name: notice.name }) }),
            notice.path !== "" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-notice-path dspw-mono", children: t("successPath", { path: notice.path }) }) : null,
            notice.warning ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-notice-path dspw-warn-hint", children: notice.warning }) : null
          ] }),
          notice.workspaceId !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "button",
            {
              type: "button",
              className: "dspw-btn dspw-btn-primary",
              onClick: () => void handleOpen(notice.workspaceId),
              children: t("openWorkspace")
            }
          ) : null,
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "button",
            {
              type: "button",
              className: "dspw-iconbtn",
              "aria-label": t("close"),
              onClick: () => setNotice(null),
              children: "\xD7"
            }
          )
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-grid", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "dspw-card", "aria-labelledby": `dspw-form-title-${uid}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("header", { className: "dspw-card-head", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { id: `dspw-form-title-${uid}`, className: "dspw-card-title", children: t("formTitle") }) }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-card-body", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("fieldset", { className: "dspw-fieldset", disabled: jobRunning || busy, children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-field", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("label", { className: "dspw-label", htmlFor: `dspw-name-${uid}`, children: t("nameLabel") }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "input",
                    {
                      id: `dspw-name-${uid}`,
                      className: "dspw-input dspw-input-wide",
                      value: name,
                      onChange: (event) => setName(event.target.value),
                      placeholder: t("namePlaceholder"),
                      autoComplete: "off",
                      spellCheck: false,
                      "aria-invalid": nameIssueText !== ""
                    }
                  ),
                  nameIssueText !== "" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-field-error", role: "alert", children: nameIssueText }) : null,
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-pathhint", children: trimmedName !== "" ? t("pathPreview", { path: joinDisplayPath(data.worktreeBase, trimmedName) }) : t("pathPreviewIdle") })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-section", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-section-head", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h3", { className: "dspw-section-title", children: t("repoSection") }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-count", children: t("repoSelected", { n: selectedRepos.length }) }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-spacer" }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "dspw-btn dspw-btn-quiet",
                        onClick: selectVisible,
                        disabled: visibleRepos.length === 0,
                        children: t("selectVisible")
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "dspw-btn dspw-btn-quiet",
                        onClick: clearSelection,
                        disabled: selected.length === 0,
                        children: t("clearSelection")
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "input",
                    {
                      className: "dspw-input dspw-search",
                      value: search,
                      onChange: (event) => setSearch(event.target.value),
                      placeholder: t("searchRepos"),
                      "aria-label": t("searchRepos"),
                      spellCheck: false
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dspw-repo-grid", role: "group", "aria-label": t("repoSection"), children: visibleRepos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-empty dspw-empty-full", children: repos.length === 0 ? t("repoNone") : t("repoNoneFound") }) : visibleRepos.map((repo) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                    "label",
                    {
                      className: "dspw-repo",
                      "data-checked": selected.includes(repo.name) ? "true" : "false",
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                          "input",
                          {
                            type: "checkbox",
                            className: "dspw-check",
                            checked: selected.includes(repo.name),
                            onChange: (event) => selectRepo(repo, event.target.checked)
                          }
                        ),
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "dspw-repo-main", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-repo-name dspw-mono", children: repo.name }),
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-repo-meta", children: repo.error !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-field-error", children: t("repoError", { message: repo.error }) }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
                            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-mono", children: repo.currentBranch ?? (repo.detached ? t("repoDetached") : "\u2014") }),
                            repo.dirty ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-tag", "data-tone": "warn", children: t("repoDirty") }) : null
                          ] }) })
                        ] })
                      ]
                    },
                    repo.name
                  )) })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-section", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h3", { className: "dspw-section-title", children: t("branchSection") }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-mode-row", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      Segmented,
                      {
                        label: t("branchModeLabel"),
                        value: branchMode,
                        onChange: changeBranchMode,
                        options: [
                          { value: "unified", label: t("branchUnified") },
                          { value: "perRepo", label: t("branchPerRepo") }
                        ]
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      Segmented,
                      {
                        label: t("sourceModeLabel"),
                        value: sourceMode,
                        onChange: changeSourceMode,
                        options: [
                          { value: "unified", label: t("sourceUnified") },
                          { value: "perRepo", label: t("sourcePerRepo") }
                        ]
                      }
                    )
                  ] }),
                  branchMode === "unified" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("label", { className: "dspw-label", htmlFor: `dspw-unified-branch-${uid}`, children: t("branchNameLabel") }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      BranchCombobox,
                      {
                        id: `dspw-unified-branch-${uid}`,
                        value: unifiedBranch,
                        onChange: setUnifiedBranch,
                        options: unifiedBranchOptions,
                        placeholder: templateBranch || t("branchPlaceholder"),
                        t
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-hint", children: t("branchHint") }),
                    trimmedName !== "" && unifiedBranch.trim() === "" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-hint", children: t("branchTemplateHint", { branch: templateBranch }) }) : null
                  ] }) : null,
                  sourceMode === "unified" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("label", { className: "dspw-label", htmlFor: `dspw-unified-source-${uid}`, children: t("sourceLabel") }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      BranchCombobox,
                      {
                        id: `dspw-unified-source-${uid}`,
                        value: unifiedSource,
                        onChange: setUnifiedSource,
                        options: unifiedSourceOptions,
                        placeholder: baseSourceFallback || t("sourcePlaceholder"),
                        t
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-hint", children: t("sourceHint") })
                  ] }) : null
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-section", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-section-head", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h3", { className: "dspw-section-title", children: t("previewTitle") }),
                    previews.length > 0 && previewErrors.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-count", children: t("planSummary", { createCount: newCount, checkoutCount }) }) : null
                  ] }),
                  previews.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-empty", children: t("previewEmpty") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-plan", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-plan-head", "aria-hidden": "true", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("previewRepo") }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("previewBranch") }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("previewSource") })
                    ] }),
                    previews.map((item, index) => {
                      const branchFieldId = `dspw-plan-branch-${uid}-${index}`;
                      const sourceFieldId = `dspw-plan-source-${uid}-${index}`;
                      const statusId = `dspw-plan-status-${uid}-${index}`;
                      const invalid = previewHasError(item.preview);
                      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-plan-row", "data-kind": item.preview.kind, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dspw-plan-repo dspw-mono", children: item.repo.name }),
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-plan-cell", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-cell-label", children: t("previewBranch") }),
                          branchMode === "perRepo" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                            BranchCombobox,
                            {
                              id: branchFieldId,
                              value: item.branch,
                              onChange: (nextValue) => setPerRepoBranch((previous) => ({
                                ...previous,
                                [item.repo.name]: nextValue
                              })),
                              options: candidateBranches(item.repo),
                              ariaLabel: `${t("branchNameLabel")}\uFF1A${item.repo.name}`,
                              ariaInvalid: invalid,
                              ariaDescribedBy: statusId,
                              placeholder: t("branchPlaceholder"),
                              t
                            }
                          ) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-mono dspw-readonly", children: item.branch || "\u2014" })
                        ] }),
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-plan-cell", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-cell-label", children: t("previewSource") }),
                          sourceMode === "perRepo" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                            BranchCombobox,
                            {
                              id: sourceFieldId,
                              value: perRepoSource[item.repo.name] ?? "",
                              onChange: (nextValue) => setPerRepoSource((previous) => ({
                                ...previous,
                                [item.repo.name]: nextValue
                              })),
                              options: candidateBranches(item.repo),
                              ariaLabel: `${t("sourceLabel")}\uFF1A${item.repo.name}`,
                              ariaInvalid: invalid,
                              ariaDescribedBy: statusId,
                              placeholder: item.repo.defaultBase || t("sourcePlaceholder"),
                              t
                            }
                          ) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-mono dspw-readonly", children: item.source })
                        ] }),
                        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-plan-status", id: statusId, children: previewMessage(item) })
                      ] }, item.repo.name);
                    })
                  ] }),
                  sourceMode === "perRepo" && branchMode === "unified" && previews.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-hint", children: t("sourceHint") }) : null
                ] })
              ] }),
              submitError !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dspw-alert", "data-tone": "error", role: "alert", children: submitError }) : null,
              job !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dspw-job", "data-state": job.state, role: "status", "aria-live": "polite", children: jobRunning ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-job-title", children: t("jobProgress", { name: job.plan?.name ?? "" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "div",
                  {
                    className: "dspw-progressbar",
                    role: "progressbar",
                    "aria-valuetext": t(PHASE_KEYS[job.phase] ?? "phaseCheck"),
                    children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dspw-progressbar-fill" })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-job-phase", children: t(PHASE_KEYS[job.phase] ?? "phaseCheck") }),
                pollError !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-poll-error", role: "status", children: pollError }) : null
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-job-title dspw-job-error", children: job.error ?? t("errorTitle") }),
                job.logs ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("details", { className: "dspw-logs", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("summary", { children: t("logs") }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("pre", { className: "dspw-pre", children: job.logs })
                ] }) : null
              ] }) }) : null,
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-submit", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "dspw-btn dspw-btn-primary dspw-btn-create",
                    disabled: submitDisabled,
                    onClick: () => void handleCreate(),
                    children: busy || jobRunning ? t("creating") : t("createButton", { n: selectedRepos.length })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-hint dspw-submit-hint", role: "status", "aria-live": "polite", children: submitHint })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "dspw-card", "aria-labelledby": `dspw-list-title-${uid}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("header", { className: "dspw-card-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { id: `dspw-list-title-${uid}`, className: "dspw-card-title", children: t("listTitle") }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-count", children: t("groupCount", { n: data.groups.length }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-card-body", children: [
              actionError !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dspw-alert", "data-tone": "error", role: "alert", children: actionError }) : null,
              data.groups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-empty", children: t("listEmpty") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dspw-groups", children: data.groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("article", { className: "dspw-group", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-group-head", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h3", { className: "dspw-group-title", children: group.name }),
                  group.workspace !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-tag", "data-tone": "ok", children: t("badgeRegistered") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-tag", children: t("badgeUnregistered") }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-spacer" }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-group-count", children: t("worktreeCount", { n: group.items.length }) })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-group-path dspw-mono", children: group.path }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("ul", { className: "dspw-group-items", children: group.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { className: "dspw-group-item", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-group-repo dspw-mono", children: item.repo }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-group-branch dspw-mono", children: item.branch }),
                  item.incomplete ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-tag", "data-tone": "warn", children: t("incomplete") }) : null
                ] }, `${item.repo}-${item.path}`)) }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-group-actions", children: [
                  group.items.some((item) => item.incomplete) ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-hint dspw-warn-hint", children: t("incompleteHint") }) : group.workspace !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "dspw-btn dspw-btn-primary",
                        onClick: () => void handleOpen(group.workspace.workspaceId),
                        children: t("openWorkspace")
                      }
                    ),
                    group.workspace.sessionCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-group-sessions", children: t("sessionCount", { n: group.workspace.sessionCount }) }) : null
                  ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dspw-btn",
                      disabled: pendingAction !== "",
                      onClick: () => void handleRegister(group.name, group.path),
                      children: pendingAction === `register:${group.name}` ? t("registering") : t("register")
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dspw-btn",
                      "data-changes-group": group.name,
                      disabled: pendingAction !== "" || busy || jobRunning,
                      onClick: () => setChangesGroup(group.name),
                      children: t("changesTitle")
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dspw-btn dspw-btn-danger",
                      "data-delete-group": group.name,
                      disabled: pendingAction !== "" || busy || jobRunning,
                      onClick: () => openGroupDelete(group),
                      children: t("deleteWorkspace")
                    }
                  )
                ] })
              ] }, group.name)) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("details", { className: "dspw-details", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("summary", { className: "dspw-details-summary", children: t("allWorkspaces", { n: data.workspaces.length }) }),
                data.workspaces.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-empty", children: t("allWorkspacesEmpty") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("ul", { className: "dspw-all", children: data.workspaces.map((workspace) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("li", { className: "dspw-all-item", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-all-copy", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-all-title", children: workspace.title }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-all-path dspw-mono", children: workspace.path }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-all-meta", children: t("sessionCount", { n: workspace.sessionCount }) })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dspw-btn dspw-btn-danger dspw-btn-small",
                      "data-delete-workspace": workspace.workspaceId,
                      "aria-label": t("deleteWorkspaceAria", { name: workspace.title }),
                      disabled: pendingAction !== "" || busy || jobRunning,
                      onClick: () => openWorkspaceDelete(workspace),
                      children: t("deleteWorkspace")
                    }
                  )
                ] }, workspace.workspaceId)) })
              ] })
            ] })
          ] })
        ] })
      ] }) : null
    ] }),
    changesGroup !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      WorkspaceChangesDialog,
      {
        root,
        groupName: changesGroup,
        onClose: () => setChangesGroup(null),
        t
      }
    ) : null,
    deleteDialog !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "div",
      {
        className: "dspw-modal-backdrop",
        onMouseDown: (event) => {
          if (event.target === event.currentTarget) closeDeleteDialog();
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
          "div",
          {
            className: "dspw-modal",
            role: "alertdialog",
            "aria-modal": "true",
            "aria-labelledby": `dspw-delete-title-${uid}`,
            "aria-describedby": `dspw-delete-desc-${uid}`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { className: "dspw-modal-title", id: `dspw-delete-title-${uid}`, children: t("deleteWorkspace") }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dspw-modal-desc", id: `dspw-delete-desc-${uid}`, children: deleteDialogDesc }),
              deleteDialog.groupName !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "dspw-modal-check", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "input",
                  {
                    type: "checkbox",
                    checked: deleteDialog.force,
                    disabled: deleteDialog.pending,
                    onChange: (event) => setDeleteDialog(
                      (current) => current === null ? null : { ...current, force: event.target.checked }
                    )
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: t("deleteForceLabel") })
              ] }) : null,
              deleteDialog.error !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dspw-alert", role: "alert", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dspw-alert-text", children: deleteDialog.error }) }) : null,
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dspw-modal-actions", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    ref: deleteCancelRef,
                    type: "button",
                    className: "dspw-btn",
                    disabled: deleteDialog.pending,
                    onClick: closeDeleteDialog,
                    children: t("cancel")
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "dspw-btn dspw-btn-danger-solid",
                    disabled: deleteDialog.pending,
                    onClick: () => void handleConfirmDelete(),
                    children: deleteDialog.pending ? t("deleting") : t("deleteConfirm")
                  }
                )
              ] })
            ]
          }
        )
      }
    ) : null
  ] });
}

// src/client/index.jsx
var import_jsx_runtime4 = require("react/jsx-runtime");
var NS = "dshPwWorkspace";
var PANEL_ID = "pw-workspaces";
var zh = {
  panel: "PW \u5DE5\u4F5C\u533A",
  title: "pw \u5DE5\u4F5C\u533A",
  subtitle: "\u4ECE\u591A\u4E2A\u4ED3\u5E93\u9009\u62E9\u5206\u652F\uFF0C\u4E00\u6B21\u751F\u6210 pw worktree \u7EC4\uFF0C\u5E76\u76F4\u63A5\u767B\u8BB0\u4E3A DSH \u5DE5\u4F5C\u533A\u3002",
  rootLine: "\u4ED3\u5E93\u6839\u76EE\u5F55\uFF1A{root}",
  rootLabel: "\u4ED3\u5E93\u6839\u76EE\u5F55",
  rootNotChosen: "\u5C1A\u672A\u9009\u62E9",
  chooseRoot: "\u9009\u62E9\u6839\u76EE\u5F55",
  changeRoot: "\u5207\u6362\u6839\u76EE\u5F55",
  pickingRoot: "\u6B63\u5728\u9009\u62E9\u2026",
  selectRootTitle: "\u9009\u62E9\u4ED3\u5E93\u6839\u76EE\u5F55",
  selectRootDescription: "\u9009\u62E9\u4E00\u4E2A\u5305\u542B\u591A\u4E2A git \u4ED3\u5E93\u7684\u6587\u4EF6\u5939\uFF08\u8BE5\u6587\u4EF6\u5939\u672C\u8EAB\u4E0D\u9700\u8981\u662F git \u4ED3\u5E93\uFF09\u3002\u63D2\u4EF6\u53EA\u4F1A\u626B\u63CF\u5B83\u4E0B\u9762\u4E00\u5C42\u7684\u4ED3\u5E93\u3002",
  refresh: "\u5237\u65B0",
  refreshing: "\u5237\u65B0\u4E2D\u2026",
  back: "\u8FD4\u56DE\u4F1A\u8BDD",
  loading: "\u52A0\u8F7D\u4E2D\u2026",
  loadFailed: "\u52A0\u8F7D\u5931\u8D25\uFF1A{message}",
  retry: "\u91CD\u8BD5",
  close: "\u5173\u95ED",
  actionFailed: "\u64CD\u4F5C\u5931\u8D25\uFF1A{message}",
  pwMissing: "\u627E\u4E0D\u5230 pw \u5165\u53E3\uFF1A{path}\u3002\u8BF7\u786E\u8BA4 .worktrees/pw.mjs \u5B58\u5728\u3002",
  formTitle: "\u65B0\u5EFA pw \u5DE5\u4F5C\u533A",
  nameLabel: "\u5DE5\u4F5C\u533A\u540D\u79F0",
  namePlaceholder: "\u4F8B\u5982 pay-review",
  pathPreview: "\u5C06\u521B\u5EFA\uFF1A{path}",
  pathPreviewIdle: "\u586B\u5199\u540D\u79F0\u540E\u663E\u793A\u5C06\u521B\u5EFA\u7684\u7EC4\u76EE\u5F55\u3002",
  nameEmpty: "\u8BF7\u586B\u5199\u5DE5\u4F5C\u533A\u540D\u79F0\u3002",
  nameTooLong: "\u540D\u79F0\u4E0D\u80FD\u8D85\u8FC7 60 \u4E2A\u5B57\u7B26\u3002",
  nameDash: "\u540D\u79F0\u4E0D\u80FD\u4EE5 - \u5F00\u5934\u3002",
  nameCharacters: '\u540D\u79F0\u4E0D\u80FD\u5305\u542B \\ / : * ? " < > | \u6216\u63A7\u5236\u5B57\u7B26\u3002',
  nameEdges: "\u540D\u79F0\u4E0D\u80FD\u4EE5\u70B9\u6216\u7A7A\u683C\u5F00\u5934\u6216\u7ED3\u5C3E\u3002",
  repoSection: "\u9009\u62E9\u4ED3\u5E93",
  repoSelected: "\u5DF2\u9009 {n} \u4E2A",
  selectVisible: "\u5168\u9009",
  clearSelection: "\u6E05\u7A7A",
  searchRepos: "\u641C\u7D22\u4ED3\u5E93\u6216\u5F53\u524D\u5206\u652F\u2026",
  repoNone: "\u6839\u76EE\u5F55\u4E0B\u6CA1\u6709\u53D1\u73B0 git \u4ED3\u5E93\u3002",
  repoNoneFound: "\u6CA1\u6709\u5339\u914D\u7684\u4ED3\u5E93\u3002",
  repoDirty: "\u6709\u6539\u52A8",
  repoDetached: "detached",
  repoError: "\u8BFB\u53D6\u5931\u8D25\uFF1A{message}",
  branchSection: "\u5206\u652F\u8BBE\u7F6E",
  branchModeLabel: "\u76EE\u6807\u5206\u652F\u540D",
  branchUnified: "\u7EDF\u4E00\u5206\u652F\u540D",
  branchPerRepo: "\u9010\u4ED3\u586B\u5199",
  branchNameLabel: "\u5206\u652F\u540D",
  branchPlaceholder: "\u4F8B\u5982 feature/xxx",
  branchShowOptions: "\u663E\u793A\u5206\u652F\u5019\u9009",
  branchOptionsLabel: "\u5206\u652F\u5019\u9009",
  branchSearchHint: "\u8F93\u5165\u53EF\u6A21\u7CCA\u641C\u7D22\uFF0C\u6216\u76F4\u63A5\u4F7F\u7528\u65B0\u5206\u652F\u540D\u3002",
  branchNoMatches: "\u6CA1\u6709\u5339\u914D\u7684\u5206\u652F\uFF0C\u53EF\u76F4\u63A5\u4F7F\u7528\u8F93\u5165\u7684\u540D\u79F0\u3002",
  branchHint: "\u70B9\u51FB\u4E0B\u62C9\u9009\u62E9\uFF0C\u6216\u8F93\u5165\u5206\u652F\u540D\u8FDB\u884C\u6A21\u7CCA\u641C\u7D22\u3002\u76EE\u6807\u5206\u652F\u5DF2\u5B58\u5728\u5C31\u76F4\u63A5\u68C0\u51FA\uFF1B\u4E0D\u5B58\u5728\u5C31\u4ECE\u6E90\u5206\u652F\u65B0\u5EFA\u3002",
  branchTemplateHint: "\u7559\u7A7A\u5C06\u6309\u6A21\u677F\u751F\u6210\uFF1A{branch}",
  sourceModeLabel: "\u6E90\u5206\u652F",
  sourceUnified: "\u7EDF\u4E00\u6E90\u5206\u652F",
  sourcePerRepo: "\u9010\u4ED3\u586B\u5199",
  sourceLabel: "\u6E90\u5206\u652F",
  sourcePlaceholder: "\u4F8B\u5982 master \u6216 origin/master",
  sourceHint: "\u70B9\u51FB\u4E0B\u62C9\u9009\u62E9\uFF0C\u6216\u8F93\u5165\u5206\u652F\u540D\u8FDB\u884C\u6A21\u7CCA\u641C\u7D22\u3002\u53EA\u5728\u76EE\u6807\u5206\u652F\u4E0D\u5B58\u5728\u3001\u9700\u8981\u65B0\u5EFA\u65F6\u4F7F\u7528\uFF1B\u7559\u7A7A\u4F7F\u7528\u9ED8\u8BA4\u6E90\u5206\u652F\uFF0C\u6309\u672C\u5730\u4F18\u5148\u3001\u5426\u5219 origin \u540C\u540D\u5206\u652F\u89E3\u6790\u3002",
  previewTitle: "\u521B\u5EFA\u9884\u89C8",
  previewEmpty: "\u9009\u62E9\u4ED3\u5E93\u540E\u5728\u8FD9\u91CC\u9884\u89C8\u6BCF\u4E2A\u4ED3\u5E93\u7684\u8BA1\u5212\u3002",
  previewRepo: "\u4ED3\u5E93",
  previewBranch: "\u76EE\u6807\u5206\u652F",
  previewSource: "\u6E90\u5206\u652F",
  planNew: "\u5C06\u65B0\u5EFA {branch} \u2190 {base}",
  planCheckout: "\u5C06\u68C0\u51FA\u73B0\u6709\u5206\u652F {branch}",
  planCheckoutRemote: "\u5C06\u4ECE origin/{branch} \u521B\u5EFA\u5E76\u68C0\u51FA\u672C\u5730\u5206\u652F",
  planOccupied: "\u5206\u652F {branch} \u5DF2\u5728 {path} \u68C0\u51FA\uFF0C\u6362\u4E2A\u65B0\u5206\u652F\u540D",
  planMissingBranch: "\u8BF7\u586B\u5199\u76EE\u6807\u5206\u652F\u540D",
  planMissingBase: "\u6E90\u5206\u652F {base} \u4E0D\u5B58\u5728",
  planInvalidBranch: "{branch} \u4E0D\u662F\u5408\u6CD5\u7684 Git \u5206\u652F\u540D",
  planSummary: "\u65B0\u5EFA {createCount} \u4E2A\uFF0C\u68C0\u51FA {checkoutCount} \u4E2A",
  createButton: "\u521B\u5EFA {n} \u4E2A worktree \u5E76\u767B\u8BB0\u5DE5\u4F5C\u533A",
  creating: "\u6B63\u5728\u521B\u5EFA\u2026",
  createHint: "\u521B\u5EFA\u524D pw \u4F1A\u518D\u505A\u4E00\u6B21\u5B8C\u6574\u6821\u9A8C\uFF1B\u4E0D\u4F1A\u6539\u52A8\u5DE5\u4F5C\u533A\u91CC\u7684\u5DF2\u6709\u4ED3\u5E93\u3002",
  fillName: "\u8BF7\u586B\u5199\u5DE5\u4F5C\u533A\u540D\u79F0\u3002",
  selectAtLeastOne: "\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u4E2A\u4ED3\u5E93\u3002",
  fixPreview: "\u8BF7\u5148\u4FEE\u6B63\u9884\u89C8\u91CC\u7684\u9519\u8BEF\u3002",
  jobProgress: "\u6B63\u5728\u521B\u5EFA {name}",
  phaseCheck: "\u2460 \u6821\u9A8C\u5206\u652F\u4E0E\u4ED3\u5E93\uFF08pw add --dry-run\uFF09",
  phaseCreate: "\u2461 \u521B\u5EFA worktree\uFF08pw add\uFF09",
  phaseWorkspace: "\u2462 \u767B\u8BB0\u4E3A DSH \u5DE5\u4F5C\u533A",
  logs: "\u67E5\u770B\u65E5\u5FD7",
  errorTitle: "\u521B\u5EFA\u5931\u8D25",
  pollRetry: "\u6682\u65F6\u65E0\u6CD5\u83B7\u53D6\u8FDB\u5EA6\uFF08{message}\uFF09\uFF0C\u521B\u5EFA\u4EFB\u52A1\u53EF\u80FD\u4ECD\u5728\u8FD0\u884C\uFF1B\u6B63\u5728\u91CD\u8BD5\u2026",
  jobLost: "\u521B\u5EFA\u4EFB\u52A1\u7684\u72B6\u6001\u5DF2\u8FC7\u671F\uFF08\u53EF\u80FD\u56E0 Host \u91CD\u542F\uFF09\u3002\u8BF7\u67E5\u770B\u5DE5\u4F5C\u533A\u5217\u8868\u786E\u8BA4\u662F\u5426\u5DF2\u521B\u5EFA\u3002",
  successCreated: "\u5DF2\u521B\u5EFA pw \u5DE5\u4F5C\u533A\uFF1A{name}",
  successPath: "\u8DEF\u5F84\uFF1A{path}",
  openWorkspace: "\u6253\u5F00\u5E76\u65B0\u5EFA\u4F1A\u8BDD",
  registeredNotice: "\u5DF2\u5C06 {name} \u767B\u8BB0\u4E3A DSH \u5DE5\u4F5C\u533A",
  listTitle: "\u5F53\u524D pw \u5DE5\u4F5C\u533A",
  groupCount: "{n} \u4E2A\u7EC4",
  listEmpty: "\u8FD8\u6CA1\u6709 pw \u5DE5\u4F5C\u533A\u3002\u5728\u521B\u5EFA\u533A\u9009\u62E9\u4ED3\u5E93\u521B\u5EFA\u7B2C\u4E00\u4E2A\u3002",
  badgeRegistered: "\u5DF2\u767B\u8BB0 DSH \u5DE5\u4F5C\u533A",
  badgeUnregistered: "\u672A\u767B\u8BB0",
  incomplete: "\u521D\u59CB\u5316\u672A\u5B8C\u6210",
  incompleteHint: "\u8BE5\u7EC4\u6709 worktree \u521D\u59CB\u5316\u672A\u5B8C\u6210\uFF0C\u8BF7\u5148\u6267\u884C pw remove <\u7EC4\u540D> \u6E05\u7406\u540E\u91CD\u5EFA\uFF1B\u6682\u4E0D\u80FD\u767B\u8BB0\u6216\u6253\u5F00\u3002",
  worktreeCount: "{n} \u4E2A worktree",
  sessionCount: "{n} \u4E2A\u4F1A\u8BDD",
  register: "\u767B\u8BB0\u4E3A DSH \u5DE5\u4F5C\u533A",
  registering: "\u767B\u8BB0\u4E2D\u2026",
  allWorkspaces: "\u5168\u90E8 DSH \u5DE5\u4F5C\u533A\uFF08{n}\uFF09",
  allWorkspacesEmpty: "\u8FD8\u6CA1\u6709 DSH \u5DE5\u4F5C\u533A\u3002",
  deleteWorkspace: "\u5220\u9664\u5DE5\u4F5C\u533A",
  deleteWorkspaceAria: "\u5220\u9664\u5DE5\u4F5C\u533A\uFF1A{name}",
  deletePwDesc: "\u5C06\u79FB\u9664\u5DE5\u4F5C\u533A\u201C{name}\u201D\u7684 DSH \u767B\u8BB0\uFF0C\u5E76\u8C03\u7528 pw remove \u5220\u9664\u8BE5\u7EC4\u7684 worktree \u76EE\u5F55\u3002\u672A\u63D0\u4EA4\u7684\u6539\u52A8\u4F1A\u4E22\u5931\uFF1B\u5206\u652F\u548C\u4F1A\u8BDD\u8BB0\u5F55\u4F1A\u4FDD\u7559\u3002",
  deletePwUnregisteredDesc: "pw \u7EC4\u201C{name}\u201D\u5C1A\u672A\u767B\u8BB0\u4E3A DSH \u5DE5\u4F5C\u533A\u3002\u5C06\u8C03\u7528 pw remove \u5220\u9664\u8BE5\u7EC4\u7684 worktree \u76EE\u5F55\uFF1B\u672A\u63D0\u4EA4\u7684\u6539\u52A8\u4F1A\u4E22\u5931\uFF0C\u5206\u652F\u548C\u4F1A\u8BDD\u8BB0\u5F55\u4F1A\u4FDD\u7559\u3002",
  deleteRegistrationDesc: "\u5C06\u628A\u201C{name}\u201D\u4ECE DSH \u5DE5\u4F5C\u533A\u5217\u8868\u79FB\u9664\u3002\u76EE\u5F55\u3001worktree\u3001\u5206\u652F\u548C\u4F1A\u8BDD\u8BB0\u5F55\u4F1A\u4FDD\u7559\uFF0C\u539F\u4F1A\u8BDD\u4F1A\u663E\u793A\u5728\u201C\u672A\u5206\u7EC4\u201D\u4E0B\u3002",
  deleteForceLabel: "\u5F3A\u5236\u5220\u9664 worktree\uFF08\u4E22\u5F03\u5176\u4E2D\u672A\u63D0\u4EA4\u7684\u6539\u52A8\uFF09",
  deleteConfirm: "\u786E\u8BA4\u5220\u9664",
  cancel: "\u53D6\u6D88",
  deleting: "\u6B63\u5728\u5220\u9664\u2026",
  deletedPwNotice: "\u5DF2\u5220\u9664 pw \u5DE5\u4F5C\u533A\u201C{name}\u201D\u53CA worktree \u76EE\u5F55",
  deletedWorkspaceNotice: "\u5DF2\u79FB\u9664 DSH \u5DE5\u4F5C\u533A\u201C{name}\u201D",
  changesTitle: "\u53D8\u66F4\u6587\u4EF6",
  changesBack: "\u8FD4\u56DE\u53D8\u66F4\u5217\u8868",
  changesHint: "\u6309\u4ED3\u5E93\u5C55\u793A worktree \u76F8\u5BF9 HEAD \u7684\u672A\u63D0\u4EA4\u53D8\u66F4\uFF08\u542B\u6682\u5B58\u3001\u672A\u6682\u5B58\u548C\u672A\u8DDF\u8E2A\u6587\u4EF6\uFF09\u3002",
  changesLoading: "\u6B63\u5728\u8BFB\u53D6\u53D8\u66F4\u6587\u4EF6\u2026",
  changesLoadingDiff: "\u6B63\u5728\u52A0\u8F7D\u6587\u4EF6\u5DEE\u5F02\u2026",
  changesCount: "\u5171 {n} \u4E2A\u6587\u4EF6",
  changesNoRepos: "\u8BE5\u7EC4\u4E0B\u6CA1\u6709\u53EF\u8BFB\u53D6\u7684\u4ED3\u5E93\u3002",
  changesRepoEmpty: "\u8BE5\u4ED3\u5E93\u6CA1\u6709\u672A\u63D0\u4EA4\u7684\u53D8\u66F4\u3002",
  changesFileBinary: "\u4E8C\u8FDB\u5236",
  changesOpenFile: "\u67E5\u770B {repo} \u7684\u53D8\u66F4\uFF1A{path}",
  changesRenamedFrom: "\u539F\u8DEF\u5F84\uFF1A{path}",
  changesDiffBinary: "\u4E8C\u8FDB\u5236\u6587\u4EF6\uFF0C\u65E0\u6CD5\u663E\u793A\u6587\u672C\u5DEE\u5F02\u3002",
  changesDiffOversized: "\u6587\u4EF6\u8FC7\u5927\uFF0C\u65E0\u6CD5\u663E\u793A\u5DEE\u5F02\uFF08\u8D85\u8FC7 2 MB\uFF09\u3002",
  changesNoDiff: "\u6CA1\u6709\u53EF\u663E\u793A\u7684\u5DEE\u5F02\u3002",
  changesDiffCoarse: "\u5DEE\u5F02\u8F83\u5927\uFF0C\u5DF2\u9000\u5316\u4E3A\u6574\u6587\u4EF6\u5BF9\u6BD4\u3002",
  changesDiffRegion: "\u6587\u4EF6\u5DEE\u5F02\uFF1A{path}"
};
var en = {
  panel: "PW workspaces",
  title: "pw workspaces",
  subtitle: "Pick branches across repositories, create a pw worktree group in one go, and register it as a DSH workspace.",
  rootLine: "Repository root: {root}",
  rootLabel: "Repository root",
  rootNotChosen: "Not selected",
  chooseRoot: "Choose root folder",
  changeRoot: "Change root folder",
  pickingRoot: "Choosing\u2026",
  selectRootTitle: "Choose a repository root",
  selectRootDescription: "Pick a folder that contains multiple git repositories (the folder itself does not need to be a git repository). Only repositories directly under it are discovered.",
  refresh: "Refresh",
  refreshing: "Refreshing\u2026",
  back: "Back to conversation",
  loading: "Loading\u2026",
  loadFailed: "Load failed: {message}",
  retry: "Retry",
  close: "Close",
  actionFailed: "Action failed: {message}",
  pwMissing: "pw entry not found: {path}. Make sure .worktrees/pw.mjs exists.",
  formTitle: "New pw workspace",
  nameLabel: "Workspace name",
  namePlaceholder: "e.g. pay-review",
  pathPreview: "Will create: {path}",
  pathPreviewIdle: "Enter a name to preview the group folder.",
  nameEmpty: "Enter a workspace name.",
  nameTooLong: "Name must be at most 60 characters.",
  nameDash: "Name cannot start with a dash.",
  nameCharacters: 'Name cannot contain \\ / : * ? " < > | or control characters.',
  nameEdges: "Name cannot start or end with a dot or whitespace.",
  repoSection: "Repositories",
  repoSelected: "{n} selected",
  selectVisible: "Select all",
  clearSelection: "Clear",
  searchRepos: "Search repositories or current branch\u2026",
  repoNone: "No git repositories found under the root.",
  repoNoneFound: "No matching repositories.",
  repoDirty: "dirty",
  repoDetached: "detached",
  repoError: "Read failed: {message}",
  branchSection: "Branches",
  branchModeLabel: "Target branch",
  branchUnified: "One for all",
  branchPerRepo: "Per repo",
  branchNameLabel: "Branch name",
  branchPlaceholder: "e.g. feature/xxx",
  branchShowOptions: "Show branch options",
  branchOptionsLabel: "Branch options",
  branchSearchHint: "Type to fuzzy-search, or use a new branch name.",
  branchNoMatches: "No matching branches. You can use the name you typed.",
  branchHint: "Open the dropdown or type to fuzzy-search a branch name. An existing target branch is checked out directly; a missing one is created from the source branch.",
  branchTemplateHint: "Leave blank to use the template: {branch}",
  sourceModeLabel: "Source branch",
  sourceUnified: "One for all",
  sourcePerRepo: "Per repo",
  sourceLabel: "Source branch",
  sourcePlaceholder: "e.g. master or origin/master",
  sourceHint: "Open the dropdown or type to fuzzy-search a branch name. Only used when the target branch is new. Leave blank to use the default source branch; bare names resolve locally first, then from origin.",
  previewTitle: "Preview",
  previewEmpty: "Select repositories to preview each repo's plan here.",
  previewRepo: "Repository",
  previewBranch: "Target branch",
  previewSource: "Source branch",
  planNew: "Create {branch} \u2190 {base}",
  planCheckout: "Check out existing branch {branch}",
  planCheckoutRemote: "Create and check out local branch from origin/{branch}",
  planOccupied: "Branch {branch} is already checked out at {path}; choose another name",
  planMissingBranch: "Enter a target branch name",
  planMissingBase: "Source branch {base} does not exist",
  planInvalidBranch: "{branch} is not a valid Git branch name",
  planSummary: "{createCount} new, {checkoutCount} checked out",
  createButton: "Create {n} worktrees and register workspace",
  creating: "Creating\u2026",
  createHint: "pw validates the whole plan again before creating anything; source repositories stay untouched.",
  fillName: "Enter a workspace name.",
  selectAtLeastOne: "Select at least one repository.",
  fixPreview: "Fix the errors in the preview first.",
  jobProgress: "Creating {name}",
  phaseCheck: "1 \xB7 Validate repos and branches (pw add --dry-run)",
  phaseCreate: "2 \xB7 Create worktrees (pw add)",
  phaseWorkspace: "3 \xB7 Register the DSH workspace",
  logs: "Show log",
  errorTitle: "Creation failed",
  pollRetry: "Cannot read progress right now ({message}); the create job may still be running \u2014 retrying\u2026",
  jobLost: "The create job state has expired (possibly after a Host restart). Check the workspace list for the result.",
  successCreated: "Created pw workspace: {name}",
  successPath: "Path: {path}",
  openWorkspace: "Open and start a session",
  registeredNotice: "Registered {name} as a DSH workspace",
  listTitle: "Current pw workspaces",
  groupCount: "{n} groups",
  listEmpty: "No pw workspaces yet. Pick repositories in the creation area to create the first one.",
  badgeRegistered: "Registered as DSH workspace",
  badgeUnregistered: "Not registered",
  incomplete: "Init incomplete",
  incompleteHint: "A worktree in this group did not finish initializing. Run pw remove <name> and recreate it first; it cannot be registered or opened yet.",
  worktreeCount: "{n} worktrees",
  sessionCount: "{n} sessions",
  register: "Register as DSH workspace",
  registering: "Registering\u2026",
  allWorkspaces: "All DSH workspaces ({n})",
  allWorkspacesEmpty: "No DSH workspaces yet.",
  deleteWorkspace: "Delete workspace",
  deleteWorkspaceAria: "Delete workspace: {name}",
  deletePwDesc: "This removes the DSH registration for \u201C{name}\u201D and calls pw remove to delete this group's worktree directories. Uncommitted changes in those worktrees will be lost; branches and session logs will be kept.",
  deletePwUnregisteredDesc: "pw group \u201C{name}\u201D is not registered as a DSH workspace yet. pw remove will delete its worktree directories; uncommitted changes will be lost, while branches and session logs will be kept.",
  deleteRegistrationDesc: "This removes \u201C{name}\u201D from the DSH workspace list. Directories, worktrees, branches, and session logs will be kept; its sessions will appear under Ungrouped.",
  deleteForceLabel: "Force delete worktrees (discard uncommitted changes inside them)",
  deleteConfirm: "Delete",
  cancel: "Cancel",
  deleting: "Deleting\u2026",
  deletedPwNotice: "Deleted pw workspace \u201C{name}\u201D and its worktree directories",
  deletedWorkspaceNotice: "Removed DSH workspace \u201C{name}\u201D",
  changesTitle: "Changed files",
  changesBack: "Back to changed files",
  changesHint: "Grouped by repository, showing uncommitted worktree changes against HEAD (staged, unstaged, and untracked files).",
  changesLoading: "Loading changed files\u2026",
  changesLoadingDiff: "Loading file diff\u2026",
  changesCount: "{n} files",
  changesNoRepos: "No repositories found in this group.",
  changesRepoEmpty: "No uncommitted changes in this repository.",
  changesFileBinary: "binary",
  changesOpenFile: "View changes in {repo}: {path}",
  changesRenamedFrom: "Previous path: {path}",
  changesDiffBinary: "Binary file \u2014 text diff is unavailable.",
  changesDiffOversized: "File is too large to diff (over 2 MB).",
  changesNoDiff: "No differences to show.",
  changesDiffCoarse: "The diff was too large and degraded to a whole-file comparison.",
  changesDiffRegion: "File diff: {path}"
};
function PwGlyph(props) {
  const size = props?.size ?? 18;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 36 36",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2.2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      className: props?.className,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M8 8v20" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M8 8h9" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M8 18h9" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M8 28h9" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "17", y: "4.5", width: "13.5", height: "7", rx: "2.2" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "17", y: "14.5", width: "13.5", height: "7", rx: "2.2" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "17", y: "24.5", width: "13.5", height: "7", rx: "2.2" })
      ]
    }
  );
}
var inject = ["slots", "locale", "layout", "uiWorkspace"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-pw-workspace: dictionaries");
  const t = ctx.locale.bind(NS);
  const makePage = () => {
    function PwPage() {
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(PwWorkspacesPage, { ctx, t });
    }
    return PwPage;
  };
  ctx.slots.inject(
    "main",
    () => ctx.slots.register({ name: "main", key: PANEL_ID, locale: NS }, makePage())
  );
  ctx.slots.inject(
    "sidebar.panellist",
    () => ctx.slots.register(
      { name: "sidebar.panellist", id: PANEL_ID, order: 13, label: () => t("panel"), locale: NS },
      PwGlyph
    )
  );
}
    return module.exports;
  },
});
