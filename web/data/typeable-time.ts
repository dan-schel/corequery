import { hour12To24, parseIntNull } from "@dan-schel/js-utils";

// TODO: Review this file.

const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

type TypeableTimeFields = {
  readonly hour: string;
  readonly explicitlyDivided: boolean;
  readonly minute: string;
  readonly ampm: string;
};

/**
 * Models calculator-style time entry, where digits fill in from the right
 * (e.g. typing "930" gives "9:30"), with optional ":" and "am"/"pm" suffixes.
 */
export class TypeableTime {
  readonly hour: string;
  readonly explicitlyDivided: boolean;
  readonly minute: string;
  readonly ampm: string;

  constructor(fields: TypeableTimeFields) {
    this.hour = fields.hour;
    this.explicitlyDivided = fields.explicitlyDivided;
    this.minute = fields.minute;
    this.ampm = fields.ampm;
  }

  static readonly blank = new TypeableTime({
    hour: "",
    explicitlyDivided: false,
    minute: "",
    ampm: "",
  });

  with(fields: Partial<TypeableTimeFields>): TypeableTime {
    return new TypeableTime({ ...this, ...fields });
  }

  type(rawCharacter: string): TypeableTime {
    const character = rawCharacter.toLowerCase();

    if (character === "a" || character === "p") {
      return this.with({ ampm: character });
    } else if (character === "m" && this.ampm.length === 1) {
      return this.with({ ampm: this.ampm + "m" });
    } else if (
      (character === ":" || character === ";") &&
      !this.explicitlyDivided &&
      this.hour.length === 0 &&
      this.minute.length !== 0
    ) {
      return this.with({
        hour: this.minute,
        explicitlyDivided: true,
        minute: "",
      });
    } else if (digits.includes(character)) {
      if (this.minute.length < 2) {
        return this.with({ minute: this.minute + character });
      } else if (!this.explicitlyDivided && this.hour.length < 2) {
        return this.with({
          hour: this.hour + this.minute[0],
          minute: this.minute[1] + character,
        });
      }
    }

    return this;
  }

  backspace(): TypeableTime {
    if (this.ampm.length > 0) {
      return this.with({ ampm: this.ampm.slice(0, -1) });
    } else if (this.explicitlyDivided && this.minute.length > 0) {
      return this.with({ minute: this.minute.slice(0, -1) });
    } else if (this.explicitlyDivided) {
      return this.with({
        hour: "",
        explicitlyDivided: false,
        minute: this.hour,
      });
    } else if (this.hour.length > 0) {
      return this.with({
        hour: this.hour.slice(0, -1),
        minute: this.hour.slice(-1) + this.minute.slice(0, -1),
      });
    } else {
      return this.with({ minute: this.minute.slice(0, -1) });
    }
  }

  extractTime(): Temporal.PlainTime | null {
    const hour = parseIntNull(this.hour);
    const minute = parseIntNull(this.minute);
    if (hour == null || minute == null) return null;
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;

    if (this.ampm.length === 0) return new Temporal.PlainTime(hour, minute);
    if (hour < 1 || hour > 12) return null;

    const half = this.ampm.startsWith("a") ? "am" : "pm";
    return new Temporal.PlainTime(hour12To24(hour, half), minute);
  }
}
