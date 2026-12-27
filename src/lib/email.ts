export type EmailValidationResult =
    | { ok: true; email: string }
    | { ok: false; error: string };

const MAX_EMAIL_LENGTH = 254;
const CONTROL_OR_WHITESPACE_REGEX = /[\u0000-\u001F\u007F\s]/;
const LOCAL_PART_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
const TLD_REGEX = /^[a-zA-Z]{2,}$/;

export function validateEmail(rawInput: string): EmailValidationResult {
    const trimmed = rawInput.trim();

    if (!trimmed) {
        return { ok: false, error: "Please enter an email address." };
    }

    if (trimmed.length > MAX_EMAIL_LENGTH) {
        return { ok: false, error: "Email address is too long." };
    }

    if (CONTROL_OR_WHITESPACE_REGEX.test(trimmed)) {
        return { ok: false, error: "Please enter a valid email address." };
    }

    const parts = trimmed.split("@");
    if (parts.length !== 2) {
        return { ok: false, error: "Please enter a valid email address." };
    }

    const [local, domain] = parts;

    if (
        local.length < 1 ||
        local.length > 64 ||
        local.startsWith(".") ||
        local.endsWith(".") ||
        local.includes("..") ||
        !LOCAL_PART_REGEX.test(local)
    ) {
        return { ok: false, error: "Please enter a valid email address." };
    }

    if (
        domain.length < 3 ||
        domain.length > 253 ||
        domain.startsWith(".") ||
        domain.endsWith(".") ||
        domain.includes("..") ||
        !domain.includes(".")
    ) {
        return { ok: false, error: "Please enter a valid email address." };
    }

    const labels = domain.split(".");
    if (
        labels.length < 2 ||
        !labels.every((label) => DOMAIN_LABEL_REGEX.test(label))
    ) {
        return { ok: false, error: "Please enter a valid email address." };
    }

    const tld = labels[labels.length - 1];
    if (tld.length < 2 || !TLD_REGEX.test(tld)) {
        return { ok: false, error: "Please enter a valid email address." };
    }

    return { ok: true, email: `${local}@${domain.toLowerCase()}` };
}
