import { basicSetup, EditorView } from 'codemirror';
import { EditorState, Compartment } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { defaultKeymap, historyKeymap, indentWithTab } from '@codemirror/commands';
import { java } from '@codemirror/lang-java';
import { setDiagnostics } from '@codemirror/lint';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';

// ── Frosted Obsidian & Overworld Stone Editor Themes ─────────────────────────────

const darkHighlight = HighlightStyle.define([
  { tag: t.keyword, color: '#4ADE80', fontWeight: '600' },
  { tag: t.definitionKeyword, color: '#4ADE80', fontWeight: '600' },
  { tag: t.modifier, color: '#F59E0B' },
  { tag: t.typeName, color: '#38BDF8', fontWeight: '600' },
  { tag: t.standard(t.typeName), color: '#38BDF8' },
  { tag: t.string, color: '#34D399' },
  { tag: t.special(t.string), color: '#6EE7B7' },
  { tag: t.number, color: '#FBBF24' },
  { tag: t.bool, color: '#FB7185', fontWeight: '600' },
  { tag: t.null, color: '#FB7185' },
  { tag: t.comment, color: '#64748B', fontStyle: 'italic' },
  { tag: t.variableName, color: '#E2E8F0' },
  { tag: t.function(t.variableName), color: '#C084FC' },
  { tag: t.definition(t.variableName), color: '#F8FAFC', fontWeight: '600' },
  { tag: t.operator, color: '#7DD3FC' },
  { tag: t.punctuation, color: '#94A3B8' }
]);

const lightHighlight = HighlightStyle.define([
  { tag: t.keyword, color: '#15803D', fontWeight: '600' },
  { tag: t.definitionKeyword, color: '#15803D', fontWeight: '600' },
  { tag: t.modifier, color: '#B45309' },
  { tag: t.typeName, color: '#0369A1', fontWeight: '600' },
  { tag: t.standard(t.typeName), color: '#0369A1' },
  { tag: t.string, color: '#047857' },
  { tag: t.special(t.string), color: '#059669' },
  { tag: t.number, color: '#C2410C' },
  { tag: t.bool, color: '#BE123C', fontWeight: '600' },
  { tag: t.null, color: '#BE123C' },
  { tag: t.comment, color: '#78716C', fontStyle: 'italic' },
  { tag: t.variableName, color: '#1C1917' },
  { tag: t.function(t.variableName), color: '#6D28D9' },
  { tag: t.definition(t.variableName), color: '#0C0A09', fontWeight: '600' },
  { tag: t.operator, color: '#0284C7' },
  { tag: t.punctuation, color: '#57534E' }
]);

const darkEditorTheme = EditorView.theme({
  '&': {
    backgroundColor: '#0E1216',
    color: '#F1F5F9',
    fontSize: '14px',
    fontFamily: '"JetBrains Mono", "SF Mono", monospace',
    height: '100%',
    borderRadius: '0'
  },
  '.cm-content': {
    caretColor: '#4ADE80',
    fontFamily: '"JetBrains Mono", "SF Mono", monospace',
    lineHeight: '1.65',
    padding: '12px 0'
  },
  '&.cm-focused .cm-cursor': {
    borderLeftColor: '#4ADE80',
    borderLeftWidth: '2px'
  },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
    backgroundColor: 'rgba(34, 197, 94, 0.24) !important'
  },
  '.cm-gutters': {
    backgroundColor: '#0B0E12',
    color: '#475569',
    border: 'none',
    borderRight: '1px solid rgba(255, 255, 255, 0.08)',
    fontFamily: '"JetBrains Mono", monospace',
    fontSize: '12.5px',
    paddingRight: '8px'
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    color: '#4ADE80',
    fontWeight: '600'
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(255, 255, 255, 0.03)'
  },
  '.cm-matchingBracket': {
    backgroundColor: 'rgba(56, 189, 248, 0.24)',
    color: '#7DD3FC !important',
    outline: '1px solid rgba(56, 189, 248, 0.6)'
  },
  '.cm-nonmatchingBracket': {
    backgroundColor: 'rgba(239, 68, 68, 0.28)',
    color: '#FCA5A5 !important'
  },
  '.cm-scroller': {
    overflow: 'auto',
    fontFamily: '"JetBrains Mono", "SF Mono", monospace'
  }
}, { dark: true });

