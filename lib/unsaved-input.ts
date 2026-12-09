// Typing that was not sent: a form field whose value differs from the one it
// had when the visitor first went into it. A waiting reload for a new deploy
// never throws that away (lib/build-watch.ts). Plain objects in, so it is
// tested without a browser; components/fresh-build.tsx feeds it the page's
// focus, input and submit events.

/** The part of a form field the tracker reads. */
export interface Field {
  checked?: boolean;
  defaultChecked?: boolean;
  defaultValue?: string;
  readonly isConnected: boolean;
  type?: string;
  value?: string;
}

/** A field's value as text: "true"/"false" for a box or a round button. */
function textOf(field: Field, initial = false): string {
  if (field.type === "checkbox" || field.type === "radio") {
    return String(initial ? field.defaultChecked : field.checked);
  }
  return (initial ? field.defaultValue : field.value) ?? "";
}

export interface UnsavedInput {
  /** The visitor went into a field: its value now is the saved one. */
  focus: (field: Field) => void;
  /** The field changed. One never focused counts from its default value. */
  input: (field: Field) => void;
  /** A form was sent: what its fields hold now is saved. */
  sent: (fields: Iterable<Field>) => void;
  /** Whether any field still on the page holds typing that was not sent. */
  unsaved: () => boolean;
}

export function trackUnsavedInput(): UnsavedInput {
  /** The saved value of each field the visitor went into. */
  const saved = new Map<Field, string>();
  return {
    focus(field) {
      if (!saved.has(field)) {
        saved.set(field, textOf(field));
      }
    },
    input(field) {
      if (!saved.has(field)) {
        saved.set(field, textOf(field, true));
      }
    },
    sent(fields) {
      for (const field of fields) {
        if (saved.has(field)) {
          saved.set(field, textOf(field));
        }
      }
    },
    unsaved() {
      let found = false;
      for (const [field, value] of saved) {
        if (!field.isConnected) {
          saved.delete(field);
        } else if (textOf(field) !== value) {
          found = true;
        }
      }
      return found;
    },
  };
}
