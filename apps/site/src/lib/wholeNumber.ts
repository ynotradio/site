/** A number from an address, or 0. Nine digits always fit a Postgres id; larger ones are an error. */
export const wholeNumber = (value: string | null): number =>
  /^\d{1,9}$/.test(value ?? '') ? Number(value) : 0;
