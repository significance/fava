<script lang="ts">
  import type { EditorView } from "@codemirror/view";
  import { untrack } from "svelte";

  import { get_errors, put_source } from "../../api/index.ts";
  import { attach_editor } from "../../codemirror/dom.ts";
  import SaveButton from "../../editor/SaveButton.svelte";
  import { log_error } from "../../log.ts";
  import { notify_err } from "../../notifications.ts";
  import { router } from "../../router.ts";
  import {
    currency_column,
    indent,
    insert_entry,
  } from "../../stores/fava_options.ts";
  import { errors } from "../../stores/index.ts";
  import { get_report_url } from "../report-url.ts";
  import EditorMenu from "./EditorMenu.svelte";
  import type { EditorReportProps } from "./index.ts";

  let { source, codemirror_beancount }: EditorReportProps = $props();

  const line_search_param = get_report_url().number_param("line");

  let file_path = $derived(source.file_path);

  const practice = document.documentElement.hasAttribute("data-practice");
  let changed = $state(false);
  const onDocChanges = () => {
    if (!practice) {
      changed = true;
    }
  };

  let sha256sum = $state("");
  let saving = $state(false);

  /**
   * Save the contents of the editor.
   */
  async function save(cm: EditorView) {
    saving = true;
    try {
      sha256sum = await put_source({
        file_path,
        source: cm.state.sliceDoc(),
        sha256sum,
      });
      changed = false;
      cm.focus();
      get_errors().then((v) => {
        errors.set(v);
      }, log_error);
    } catch (error) {
      notify_err(error, (e) => e.message);
    } finally {
      saving = false;
    }
  }

  // svelte-ignore state_referenced_locally
  const editor = codemirror_beancount.init_beancount_editor(
    "",
    onDocChanges,
    practice
      ? []
      : [
          {
            key: "Control-s",
            mac: "Meta-s",
            run: () => {
              save(editor).catch(() => {
                // save should catch all errors itself, see above
              });
              return true;
            },
          },
        ],
    $indent,
    $currency_column,
    practice,
  );

  $effect(() => {
    // Update editor contents if source changes
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    source;
    untrack(() => {
      editor.dispatch(
        codemirror_beancount.replace_contents(editor.state, source.source),
      );
      sha256sum = source.sha256sum;
      if (!practice) {
        editor.focus();
      }
      changed = false;
    });
  });

  // The practice player can reveal a prefix of this snapshot. It cannot
  // supply text or access the editable ledger's CodeMirror instance.
  $effect(() => {
    if (!practice) {
      return;
    }
    const text = source.source;
    const reveal = (hidden: number) => {
      const end = Math.max(
        0,
        text.length - (Number.isSafeInteger(hidden) && hidden > 0 ? hidden : 0),
      );
      const from = editor.state.doc.length;
      if (from !== end) {
        editor.dispatch({
          changes: {
            from: Math.min(from, end),
            to: from,
            insert: text.slice(from, end),
          },
          selection: { anchor: end },
          scrollIntoView: true,
        });
      }
    };
    const update = (event: Event) => {
      if (
        event instanceof CustomEvent &&
        Number.isSafeInteger(event.detail) &&
        event.detail >= 0
      ) {
        reveal(Number(event.detail));
      }
    };
    reveal(Number(new URL(location.href).searchParams.get("hidden")) || 0);
    document.addEventListener("practice-reveal", update);
    return () => {
      document.removeEventListener("practice-reveal", update);
    };
  });

  $effect(() => {
    // Go to line if the edited file changes. The line number is obtained from the
    // URL, last file insert option, or last file line (in that order).
    const last_insert_opt = untrack(() =>
      $insert_entry.filter((f) => f.filename === file_path).at(-1),
    );
    let line = editor.state.doc.lines;
    if ($line_search_param != null) {
      line = $line_search_param;
    } else if (last_insert_opt) {
      line = last_insert_opt.lineno - 1;
    }
    editor.dispatch(codemirror_beancount.scroll_to_line(editor.state, line));
  });

  $effect(() => {
    // Update diagnostics, showing errors in the editor
    // Only show errors for this file, or general errors (AKA no source)
    const errorsForFile = $errors.filter(
      (err) => err.source == null || err.source.filename === file_path,
    );
    editor.dispatch(
      codemirror_beancount.set_errors(editor.state, errorsForFile),
    );
  });

  $effect(() =>
    changed
      ? router.add_interrupt_handler(
          () => "There are unsaved changes. Are you sure you want to leave?",
        )
      : undefined,
  );
</script>

<form
  class="fixed-fullsize-container"
  onsubmit={async (event) => {
    event.preventDefault();
    return save(editor);
  }}
>
  {#if !practice}
    <EditorMenu {file_path} {editor} {codemirror_beancount}>
      <SaveButton {changed} {saving} />
    </EditorMenu>
  {/if}
  <div {@attach attach_editor(editor)}></div>
</form>

<style>
  form {
    display: flex;
    flex-direction: column;
  }

  form div {
    flex: 1;
    width: 100%;
    height: 100px; /* As a flex-base so that it uses exactly the available space. */
  }

  form :global(.cm-editor) {
    width: 100%;
    height: 100%;
    overflow: hidden;
  }
</style>
