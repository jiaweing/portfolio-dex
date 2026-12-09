import { describe, expect, test } from "bun:test";

import { type Field, trackUnsavedInput } from "./unsaved-input";

function textField(value = ""): Field & { value: string } {
  return { defaultValue: value, isConnected: true, type: "text", value };
}

describe("trackUnsavedInput", () => {
  test("typing that was not sent counts until it is sent or undone", () => {
    const fields = trackUnsavedInput();
    const chat = textField();
    fields.focus(chat);
    expect(fields.unsaved()).toBe(false);
    chat.value = "gg";
    fields.input(chat);
    expect(fields.unsaved()).toBe(true);
    fields.sent([chat]);
    expect(fields.unsaved()).toBe(false);
    chat.value = "gg wp";
    expect(fields.unsaved()).toBe(true);
    chat.value = "gg";
    expect(fields.unsaved()).toBe(false);
  });

  test("a field the app clears after sending is saved again", () => {
    const fields = trackUnsavedInput();
    const chat = textField();
    fields.focus(chat);
    chat.value = "ready?";
    expect(fields.unsaved()).toBe(true);
    chat.value = "";
    expect(fields.unsaved()).toBe(false);
  });

  test("a field that left the page no longer counts", () => {
    const fields = trackUnsavedInput();
    const field = { ...textField(), isConnected: true };
    fields.focus(field);
    field.value = "draft";
    expect(fields.unsaved()).toBe(true);
    field.isConnected = false;
    expect(fields.unsaved()).toBe(false);
  });

  test("boxes count by whether they are ticked; a field never focused from its default", () => {
    const fields = trackUnsavedInput();
    const box: Field = {
      checked: true,
      defaultChecked: false,
      isConnected: true,
      type: "checkbox",
    };
    fields.input(box);
    expect(fields.unsaved()).toBe(true);
    box.checked = false;
    expect(fields.unsaved()).toBe(false);
  });
});
