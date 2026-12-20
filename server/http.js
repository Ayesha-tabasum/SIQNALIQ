class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

// Accept JSON numbers and numeric form values, but reject blanks, booleans,
// NaN, Infinity, and out-of-range values.
function number(value, label, { min, max, optional = false }) {
  if ((value === undefined || value === null || value === "") && optional) return null;

  const parsed =
    typeof value === "number" ? value :
    typeof value === "string" && value.trim() !== "" ? Number(value) :
    NaN;

  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    throw new HttpError(422, `${label} must be a number between ${min} and ${max}.`);
  }

  return parsed;
}

function text(value, label, { min = 0, max }) {
  if (typeof value !== "string") throw new HttpError(422, `${label} is required.`);
  const clean = value.trim();
  if (clean.length < min || clean.length > max) {
    throw new HttpError(422, `${label} must be ${min} to ${max} characters.`);
  }
  return clean;
}

module.exports = { HttpError, wrap, number, text };
