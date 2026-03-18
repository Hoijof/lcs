/**
 * Evaluates condition strings used in XML data definitions.
 * Format: "LAW:ISSUE:OPERATOR:VALUE"
 * Combinators: & (AND), | (OR)
 * VAR type deferred to post-MVP.
 */
export function evaluateCondition(
  condition: string | null | undefined,
  laws: Record<string, number>,
): boolean {
  if (!condition || condition.trim() === "") return true;

  // Handle OR (|) — any sub-condition true → true
  if (condition.includes("|")) {
    return condition
      .split("|")
      .some((sub) => evaluateCondition(sub.trim(), laws));
  }

  // Handle AND (&) — all sub-conditions true → true
  if (condition.includes("&")) {
    return condition
      .split("&")
      .every((sub) => evaluateCondition(sub.trim(), laws));
  }

  // Single condition: TYPE:SUBTYPE:OPERATOR:VALUE
  const parts = condition.split(":");
  if (parts.length < 4) return true; // Malformed → pass through

  const [type, subtype, operator, ...valueParts] = parts;
  const value = Number(valueParts.join(":")); // Rejoin in case value has colons

  if (type === "LAW") {
    const lawValue = laws[subtype];
    if (lawValue === undefined) return true; // Unknown law → pass through

    switch (operator) {
      case "=":
        return lawValue === value;
      case "<":
        return lawValue < value;
      case ">":
        return lawValue > value;
      case "<=":
        return lawValue <= value;
      case ">=":
        return lawValue >= value;
      default:
        return true;
    }
  }

  // Unsupported type (VAR, SPEC, etc.) → pass through
  return true;
}
