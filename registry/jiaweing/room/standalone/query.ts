/* Stands in for the site's address switches (?sky=dusk, ?xmas=1 and so on).
   The page that hosts the room owns its own address, so the room reads
   nothing from it: the Room component's props choose the look instead. */

/** Always null: no switch is read from the address */
export const queryParam = (_name: string, _search?: string): string | null =>
  null;

/** A switch set to 0, off or false */
export const isOff = (value: string) => ["0", "off", "false"].includes(value);
