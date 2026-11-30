/* Switches in the page address, such as ?xmas=1, ?sky=dusk or ?event=off,
   so any look or event of the room can be checked on any day. */

/** The value of ?name= in the address, or null when it is not there */
export const queryParam = (
  name: string,
  search: string = window.location.search
) => new URLSearchParams(search).get(name);

/** A switch set to 0, off or false */
export const isOff = (value: string) => ["0", "off", "false"].includes(value);
