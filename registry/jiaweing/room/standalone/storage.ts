/* Stands in for the site's saved settings. This room saves nothing: the
   curtains start open on every visit, and the host page decides the rest. */

export const loadItem = (_key: string): string | null => null;

export const saveItem = (_key: string, _value: string) => undefined;