const lightEditorTheme = EditorView.theme({
  '&': {
    backgroundColor: '#FCFBF8',
    color: '#1C1917',
    fontSize: '14px',
    fontFamily: '"JetBrains Mono", "SF Mono", monospace',
    height: '100%',
    borderRadius: '0'
  },
  '.cm-content': {
    caretColor: '#16A34A',
    fontFamily: '"JetBrains Mono", "SF Mono", monospace',
    lineHeight: '1.65',
    padding: '12px 0'
  },
  '&.cm-focused .cm-cursor': {
    borderLeftColor: '#16A34A',
    borderLeftWidth: '2px'
  },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
    backgroundColor: 'rgba(22, 163, 74, 0.18) !important'
  },
  '.cm-gutters': {
    backgroundColor: '#F4F2EC',
    color: '#78716C',
    border: 'none',
    borderRight: '1px solid rgba(28, 25, 23, 0.08)',
    fontFamily: '"JetBrains Mono", monospace',
    fontSize: '12.5px',
    paddingRight: '8px'
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'rgba(22, 163, 74, 0.14)',
    color: '#15803D',
    fontWeight: '600'
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(28, 25, 23, 0.035)'
  },
  '.cm-matchingBracket': {
    backgroundColor: 'rgba(14, 165, 233, 0.18)',
    color: '#0369A1 !important',
    outline: '1px solid rgba(14, 165, 233, 0.5)'
  },
  '.cm-scroller': {
    overflow: 'auto',
    fontFamily: '"JetBrains Mono", "SF Mono", monospace'
  }
}, { dark: false });

// ── JavaEditor Factory ─────────────────────────────────────────────────────────

window.JavaEditor = {
  create(parent, opts = {}) {
    if (!parent) return null;
    const initialCode = opts.initialCode || '';
    const onChange = opts.onChange || (() => {});
    const onRun = opts.onRun || (() => {});
    const isDark = opts.isDark !== undefined ? opts.isDark : document.body.classList.contains('dark-theme');

    const themeCompartment = new Compartment();
    const syntaxCompartment = new Compartment();
    const readOnlyCompartment = new Compartment();

    const runKeymap = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          onRun();
          return true;
        }
      },
      indentWithTab
    ]);

    const changeListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onChange(update.state.doc.toString());
      }
    });

    const state = EditorState.create({
      doc: initialCode,
      extensions: [
        basicSetup,
        java(),
        keymap.of(defaultKeymap),
        keymap.of(historyKeymap),
        runKeymap,
        changeListener,
        readOnlyCompartment.of(EditorState.readOnly.of(!!opts.readOnly)),
        themeCompartment.of(isDark ? darkEditorTheme : lightEditorTheme),
        syntaxCompartment.of(syntaxHighlighting(isDark ? darkHighlight : lightHighlight))
      ]
    });

    const view = new EditorView({
      state,
      parent
    });

    return {
      view,
      getValue() {
        return view.state.doc.toString();
      },
      setValue(code) {
        view.dispatch({
          changes: { from: 0, to: view.state.doc.length, insert: String(code || '') }
        });
      },
      focus() {
        view.focus();
      },
      setTheme(dark) {
        view.dispatch({
          effects: [
            themeCompartment.reconfigure(dark ? darkEditorTheme : lightEditorTheme),
            syntaxCompartment.reconfigure(syntaxHighlighting(dark ? darkHighlight : lightHighlight))
          ]
        });
      },
      setLineError(lineNo, message) {
        try {
          const doc = view.state.doc;
          const targetLine = Math.min(Math.max(1, lineNo), doc.lines);
          const line = doc.line(targetLine);
          view.dispatch(setDiagnostics(view.state, [{
            from: line.from,
            to: line.to,
            severity: 'error',
            message: message || 'Compilation error on this line'
          }]));
          // Scroll into view
          view.dispatch({
            selection: { anchor: line.from },
            scrollIntoView: true
          });
        } catch (e) {
          console.warn('Error setting diagnostic:', e);
        }
      },
      clearErrors() {
        view.dispatch(setDiagnostics(view.state, []));
      },
      destroy() {
        view.destroy();
      }
    };
  }
};
